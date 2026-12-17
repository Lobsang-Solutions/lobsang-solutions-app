/**
 * Dec 16 smoke/E2E: serve dist locally, drive the calculator one
 * question at a time through gate + result on desktop/tablet/mobile
 * in EN and ES, check booking hrefs, chat presence, phone separation
 * in the DOM, and gate validation. Screenshots land in
 * ~/workspace/leads/qa-ux-dec16/fix-shots/react-*.png
 *
 * Run after `npm run build`:  node scripts/e2e-dec16.mjs
 * Playwright is resolved from a local install if present, else from
 * the npx cache (no dependency added to package.json).
 */
import { createServer } from 'node:http';
import { readFile, mkdir, readdir } from 'node:fs/promises';
import { existsSync, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { homedir } from 'node:os';

const root = fileURLToPath(new URL('../', import.meta.url));
const dist = join(root, 'dist');
const shotsDir = join(homedir(), 'workspace/leads/qa-ux-dec16/fix-shots');
await mkdir(shotsDir, { recursive: true });

async function loadPlaywright() {
  try {
    return await import('playwright');
  } catch {
    const cache = join(homedir(), '.npm/_npx');
    for (const entry of await readdir(cache).catch(() => [])) {
      const candidate = join(cache, entry, 'node_modules/playwright/index.mjs');
      if (existsSync(candidate)) return import(pathToFileURL(candidate).href);
    }
    throw new Error('playwright not found locally or in npx cache');
  }
}
const { chromium } = await loadPlaywright();

const MIME = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.json': 'application/json', '.txt': 'text/plain', '.xml': 'application/xml',
};
const server = createServer(async (req, res) => {
  try {
    let path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (path.endsWith('/')) path += 'index.html';
    let file = normalize(join(dist, path));
    if (!existsSync(file) || !statSync(file).isFile() || !file.startsWith(dist)) {
      // directory route or SPA fallback
      const dirIndex = join(dist, path, 'index.html');
      file = existsSync(dirIndex) ? dirIndex : join(dist, 'index.html');
    }
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404); res.end('not found');
  }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;

let passed = 0;
let failed = 0;
const failures = [];
function check(name, cond, detail = '') {
  if (cond) { passed++; console.log('ok -', name); }
  else { failed++; failures.push(`${name} ${detail}`); console.log('FAIL -', name, detail); }
}

const VIEWPORTS = [
  ['desktop', { width: 1280, height: 900 }],
  ['tablet', { width: 768, height: 1024 }],
  ['mobile', { width: 390, height: 844 }],
];
const TEXT = {
  en: {
    cont: 'Continue', picker: 'What do you want to check?',
    crew: 'How many people are on your crew', calls: 'How many calls do you get on an average day?',
    missed: 'how many do you miss', gate: 'Email me a code to unlock',
    book: 'Book free setup', startPilot: 'Get started', pilot: '$495', skip: 'Skip',
    bizSearch: 'chiro', bizOption: 'Chiropractor', bizGateNiche: 'Chiropractor', maxLabel: 'Max', back: 'Back',
  },
  es: {
    cont: 'Continuar', picker: '¿Qué quiere revisar?',
    crew: '¿Cuántas personas hay en su equipo', calls: '¿Cuántas llamadas recibe en un día promedio?',
    missed: '¿cuántas pierde', gate: 'Enviarme un código para desbloquear',
    book: 'Reservar configuración gratuita', startPilot: 'Empezar ahora', pilot: '$495', skip: 'Omitir',
    bizSearch: 'fisioterapeuta', bizOption: 'Fisioterapeuta', bizGateNiche: 'Physiotherapist / physical therapy', maxLabel: 'Máx.', back: 'Atrás',
  },
};

const browser = await chromium.launch();
try {
  for (const [vpName, viewport] of VIEWPORTS) {
    for (const lang of ['en', 'es']) {
      const t = TEXT[lang];
      const ctx = await browser.newContext({ viewport });
      const page = await ctx.newPage();
      const tag = `${vpName}-${lang}`;
      await page.goto(`${base}/missed-call-calculator?lang=${lang}`, { waitUntil: 'domcontentloaded' });
      await page.evaluate(() => localStorage.clear());
      await page.reload({ waitUntil: 'domcontentloaded' });
      await page.waitForSelector('.calc-card');

      const cardCount = await page.locator('.calc-page .calc-card').count();
      check(`${tag} picker one card`, cardCount === 1, `cards=${cardCount}`);
      check(`${tag} picker heading`, (await page.locator('.calc-card h2').first().innerText()).includes(t.picker));
      await page.screenshot({ path: join(shotsDir, `react-${tag}-picker.png`) });

      check(`${tag} picker multi-select keeps Continue`, (await page.locator('.calc-continue').count()) === 1);
      check(`${tag} advance label is Continue/Continuar, never Next`, (await page.locator('.calc-continue').innerText()).trim() === t.cont, await page.locator('.calc-continue').innerText());
      await page.check('#calc-track-missed');
      await page.click('.calc-continue');
      await page.waitForFunction(
        (txt) => document.querySelector('.calc-card h2')?.textContent?.includes(txt), t.crew);
      check(`${tag} crew is its own screen`, (await page.locator('.calc-page .calc-card').count()) === 1);
      const crewFocus = await page.evaluate(() => {
        const h = document.querySelector('.calc-card h2');
        return { focused: document.activeElement === h, top: h.getBoundingClientRect().top };
      });
      check(`${tag} advance focuses question at top`, crewFocus.focused && crewFocus.top >= 60 && crewFocus.top < 260, JSON.stringify(crewFocus));

      // crew/revenue are optional single-select: no Continue, Skip instead.
      // Niche is single-select: tap auto-advances, no Continue.
      check(`${tag} crew single-select no Continue`, (await page.locator('.calc-continue').count()) === 0);
      check(`${tag} crew Skip label`, (await page.locator('.calc-skip').innerText()).trim() === t.skip);
      await page.click('.calc-skip');
      await page.waitForTimeout(150);
      check(`${tag} revenue single-select no Continue`, (await page.locator('.calc-continue').count()) === 0);
      await page.click('.calc-skip');
      await page.waitForTimeout(150);
      check(`${tag} niche single-select no Continue`, (await page.locator('.calc-continue').count()) === 0);
      check(`${tag} biz picker lists 60 grouped types`, (await page.locator('.calc-biz-option').count()) === 60
        && (await page.locator('.calc-biz-group-title').count()) === 4,
        `options=${await page.locator('.calc-biz-option').count()}`);
      const bizOverflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      check(`${tag} biz picker no horizontal overflow`, bizOverflow <= 1, `overflow=${bizOverflow}`);
      await page.fill('#calc-biz-search', t.bizSearch);
      await page.waitForTimeout(120);
      check(`${tag} biz search narrows to one`, (await page.locator('.calc-biz-option').count()) === 1
        && (await page.locator('.calc-biz-option').first().innerText()).includes(t.bizOption),
        await page.locator('.calc-biz-list').innerText());
      await page.click('.calc-biz-option');
      await page.waitForTimeout(150);
      await page.waitForSelector('#calc-calls-num');
      check(`${tag} slider/number field keeps Continue`, (await page.locator('.calc-continue').count()) === 1);
      const callsLabel = await page.locator('.calc-field-label span').first().innerText();
      check(`${tag} calls/day first field`, callsLabel.includes(t.calls), callsLabel);
      await page.fill('#calc-calls-num', '4');
      await page.screenshot({ path: join(shotsDir, `react-${tag}-calls.png`) });
      await page.click('.calc-continue');

      await page.waitForSelector('#calc-missed-num');
      check(`${tag} missed/day second`, (await page.locator('.calc-card').innerText()).includes(t.missed));
      await page.fill('#calc-missed-num', '9');
      await page.waitForTimeout(150);
      const missedVal = await page.inputValue('#calc-missed-num');
      check(`${tag} missed clamps to calls`, Number(missedVal) === 4, `missed=${missedVal}`);
      const monthVal = await page.inputValue('#calc-missed-month');
      check(`${tag} missed/month is 30 days`, Number(monthVal) === 120, `month=${monthVal}`);
      // Subset clamp: slider max + aria-valuemax + number max = calls entered (4).
      const missedRange = page.locator('#calc-missed-range');
      check(`${tag} missed slider max = calls entered`,
        (await missedRange.getAttribute('max')) === '4'
        && (await missedRange.getAttribute('aria-valuemax')) === '4'
        && (await page.locator('#calc-missed-num').getAttribute('max')) === '4',
        `max=${await missedRange.getAttribute('max')} aria=${await missedRange.getAttribute('aria-valuemax')}`);
      check(`${tag} missed dynamic max label under slider`,
        (await page.locator('.calc-scale').innerText()).includes(`${t.maxLabel} 4`),
        await page.locator('.calc-scale').innerText());
      // Lowering total calls clamps missed value and slider max.
      await page.locator('.calc-nav button', { hasText: t.back }).click();
      await page.waitForSelector('#calc-calls-num');
      await page.fill('#calc-calls-num', '2');
      await page.click('.calc-continue');
      await page.waitForSelector('#calc-missed-num');
      await page.waitForTimeout(120);
      check(`${tag} lowering calls clamps missed + slider max`,
        Number(await page.inputValue('#calc-missed-num')) === 2
        && (await page.locator('#calc-missed-range').getAttribute('max')) === '2'
        && Number(await page.inputValue('#calc-missed-month')) === 60,
        `missed=${await page.inputValue('#calc-missed-num')} max=${await page.locator('#calc-missed-range').getAttribute('max')}`);
      await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(350);
      await page.screenshot({ path: join(shotsDir, `react-${tag}-missed.png`) });

      // value -> close -> recover (teaser only, no leak rows pre-gate)
      await page.click('.calc-continue');
      await page.waitForSelector('#calc-value-num');
      check(`${tag} job value currency readable`, (await page.inputValue('#calc-value-num')).startsWith('$'), await page.inputValue('#calc-value-num'));
      check(`${tag} job value decimal keypad`, (await page.getAttribute('#calc-value-num', 'inputmode')) === 'decimal');
      await page.fill('#calc-value-num', '1234.5');
      await page.locator('#calc-value-num').blur();
      check(`${tag} job value $ commas decimals`, (await page.inputValue('#calc-value-num')) === '$1,234.50', await page.inputValue('#calc-value-num'));
      for (let i = 0; i < 2; i++) {
        await page.click('.calc-continue');
        await page.waitForTimeout(120);
      }
      check(`${tag} no leak rows pre-gate`, (await page.locator('.calc-rows').count()) === 0);
      check(`${tag} no big number pre-gate`, (await page.locator('.calc-big').count()) === 0);
      const contLabel = (await page.locator('.calc-continue').innerText()).trim();
      check(`${tag} final advance still Continue/Continuar`, contLabel === t.cont, contLabel);
      await page.click('.calc-continue');

      await page.waitForSelector('.calc-primary');
      const gateText = await page.locator('.calc-card').innerText();
      check(`${tag} gate code flow`, gateText.includes(t.gate));
      check(`${tag} gate teaser only`, (await page.locator('.calc-big').count()) === 0);
      await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(350);
      await page.screenshot({ path: join(shotsDir, `react-${tag}-gate.png`) });

      // validation: empty submit shows error, stays on gate
      await page.click('.calc-primary');
      await page.waitForSelector('.calc-error');
      check(`${tag} gate validation blocks empty`, (await page.locator('.calc-primary').count()) === 1);

      await page.fill('#calc-gate-name', 'Test Owner');
      await page.fill('#calc-gate-business', 'Test Shop');
      await page.fill('#calc-gate-email', 'owner@example.com');
      await page.fill('#calc-gate-phone', '5125550100');
      check(`${tag} gate phone US +1 mask + tel keypad`,
        (await page.inputValue('#calc-gate-phone')) === '+1 (512) 555-0100'
        && (await page.getAttribute('#calc-gate-phone', 'type')) === 'tel'
        && (await page.getAttribute('#calc-gate-phone', 'inputmode')) === 'tel',
        await page.inputValue('#calc-gate-phone'));
      // Mock calc-verify Worker: assert lang payload, no real email/lead.
      let sendPayload = null;
      await page.route('https://calc-verify.long-snow-aaab.workers.dev/**', async (route) => {
        const url = route.request().url();
        if (url.endsWith('/send-code')) {
          sendPayload = JSON.parse(route.request().postData() || '{}');
          await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true }) });
        } else if (url.endsWith('/verify')) {
          const body = JSON.parse(route.request().postData() || '{}');
          const ok = body.code === '123456';
          await route.fulfill({ status: ok ? 200 : 400, contentType: 'application/json', body: JSON.stringify(ok ? { ok: true, verified: true } : { error: 'Wrong code' }) });
        } else await route.fulfill({ status: 404, body: '{}' });
      });
      await page.click('.calc-primary');
      await page.waitForSelector('#calc-gate-code', { timeout: 5000 });
      check(`${tag} send-code lang payload`, sendPayload && sendPayload.lang === lang && sendPayload.email === 'owner@example.com', JSON.stringify(sendPayload));
      check(`${tag} gate niche is picked business type`, sendPayload && sendPayload.niche === t.bizGateNiche, JSON.stringify(sendPayload));
      check(`${tag} code input labelled`, (await page.locator('label[for="calc-gate-code"]').count()) === 1);
      await page.fill('#calc-gate-code', '123456');
      await page.click('.calc-primary');
      await page.waitForSelector('.calc-book', { timeout: 5000 }).catch(() => {});
      const book = page.locator('.calc-book-alt');
      check(`${tag} result unlocked`, (await book.count()) === 1 && (await page.locator('.calc-book').count()) === 2);
      if ((await book.count()) === 1) {
        // Primary CTA: Get started -> pilot signup prefilled from the
        // calculator (editable); secondary: Book free setup call.
        check(`${tag} result CTA label`, (await book.innerText()).trim() === t.book, await book.innerText());
        const bookHref = await book.getAttribute('href') || '';
        check(`${tag} result CTA href`, bookHref.includes('discovery-call'), bookHref);
        const pilotLink = page.locator('.calc-page a.calc-book[href^="/pilot-signup"]');
        check(`${tag} pilot signup link`, (await pilotLink.count()) === 1);
        check(`${tag} pilot CTA label`, (await pilotLink.innerText()).trim() === t.startPilot, await pilotLink.innerText());
        const pilotHref = await pilotLink.getAttribute('href') || '';
        check(`${tag} pilot prefill editable params`,
          pilotHref.includes('name=Test+Owner') && pilotHref.includes('email=owner%40example.com')
          && (lang === 'en' || pilotHref.includes('lang=es')), pilotHref);
        check(`${tag} pilot prefill niche is picked business type`,
          new URLSearchParams(pilotHref.split('?')[1]).get('niche') === t.bizGateNiche, pilotHref);
        const resultText = await page.locator('.calc-page').innerText();
        check(`${tag} result shows pilot price`, resultText.includes(t.pilot));
        await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(350);
        await page.screenshot({ path: join(shotsDir, `react-${tag}-result.png`) });
      }
      await ctx.close();
    }
  }

  // Nav-rule audit, everything track (desktop EN+ES): every screen is
  // either single-select (tap auto-advances, no Continue) or multi/number/
  // slider (Continue visible). Drive by tapping the first option / Continue.
  for (const lang of ['en', 'es']) {
    const ctx2 = await browser.newContext({ viewport: VIEWPORTS[0][1] });
    const pg = await ctx2.newPage();
    await pg.goto(`${base}/missed-call-calculator?lang=${lang}&quiz=everything`, { waitUntil: 'domcontentloaded' });
    await pg.evaluate(() => localStorage.clear());
    await pg.reload({ waitUntil: 'domcontentloaded' });
    await pg.waitForSelector('.calc-card');
    let singleScreens = 0, contScreens = 0, reachedGate = false;
    for (let i = 0; i < 80; i++) {
      if (await pg.locator('#calc-gate-name').count()) { reachedGate = true; break; }
      const state = await pg.evaluate(() => ({
        heading: document.querySelector('.calc-card h2')?.textContent?.trim() || '',
        cont: !!document.querySelector('.calc-continue'),
        radios: document.querySelectorAll('.calc-card input[type="radio"]').length,
        niche: !!document.querySelector('.calc-card .calc-biz-option'),
        picker: !!document.querySelector('.calc-picker'),
        field: !!document.querySelector('.calc-card input[type="range"], .calc-card .calc-ads-grid input[type="text"]'),
      }));
      const single = state.radios > 0 || state.niche;
      const needsContinue = state.picker || state.field;
      if (single) { singleScreens++; check(`everything-${lang} single-select no Continue: ${state.heading.slice(0, 40)}`, !state.cont); }
      if (needsContinue) { contScreens++; check(`everything-${lang} multi/number/slider keeps Continue: ${state.heading.slice(0, 40)}`, state.cont); }
      if (!single && !needsContinue) { check(`everything-${lang} unclassified screen ${state.heading}`, false); break; }
      if (single && state.radios > 0) await pg.locator('.calc-card .calc-opts label').first().click();
      else if (single) await pg.locator('.calc-card .calc-biz-option').first().click();
      else await pg.click('.calc-continue');
      await pg.waitForTimeout(90);
    }
    check(`everything-${lang} reached gate`, reachedGate);
    check(`everything-${lang} audited single+continue screens`, singleScreens >= 10 && contScreens >= 10,
      `single=${singleScreens} continue=${contScreens}`);
    await ctx2.close();
  }

  // Back + re-tap the same (prefilled) radio still auto-advances, and
  // the crew answer is recorded (segment known -> who screen appears).
  {
    const ctx3 = await browser.newContext({ viewport: VIEWPORTS[0][1] });
    const pg = await ctx3.newPage();
    await pg.goto(`${base}/missed-call-calculator?lang=en&quiz=missed`, { waitUntil: 'domcontentloaded' });
    await pg.evaluate(() => localStorage.clear());
    await pg.reload({ waitUntil: 'domcontentloaded' });
    await pg.waitForSelector('.calc-picker');
    await pg.click('.calc-continue'); // picker multi -> crew
    await pg.locator('.calc-opts label', { hasText: '2-3' }).click();
    await pg.waitForTimeout(150);
    check('retap crew answer advances to revenue',
      (await pg.locator('.calc-card h2').innerText()).includes('monthly revenue'));
    await pg.locator('.calc-nav button', { hasText: 'Back' }).click();
    await pg.waitForTimeout(150);
    check('retap back returns to crew checked',
      await pg.locator('input[name="calc-sizeCrew"][value="2-3"]').isChecked());
    await pg.locator('.calc-opts label', { hasText: '2-3' }).click();
    await pg.waitForTimeout(150);
    check('retap same crew radio advances again',
      (await pg.locator('.calc-card h2').innerText()).includes('monthly revenue'));
    await pg.locator('.calc-opts label', { hasText: '$10k-$50k' }).click();
    await pg.waitForTimeout(150);
    check('retap revenue recorded, who screen appears',
      (await pg.locator('.calc-card h2').innerText()).includes('Bigger shop check'));
    await ctx3.close();
  }

  // Business-type picker: ?niche= preselect, Back shows selection,
  // accent search, no-match custom type (mobile EN + ES).
  {
    const ctxB = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const pg = await ctxB.newPage();
    await pg.goto(`${base}/missed-call-calculator?lang=en&quiz=missed&niche=chiropractor`, { waitUntil: 'domcontentloaded' });
    await pg.evaluate(() => localStorage.clear());
    await pg.reload({ waitUntil: 'domcontentloaded' });
    await pg.waitForSelector('.calc-picker');
    await pg.click('.calc-continue');
    await pg.click('.calc-skip'); await pg.waitForTimeout(120);
    await pg.click('.calc-skip'); await pg.waitForTimeout(120);
    check('biz ?niche=chiropractor preselected in search box',
      (await pg.inputValue('#calc-biz-search')) === 'Chiropractor', await pg.inputValue('#calc-biz-search'));
    check('biz preselected option highlighted',
      (await pg.locator('.calc-biz-option.is-selected').count()) === 1
      && (await pg.locator('.calc-biz-option.is-selected').innerText()).includes('Chiropractor'));
    await pg.locator('.calc-biz-option.is-selected').click();
    await pg.waitForSelector('#calc-calls-num');
    check('biz re-tap selection auto-advances', true);
    await pg.locator('.calc-nav button', { hasText: 'Back' }).click();
    await pg.waitForTimeout(200);
    check('biz Back shows selection in search box',
      (await pg.inputValue('#calc-biz-search')) === 'Chiropractor'
      && (await pg.locator('.calc-biz-option').count()) === 60,
      await pg.inputValue('#calc-biz-search'));
    // Accent-insensitive ES keyword from EN page, then custom type.
    await pg.fill('#calc-biz-search', 'plomero');
    await pg.waitForTimeout(120);
    check('biz search plomero finds Plumbing',
      (await pg.locator('.calc-biz-option').count()) === 1
      && (await pg.locator('.calc-biz-option').first().innerText()).includes('Plumbing'));
    await pg.fill('#calc-biz-search', 'Dog grooming');
    await pg.waitForTimeout(120);
    check('biz no-match offers custom Use option',
      (await pg.locator('.calc-biz-custom').innerText()).includes('Use "Dog grooming"'),
      await pg.locator('.calc-biz-list').innerText());
    await pg.click('.calc-biz-custom');
    await pg.waitForSelector('#calc-calls-num');
    check('biz custom type auto-advances', true);
    await pg.locator('.calc-nav button', { hasText: 'Back' }).click();
    await pg.waitForTimeout(200);
    check('biz Back shows custom type', (await pg.inputValue('#calc-biz-search')) === 'Dog grooming',
      await pg.inputValue('#calc-biz-search'));
    await ctxB.close();
  }

  // Subset clamps mobile EN/ES: after-hours <= calls, out-of-10 <= 10,
  // ads missed <= ads leads, quote lift <= 10-close. Screenshots in
  // ~/workspace/leads/biztype-dec16/clamp-mobile-*.png
  {
    const clampShots = join(homedir(), 'workspace/leads/biztype-dec16');
    await mkdir(clampShots, { recursive: true });
    async function toBiz(page, lang, quiz) {
      await page.goto(`${base}/missed-call-calculator?lang=${lang}&quiz=${quiz}`, { waitUntil: 'domcontentloaded' });
      await page.evaluate(() => localStorage.clear());
      await page.reload({ waitUntil: 'domcontentloaded' });
      await page.waitForSelector('.calc-picker');
      await page.click('.calc-continue');
      await page.click('.calc-skip'); await page.waitForTimeout(120);
      await page.click('.calc-skip'); await page.waitForTimeout(120);
      await page.locator('.calc-biz-option').first().click(); // HVAC
      await page.waitForTimeout(150);
    }
    for (const lang of ['en', 'es']) {
      const maxLabel = lang === 'es' ? 'Máx.' : 'Max';
      const backLabel = lang === 'es' ? 'Atrás' : 'Back';
      const ctxC = await browser.newContext({ viewport: { width: 390, height: 844 } });
      const pg = await ctxC.newPage();
      await toBiz(pg, lang, 'missed,voice');
      // quiz missed + quiz voice: tap first option each
      await pg.locator('.calc-opts label').first().click(); await pg.waitForTimeout(120);
      await pg.locator('.calc-opts label').first().click(); await pg.waitForTimeout(120);
      await pg.waitForSelector('#calc-calls-num');
      await pg.fill('#calc-calls-num', '3');
      await pg.click('.calc-continue');
      await pg.waitForSelector('#calc-missed-num');
      await pg.fill('#calc-missed-num', '9'); await pg.waitForTimeout(120);
      check(`clamp-${lang} missed number+slider cap at calls 3`,
        Number(await pg.inputValue('#calc-missed-num')) === 3
        && (await pg.locator('#calc-missed-range').getAttribute('max')) === '3');
      await pg.click('.calc-continue'); // value
      await pg.waitForSelector('#calc-value-num');
      await pg.click('.calc-continue'); // close (out of 10)
      await pg.waitForSelector('#calc-close-num');
      await pg.fill('#calc-close-num', '99'); await pg.waitForTimeout(120);
      check(`clamp-${lang} out-of-10 number+slider cap at 10`,
        Number(await pg.inputValue('#calc-close-num')) === 10
        && (await pg.locator('#calc-close-range').getAttribute('max')) === '10'
        && (await pg.locator('#calc-close-range').getAttribute('aria-valuemax')) === '10');
      await pg.click('.calc-continue'); // recover
      await pg.waitForSelector('#calc-recover-num');
      await pg.click('.calc-continue'); // after-hours calls
      await pg.waitForSelector('#calc-ahCalls-num');
      await pg.fill('#calc-ahCalls-num', '9'); await pg.waitForTimeout(150);
      check(`clamp-${lang} after-hours cap at calls 3`,
        Number(await pg.inputValue('#calc-ahCalls-num')) === 3
        && (await pg.locator('#calc-ahCalls-range').getAttribute('max')) === '3'
        && (await pg.locator('#calc-ahCalls-range').getAttribute('aria-valuemax')) === '3'
        && (await pg.locator('.calc-scale').innerText()).includes(`${maxLabel} 3`),
        `ah=${await pg.inputValue('#calc-ahCalls-num')} scale=${await pg.locator('.calc-scale').innerText()}`);
      await pg.evaluate(() => document.querySelector('.calc-card')?.scrollIntoView());
      await pg.waitForTimeout(200);
      await pg.screenshot({ path: join(clampShots, `clamp-mobile-${lang}-after-hours.png`) });
      await ctxC.close();

      // Ads missed <= ads leads, lowering leads clamps missed.
      const ctxA = await browser.newContext({ viewport: { width: 390, height: 844 } });
      const pa = await ctxA.newPage();
      await toBiz(pa, lang, 'speed');
      await pa.locator('.calc-opts label').nth(1).click(); await pa.waitForTimeout(120); // some fall through
      await pa.click('.calc-continue'); // spend (empty ok)
      await pa.waitForTimeout(150);
      await pa.locator('.calc-ads-grid input').fill('10'); // leads
      await pa.click('.calc-continue');
      await pa.waitForTimeout(150);
      const adsMissed = pa.locator('.calc-ads-grid input');
      await adsMissed.fill('50'); await pa.waitForTimeout(150);
      check(`clamp-${lang} ads missed cap at leads 10`,
        Number(await adsMissed.inputValue()) === 10
        && (await adsMissed.getAttribute('max')) === '10',
        `missed=${await adsMissed.inputValue()} max=${await adsMissed.getAttribute('max')}`);
      await pa.evaluate(() => document.querySelector('.calc-card')?.scrollIntoView());
      await pa.waitForTimeout(200);
      await pa.screenshot({ path: join(clampShots, `clamp-mobile-${lang}-ads-missed.png`) });
      await pa.locator('.calc-nav button', { hasText: backLabel }).click();
      await pa.waitForTimeout(150);
      await pa.locator('.calc-ads-grid input').fill('5'); // lower leads
      await pa.click('.calc-continue');
      await pa.waitForTimeout(150);
      check(`clamp-${lang} lowering leads clamps ads missed to 5`,
        Number(await pa.locator('.calc-ads-grid input').inputValue()) === 5,
        await pa.locator('.calc-ads-grid input').inputValue());
      await ctxA.close();
    }
    // Quote lift <= 10 - close rate (EN).
    const ctxQ = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const pq = await ctxQ.newPage();
    await toBiz(pq, 'en', 'quotes');
    await pq.waitForSelector('#calc-qCount-num');
    await pq.click('.calc-continue');
    await pq.waitForSelector('#calc-qValue-num');
    await pq.click('.calc-continue');
    await pq.waitForSelector('#calc-qClose-num');
    await pq.fill('#calc-qClose-num', '8');
    await pq.click('.calc-continue');
    await pq.waitForSelector('#calc-qLift-num');
    await pq.fill('#calc-qLift-num', '5'); await pq.waitForTimeout(120);
    check('clamp-en quote lift cap at 10-close = 2',
      Number(await pq.inputValue('#calc-qLift-num')) === 2
      && (await pq.locator('#calc-qLift-range').getAttribute('max')) === '2',
      `lift=${await pq.inputValue('#calc-qLift-num')}`);
    await ctxQ.close();
  }

  // Audience separation + booking hrefs + chat presence (desktop EN, spot ES)
  const ctx = await browser.newContext({ viewport: VIEWPORTS[0][1] });
  const page = await ctx.newPage();
  for (const route of ['/enterprise', '/staffing', '/careers']) {
    await page.goto(`${base}${route}?lang=en`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(400);
    const body = await page.locator('body').innerText();
    check(`${route} DOM no 737`, !body.includes('737'), '');
    check(`${route} DOM no 844`, !body.includes('844'), '');
    const html = await page.content();
    check(`${route} HTML no automation number`, !html.includes('271-0776'));
  }
  await page.goto(`${base}/careers?lang=en`, { waitUntil: 'domcontentloaded' });
  await page.fill('#careers-phone', '+44 20 7946 0958');
  check('careers phone preserves international + tel keypad',
    (await page.inputValue('#careers-phone')) === '+44 20 7946 0958'
    && (await page.getAttribute('#careers-phone', 'inputmode')) === 'tel',
    await page.inputValue('#careers-phone'));
  await page.goto(`${base}/admin/fb-lead-config`, { waitUntil: 'domcontentloaded' });
  const fbInputs = await page.locator('.fbc-form input').evaluateAll((els) => els.map((e) => e.value));
  check('admin phone +1 mask and revenue currency', fbInputs.includes('+1 (737) 271-0776') && fbInputs.includes('$5,000.00'), fbInputs.join('|'));
  await page.goto(`${base}/enterprise?lang=en`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(300);
  await page.screenshot({ path: join(shotsDir, 'react-desktop-en-enterprise.png') });
  const entLinks = await page.locator('a').evaluateAll((as) =>
    as.map((a) => [a.textContent.trim(), a.getAttribute('href') || '']));
  check('enterprise project scoping label+href',
    entLinks.some(([txt, href]) => txt.includes('Book a project scoping call') && href.includes('rvHMrcj5QZsVc9W12LCz')),
    JSON.stringify(entLinks.filter(([t]) => t.includes('Book'))));
  check('enterprise capability briefing label',
    entLinks.some(([txt]) => txt.includes('Schedule a capability briefing')));
  check('enterprise no talent planning label',
    !entLinks.some(([txt]) => txt.includes('talent planning')));

  await page.goto(`${base}/staffing?lang=en`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(300);
  const staffLinks = await page.locator('a').evaluateAll((as) =>
    as.map((a) => [a.textContent.trim(), a.getAttribute('href') || '']));
  check('staffing talent planning label+href',
    staffLinks.some(([txt, href]) => txt.includes('Book a talent planning call') && href.includes('rvHMrcj5QZsVc9W12LCz')));
  check('staffing no scoping/briefing labels',
    !staffLinks.some(([txt]) => txt.includes('project scoping') || txt.includes('capability briefing')));

  await page.goto(`${base}/automation?lang=en`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(300);
  const autoBody = await page.locator('body').innerText();
  check('automation keeps 737', autoBody.includes('(737) 271-0776'));
  const autoLinks = await page.locator('a').evaluateAll((as) =>
    as.map((a) => [a.textContent.trim(), a.getAttribute('href') || '']));
  check('automation audit booking href',
    autoLinks.some(([, href]) => href.includes('2Yr9PIOoUICb0g0ESBBB')));

  // chat widget presence: fallback fab or provider element/script
  const chatPresent = await page.evaluate(() =>
    !!document.querySelector('.chat-fab, chat-widget, script[data-widget-id]'));
  check('chat widget presence', chatPresent);

  await page.goto(`${base}/?lang=en`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(300);
  const homeBody = await page.evaluate(() => document.body.textContent || ''); // FAQ answers live in closed <details>
  check('home two things', homeBody.includes('does two things') && !homeBody.includes('does three things'));
  await ctx.close();

  // enterprise screenshots tablet/mobile
  for (const [vpName, viewport] of VIEWPORTS.slice(1)) {
    const c = await browser.newContext({ viewport });
    const p = await c.newPage();
    await p.goto(`${base}/enterprise?lang=en`, { waitUntil: 'domcontentloaded' });
    await p.waitForTimeout(400);
    const body = await p.locator('body').innerText();
    check(`enterprise ${vpName} no 737`, !body.includes('737'));
    await p.screenshot({ path: join(shotsDir, `react-${vpName}-en-enterprise.png`) });
    await c.close();
  }
} finally {
  await browser.close();
  server.close();
}

console.log(`\nE2E: ${passed} passed, ${failed} failed`);
if (failures.length) console.log('Failures:\n- ' + failures.join('\n- '));
process.exit(failed ? 1 : 0);
