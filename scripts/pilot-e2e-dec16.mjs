/** Pilot signup preview E2E: desktop/tablet/mobile x EN/ES.
 * Walks required tap steps, services multi-select, reviews conditional,
 * Housecall phone + calendar conditionals, language/alert labels, agree,
 * owner checklist. Submit mocked at Worker route (no real lead). Run after build. */
import { createServer } from 'node:http';
import { readFile, mkdir, readdir } from 'node:fs/promises';
import { existsSync, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { homedir } from 'node:os';
const root = fileURLToPath(new URL('../', import.meta.url));
const dist = join(root, 'dist');
const shots = join(homedir(), 'workspace/leads/self-serve-pilot-dec16/qa');
await mkdir(shots, { recursive: true });
async function loadPlaywright() {
  try { return await import('playwright'); } catch {
    const cache = join(homedir(), '.npm/_npx');
    for (const e of await readdir(cache).catch(() => [])) {
      const c = join(cache, e, 'node_modules/playwright/index.mjs');
      if (existsSync(c)) return import(pathToFileURL(c).href);
    } throw new Error('playwright not found');
  }
}
const { chromium } = await loadPlaywright();
const MIME = { '.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.json':'application/json' };
const server = createServer(async (req, res) => {
  try {
    let path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (path.endsWith('/')) path += 'index.html';
    let file = normalize(join(dist, path));
    if (!existsSync(file) || !statSync(file).isFile() || !file.startsWith(dist)) {
      const di = join(dist, path, 'index.html');
      file = existsSync(di) ? di : join(dist, 'index.html');
    }
    res.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream' });
    res.end(await readFile(file));
  } catch { res.writeHead(404); res.end('not found'); }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;
let pass = 0, fail = 0; const failures = [];
const check = (n, c, d='') => { if (c) { pass++; console.log('ok -', n); } else { fail++; failures.push(n+' '+d); console.log('FAIL -', n, d); } };
const T = {
  en: { signup:'Sign up', start:'Start', cont:'Continue', skip:'Skip for now', yes:'Yes',
    mon:'Mon', sat:'Sat', reviews:'More Google reviews', missed:'Missed calls (free pilot)',
    have:'I have one', housecall:'Housecall Pro', ring:'20 seconds', useEmail:'Use my signup email',
    alertBoth:'Text and email', langBoth:'English and Spanish', done:'You are signed up',
    checklist:'Grant Google reviews access', submit:'Sign up for my free pilot', typed:'Type your full name', pill1:'Repairs', pill2:'Installs' },
  es: { signup:'Registrarse', start:'Empezar', cont:'Continuar', skip:'Omitir por ahora', yes:'Sí',
    mon:'Lun', sat:'Sáb', reviews:'Más reseñas en Google', missed:'Llamadas perdidas (piloto gratis)',
    have:'Tengo uno', housecall:'Housecall Pro', ring:'20 segundos', useEmail:'Usar mi correo de registro',
    alertBoth:'Texto y correo', langBoth:'Inglés y español', done:'Ya está registrado',
    checklist:'Dar acceso a reseñas en Google', submit:'Registrarme en mi piloto gratis', typed:'Escriba su nombre completo', pill1:'Reparaciones', pill2:'Instalaciones' },
};
const browser = await chromium.launch();
try {
  for (const [vp, viewport] of [['desktop',{width:1280,height:900}],['tablet',{width:768,height:1024}],['mobile',{width:390,height:844}]]) {
    for (const lang of ['en','es']) {
      const t = T[lang], tag = `${vp}-${lang}`;
      const ctx = await browser.newContext({ viewport });
      const page = await ctx.newPage();
      let submitted = null;
      await page.route('**/pilot-signup', async (route) => {
        if (route.request().method() === 'POST') {
          submitted = JSON.parse(route.request().postData() || '{}');
          await route.fulfill({ status: 200, contentType: 'application/json',
            body: JSON.stringify({ ok: true, contactId: 'test', opportunityId: 'test' }) });
        } else await route.continue();
      });
      await page.goto(`${base}/?lang=${lang}`, { waitUntil:'domcontentloaded' });
      await page.evaluate(() => localStorage.clear());
      const signupLinks = await page.locator('a[href^="/pilot-signup"]').count();
      // PILOT_SIGNUP_LIVE=true: Sign up in header on automation pages.
      check(`${tag} header Sign up live`, signupLinks >= 1, `links=${signupLinks}`);
      for (const route of ['/enterprise','/staffing','/careers']) {
        await page.goto(`${base}${route}?lang=${lang}`, { waitUntil:'domcontentloaded' });
        check(`${tag} no signup on ${route}`, await page.locator('a[href^="/pilot-signup"]').count() === 0);
      }
      await page.goto(`${base}/pilot-signup?lang=${lang}`, { waitUntil:'domcontentloaded' });
      await page.evaluate(() => localStorage.clear()); await page.reload({ waitUntil:'domcontentloaded' });
      await page.getByRole('button', { name:t.start, exact:true }).click();
      const startFocus = await page.evaluate(() => {
        const h = document.querySelector('.pilot h2');
        return { focused: document.activeElement === h, top: h.getBoundingClientRect().top };
      });
      check(`${tag} advance focuses question at top`, startFocus.focused && startFocus.top >= 60 && startFocus.top < 260, JSON.stringify(startFocus));
      let langOk=false, alertOk=false, svcShot=false;
      for (let i=0;i<90;i++) {
        const h = (await page.locator('.pilot h2').first().innerText().catch(()=>'')) || '';
        const body = await page.locator('.pilot').innerText();
        if (body.includes(t.done)) break;
        const clickText = async (txt) => { await page.getByRole('button',{name:txt,exact:false}).first().click(); await page.waitForTimeout(60); };
        const cont = async () => clickText(t.cont);
        if (/name\?|nombre\?/.test(h) && !/Business|negocio|Legal|legal|assistant|asistente/.test(h)) {
          await page.locator('.pilot input').first().fill('Test Owner'); await cont();
        } else if (/owner|dueño/.test(h)) {
          check(`${tag} isOwner single-select no Continue`, await page.getByRole('button',{name:t.cont,exact:true}).count() === 0);
          await clickText(t.yes);
        }
        else if (/Business name|Nombre del negocio/.test(h)) { await page.locator('.pilot input').first().fill('Test Shop LLC'); await cont(); }
        else if (/mobile|celular/.test(h)) {
          const phoneInput = page.locator('.pilot input').first();
          await phoneInput.fill('512-555-0100');
          check(`${tag} phone US +1 mask + tel keypad`,
            (await phoneInput.inputValue()) === '+1 (512) 555-0100'
            && (await phoneInput.getAttribute('type')) === 'tel'
            && (await phoneInput.getAttribute('inputmode')) === 'tel',
            await phoneInput.inputValue());
          await cont(); }
        else if (/email|correo/.test(h) && !/calendar|calendario/.test(h)) { await page.locator('.pilot input').first().fill('test@example.com'); await cont(); }
        else if (/services do you do|servicios hace/.test(h)) {
          // Question 6 pills: tap selects (filled + aria-pressed), tap
          // again deselects, second pill independent.
          const pill1 = page.getByRole('button', { name:t.pill1, exact:true });
          const pill2 = page.getByRole('button', { name:t.pill2, exact:true });
          const pillState = async (pill) => pill.evaluate((el) => ({
            pressed: el.getAttribute('aria-pressed'),
            selected: el.classList.contains('selected'),
            bg: getComputedStyle(el).backgroundColor,
          }));
          await pill1.click();
          let st = await pillState(pill1);
          check(`${tag} Q6 pill tap selects visual state`, st.pressed === 'true' && st.selected && st.bg === 'rgb(15, 111, 208)', JSON.stringify(st));
          check(`${tag} Q6 pill value in textarea`, (await page.locator('.pilot textarea').inputValue()) === t.pill1, await page.locator('.pilot textarea').inputValue());
          await pill1.click();
          st = await pillState(pill1);
          check(`${tag} Q6 pill tap again deselects visual state`, st.pressed === 'false' && !st.selected && st.bg !== 'rgb(15, 111, 208)', JSON.stringify(st));
          check(`${tag} Q6 pill deselect clears value`, (await page.locator('.pilot textarea').inputValue()) === '', await page.locator('.pilot textarea').inputValue());
          await pill1.click(); await pill2.click();
          check(`${tag} Q6 two pills selected`, (await pillState(pill1)).pressed === 'true' && (await pillState(pill2)).pressed === 'true');
          await pill2.click();
          check(`${tag} Q6 deselect one keeps other`, (await pillState(pill1)).pressed === 'true' && (await pillState(pill2)).pressed === 'false');
          await cont(); }
        else if (/days|días/.test(h)) {
          check(`${tag} days multi-select keeps Continue`, await page.getByRole('button',{name:t.cont,exact:true}).count() === 1);
          await clickText(t.mon); await clickText(t.sat); await cont(); }
        else if (/hours|horario/.test(h)) await cont();
        else if (/Where do you work|Dónde trabaja/.test(h)) { await clickText('Austin'); await clickText('Round Rock'); await cont(); }
        else if (/customers call now|clientes ahora/.test(h)) {
          await page.locator('.pilot input').first().fill('5125550100');
          check(`${tag} customer number +1 mask`, (await page.locator('.pilot input').first().inputValue()) === '+1 (512) 555-0100');
          await cont(); }
        else if (/help with|le ayudamos/.test(h)) {
          check(`${tag} services multi-select keeps Continue`, await page.getByRole('button',{name:t.cont,exact:true}).count() === 1);
          await clickText(t.missed); await clickText(t.reviews);
          if (!svcShot) { await page.screenshot({ path: join(shots,`react-pilot-services-${vp}-${lang}.png`) }); svcShot=true; }
          await cont();
        } else if (/Reviews: do you have|Reseñas: ¿tiene/.test(h)) {
          check(`${tag} gbpStatus single-select no Continue`, await page.getByRole('button',{name:t.cont,exact:true}).count() === 0);
          await clickText(t.have);
        } else if (/Reviews: your Google profile|Reseñas: su perfil/.test(h)) {
          check(`${tag} googleProfile text keeps Continue`, await page.getByRole('button',{name:t.cont,exact:true}).count() === 1);
          await page.locator('.pilot input').first().fill('Test Shop LLC Austin'); await cont();
        } else if (/Reviews permission|Permiso de reseñas/.test(h)) {
          check(`${tag} reviews permission keeps Continue`, await page.getByRole('button',{name:t.cont,exact:true}).count() === 1);
          await page.locator('.pilot input[type="checkbox"]').check(); await cont();
        } else if (/ring now|suena su número/.test(h)) {
          check(`${tag} ringWhere single-select no Continue`, await page.getByRole('button',{name:t.cont,exact:true}).count() === 0);
          await clickText(t.housecall);
        }
        else if (/that system|ese sistema/.test(h)) await cont();
        else if (/ring first|suena primero/.test(h) && /forward|pasan/.test(h)) await clickText(t.yes);
        else if (/How long should you ring|Cuánto debe sonar/.test(h)) await clickText(t.ring);
        else if (/jobs be booked|se reservan/.test(h)) {
          check(`${tag} calendar single-select no Continue`, await page.getByRole('button',{name:t.cont,exact:true}).count() === 0);
          await clickText(t.housecall);
        }
        else if (/Connect your calendar|Conectar su calendario/.test(h)) {
          await page.locator('.pilot input[type="checkbox"]').check(); await cont();
        } else if (/Permission to book|Permiso para reservar/.test(h)) {
          await page.locator('.pilot input[type="checkbox"]').check(); await cont();
        } else if (/job alerts|avisos/.test(h)) { alertOk = body.includes(t.alertBoth); await clickText(t.alertBoth); }
        else if (/Assistant language|Idioma del asistente/.test(h)) {
          langOk = body.includes(t.langBoth) && !body.includes(t.alertBoth); await clickText(t.langBoth);
        } else if (/Last step|Último paso/.test(h)) {
          for (const cb of await page.locator('.pilot input[type="checkbox"]').all()) await cb.check();
          await page.locator('.pilot input:not([type="checkbox"])').last().fill('Test Owner');
          await clickText(t.submit);
        } else if (await page.getByRole('button',{name:t.skip,exact:true}).count()) await clickText(t.skip);
        else { check(`${tag} stuck at ${h}`, false); break; }
      }
      const doneBody = await page.locator('.pilot').innerText();
      check(`${tag} signup done + owner checklist`, doneBody.includes(t.done) && doneBody.includes(t.checklist), doneBody.slice(0,200));
      check(`${tag} submitted to worker with agreements`, !!submitted && submitted.data.agreePilot === true && submitted.email === 'test@example.com', JSON.stringify(submitted||{}).slice(0,200));
      check(`${tag} submitted phone formatted +1`, !!submitted && submitted.data.phone === '+1 (512) 555-0100', JSON.stringify(submitted?.data?.phone));
      check(`${tag} language Both label correct`, langOk);
      check(`${tag} alerts Both label correct`, alertOk);
      await page.screenshot({ path: join(shots,`react-pilot-confirm-${vp}-${lang}.png`) });
      await ctx.close();
    }
  }
  // Prefill from calculator params stays editable (EN + ES).
  for (const lang of ['en','es']) {
    const ctx = await browser.newContext({ viewport:{width:1280,height:900} });
    const page = await ctx.newPage();
    await page.goto(`${base}/pilot-signup?lang=${lang}&name=Prefill+Owner&business=Prefill+Shop&email=prefill@example.com`, { waitUntil:'domcontentloaded' });
    await page.evaluate(() => localStorage.clear());
    await page.reload({ waitUntil:'domcontentloaded' });
    await page.getByRole('button', { name: lang === 'es' ? 'Empezar' : 'Start', exact:true }).click();
    const nameInput = page.locator('.pilot input').first();
    check(`prefill-${lang} owner name prefilled`, await nameInput.inputValue() === 'Prefill Owner', await nameInput.inputValue());
    await nameInput.fill('Edited Owner');
    await page.getByRole('button',{name: lang === 'es' ? 'Continuar' : 'Continue', exact:true}).click();
    await page.getByRole('button',{name: lang === 'es' ? 'Sí' : 'Yes', exact:true}).click();
    const bizInput = page.locator('.pilot input').first();
    check(`prefill-${lang} business prefilled editable`, await bizInput.inputValue() === 'Prefill Shop', await bizInput.inputValue());
    // Back to the owner choice and re-tap Yes: auto-advances again.
    await page.getByRole('button',{name: lang === 'es' ? 'Atrás' : 'Back', exact:true}).click();
    check(`prefill-${lang} owner choice no Continue on back`, await page.getByRole('button',{name: lang === 'es' ? 'Continuar' : 'Continue', exact:true}).count() === 0);
    await page.getByRole('button',{name: lang === 'es' ? 'Sí' : 'Yes', exact:true}).click();
    check(`prefill-${lang} re-tap Yes advances to business`, await page.locator('.pilot input').first().inputValue() === 'Prefill Shop');
    await ctx.close();
  }
} finally { await browser.close(); server.close(); }
console.log(`\nPilot E2E: ${pass} passed, ${fail} failed`);
if (failures.length) console.log('Failures:\n- '+failures.join('\n- '));
process.exit(fail?1:0);
