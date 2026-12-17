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
    next: 'Next', seeResult: 'Get your free result', picker: 'What do you want to check?',
    crew: 'How many people are on your crew', calls: 'How many calls do you get on an average day?',
    missed: 'how many do you miss', gate: 'Email me a code to unlock',
    book: 'Book free setup', startPilot: 'Start my free pilot', pilot: '$495',
  },
  es: {
    next: 'Siguiente', seeResult: 'Ver mi resultado gratis', picker: '¿Qué quiere revisar?',
    crew: '¿Cuántas personas hay en su equipo', calls: '¿Cuántas llamadas recibe en un día promedio?',
    missed: '¿cuántas pierde', gate: 'Enviarme un código para desbloquear',
    book: 'Reservar configuración gratuita', startPilot: 'Empezar mi piloto gratis', pilot: '$495',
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

      await page.check('#calc-track-missed');
      await page.click('.calc-next');
      await page.waitForFunction(
        (txt) => document.querySelector('.calc-card h2')?.textContent?.includes(txt), t.crew);
      check(`${tag} crew is its own screen`, (await page.locator('.calc-page .calc-card').count()) === 1);

      // crew -> revenue -> niche -> calls/day (skip optional size)
      for (let i = 0; i < 3; i++) {
        await page.click('.calc-next');
        await page.waitForTimeout(120);
      }
      await page.waitForSelector('#calc-calls-num');
      const callsLabel = await page.locator('.calc-field-label span').first().innerText();
      check(`${tag} calls/day first field`, callsLabel.includes(t.calls), callsLabel);
      await page.fill('#calc-calls-num', '4');
      await page.screenshot({ path: join(shotsDir, `react-${tag}-calls.png`) });
      await page.click('.calc-next');

      await page.waitForSelector('#calc-missed-num');
      check(`${tag} missed/day second`, (await page.locator('.calc-card').innerText()).includes(t.missed));
      await page.fill('#calc-missed-num', '9');
      await page.waitForTimeout(150);
      const missedVal = await page.inputValue('#calc-missed-num');
      check(`${tag} missed clamps to calls`, Number(missedVal) === 4, `missed=${missedVal}`);
      const monthVal = await page.inputValue('#calc-missed-month');
      check(`${tag} missed/month is 30 days`, Number(monthVal) === 120, `month=${monthVal}`);
      await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(350);
      await page.screenshot({ path: join(shotsDir, `react-${tag}-missed.png`) });

      // value -> close -> recover (teaser only, no leak rows pre-gate)
      for (let i = 0; i < 3; i++) {
        await page.click('.calc-next');
        await page.waitForTimeout(120);
      }
      check(`${tag} no leak rows pre-gate`, (await page.locator('.calc-rows').count()) === 0);
      check(`${tag} no big number pre-gate`, (await page.locator('.calc-big').count()) === 0);
      const nextLabel = (await page.locator('.calc-next').innerText()).trim();
      check(`${tag} see-result label`, nextLabel === t.seeResult, nextLabel);
      await page.click('.calc-next');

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
      check(`${tag} code input labelled`, (await page.locator('label[for="calc-gate-code"]').count()) === 1);
      await page.fill('#calc-gate-code', '123456');
      await page.click('.calc-primary');
      await page.waitForSelector('.calc-book', { timeout: 5000 }).catch(() => {});
      const book = page.locator('.calc-book-alt');
      check(`${tag} result unlocked`, (await book.count()) === 1 && (await page.locator('.calc-book').count()) === 2);
      if ((await book.count()) === 1) {
        // Pilot signup draft not approved for live (PILOT_SIGNUP_LIVE=false):
        // primary result CTA is Book your free setup, no pilot-signup link.
        check(`${tag} result CTA label`, (await book.innerText()).trim() === t.book, await book.innerText());
        const pilotHref = await book.getAttribute('href') || '';
        check(`${tag} result CTA href`, pilotHref.includes('discovery-call'), pilotHref);
        check(`${tag} no pilot signup link`, (await page.locator('a[href*="/pilot-signup"]').count()) === 0);
        const resultText = await page.locator('.calc-page').innerText();
        check(`${tag} result shows pilot price`, resultText.includes(t.pilot));
        await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(350);
        await page.screenshot({ path: join(shotsDir, `react-${tag}-result.png`) });
      }
      await ctx.close();
    }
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
