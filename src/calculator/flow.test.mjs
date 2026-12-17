/**
 * Dec 16 QA unit tests: one-question flow, calls/day, EN/ES labels,
 * gate honesty, CTA wording, audience phone separation, button CSS.
 * Run: node src/calculator/flow.test.mjs
 */
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FIELDS } from './fields.ts';
import { buildSteps, hiddenFieldIds } from './steps.ts';
import { INPUT_IDS, PRESETS, TRACKS, calculate } from './math.ts';
import { FIELD_LABEL_OVERRIDES } from './nicheTerms.ts';

let passed = 0;
function check(name, fn) {
  fn();
  passed++;
  console.log('ok -', name);
}
const root = fileURLToPath(new URL('../../', import.meta.url));
const read = (rel) => readFileSync(join(root, rel), 'utf8');
const branch = { crmHasList: '', speedHasLeads: '', adsCapture: '' };
const inputs = { ...PRESETS.home.vals };

check('one question at a time: picker, crew, revenue, niche, then fields', () => {
  const steps = buildSteps(['missed'], {}, branch, inputs, '', '');
  assert.deepEqual(steps, [
    'picker', 'crew', 'revenue', 'niche',
    'field:missed:calls', 'field:missed:missed', 'field:missed:value',
    'field:missed:close', 'field:missed:recover', 'result',
  ]);
});

check('size branching: who after size known, locations only bigger shops', () => {
  const small = buildSteps(['missed'], {}, branch, inputs, 'solo', 'skip');
  assert.ok(small.includes('who'));
  assert.ok(!small.includes('locations'));
  const large = buildSteps(['missed'], {}, branch, inputs, '10+', '');
  assert.deepEqual(large.slice(0, 6), ['picker', 'crew', 'revenue', 'who', 'locations', 'niche']);
});

check('quiz and ads are one item per screen, covered tracks skipped', () => {
  const steps = buildSteps(['missed', 'speed', 'crm'], { crm: 'covered' }, branch, inputs, '', '');
  assert.ok(steps.includes('quiz:missed'));
  assert.ok(steps.includes('quiz:speed'));
  assert.ok(steps.includes('quiz:crm'));
  assert.ok(!steps.some((s) => s.startsWith('field:crm:')));
  assert.deepEqual(
    steps.filter((s) => s.startsWith('ads:')),
    ['ads:capture', 'ads:spend', 'ads:leads', 'ads:missed'],
  );
  const none = buildSteps(['speed'], {}, { ...branch, adsCapture: 'none' }, inputs, '', '');
  assert.ok(!none.includes('ads:missed'));
});

check('branch gates are their own screen and exclusion drops fields', () => {
  const steps = buildSteps(['crm'], {}, { ...branch, crmHasList: 'no' }, inputs, '', '');
  assert.ok(steps.includes('gate:crm'));
  assert.ok(!steps.some((s) => s.startsWith('field:crm:')));
  const speed = buildSteps(['speed'], {}, { ...branch, speedHasLeads: 'no' }, inputs, '', '');
  assert.ok(speed.includes('gate:speed'));
  assert.ok(!speed.some((s) => s.startsWith('field:speed:')));
});

check('hidden fields: zero answers skip moot questions', () => {
  assert.deepEqual(hiddenFieldIds('missed', { ...inputs, missed: 0 }, branch), ['close', 'recover']);
  const steps = buildSteps(['missed'], {}, branch, { ...inputs, missed: 0 }, '', '');
  assert.ok(!steps.includes('field:missed:close'));
  assert.ok(steps.includes('field:missed:value'));
});

check('calls/day is first missed question and restores from storage shape', () => {
  assert.equal(FIELDS.missed[0].id, 'calls');
  assert.ok(INPUT_IDS.includes('calls'));
  // Old saved snapshot without calls: preset default fills it (loadSnapshot
  // starts from preset vals and overlays saved numbers).
  const restored = { ...PRESETS.home.vals, missed: 2 };
  assert.ok(restored.calls >= restored.missed || restored.calls === 5);
  const src = read('src/pages/CalculatorPage.tsx');
  assert.match(src, /const inputs = \{ \.\.\.PRESETS\[niche\]\.vals \};/);
  assert.match(src, /for \(const id of INPUT_IDS\)/);
});

check('subset clamps: slider max, number max, aria, labels, restore', () => {
  const r = calculate({ ...inputs, calls: 1, missed: 9, value: 100, close: 10, recover: 10 }, ['missed']);
  assert.equal(r.detail.missed.extra.missedPerDay, 1);
  assert.equal(r.detail.missed.extra.callsPerMonth, 30);
  const src = read('src/pages/CalculatorPage.tsx');
  // Every edit/preset/segment/restore path runs clampInputs.
  assert.match(src, /return clampInputs\(next\);/);
  assert.match(src, /setInputs\(clampInputs\(\{ \.\.\.PRESETS\[next\]\.vals \}\)\);/);
  assert.match(src, /inputs: clampInputs\(inputs\),/);
  assert.match(src, /const inputs = clampInputs\(sameNiche/);
  // Dynamic slider max = whole: missed/after-hours at calls entered,
  // lift at 10-close, out-of-10 at 10; number input + aria follow.
  assert.match(src, /if \(def\.id === 'missed'\) return \{ max: inputs\.calls, subset: true \};/);
  assert.match(src, /if \(def\.id === 'ahCalls' && callsKnown\(\)\) return \{ max: inputs\.calls, subset: true \};/);
  assert.match(src, /if \(def\.id === 'qLift'\) return \{ max: Math\.max\(0, 10 - inputs\.qClose\), subset: true \};/);
  assert.match(src, /if \(def\.unit === '\/10'\) return \{ max: 10, subset: true \};/);
  assert.match(src, /max=\{subset \? max : undefined\}/);
  assert.match(src, /aria-valuemax=\{max\}/);
  assert.match(src, /aria-valuenow=/);
  // Dynamic max label under the slider, EN and ES.
  assert.match(src, /maxLabel: 'Max',/);
  assert.match(src, /maxLabel: 'Máx\.',/);
  assert.match(src, /subset \? `\$\{t\.maxLabel\} ` : ''/);
  // Ads missed subset of leads in UI, both ads renderers + restore.
  assert.match(src, /next\.missed = String\(clampAdsMissed\(leads, missed\)\);/);
  assert.match(src, /ads\.missed = String\(clampAdsMissed\(savedLeads, savedMissed\)\);/);
  assert.equal((src.match(/max=\{(?:key === 'missed' \? )?parseAmount\(ads\.leads\) \?\? undefined/g) || []).length, 2);
  assert.match(src, /adsMissedMax: \(n: string\) => `Missed leads cannot be more than your/);
  assert.match(src, /adsMissedMax: \(n: string\) => `Los clientes perdidos no pueden ser más que sus/);
  assert.match(src, /inputs\.missed \* DAYS_PER_MONTH/);
  assert.doesNotMatch(src, /WEEKS_PER_MONTH/);
});

check('every field label is a full question EN and ES, with ¿ in ES', () => {
  for (const track of TRACKS) {
    for (const def of FIELDS[track]) {
      assert.ok(def.label.en.endsWith('?'), `${track}/${def.id} EN: ${def.label.en}`);
      assert.ok(def.label.es.includes('¿') && def.label.es.endsWith('?'), `${track}/${def.id} ES: ${def.label.es}`);
    }
  }
  for (const [niche, overrides] of Object.entries(FIELD_LABEL_OVERRIDES)) {
    for (const [id, label] of Object.entries(overrides)) {
      assert.ok(label.en.endsWith('?'), `${niche}/${id} EN: ${label.en}`);
      assert.ok(label.es.includes('¿') && label.es.endsWith('?'), `${niche}/${id} ES: ${label.es}`);
    }
  }
});

check('gate wording honest about email code in EN and ES, teaser has no numbers', () => {
  const src = read('src/pages/CalculatorPage.tsx');
  assert.match(src, /we email you a 6 digit code\. Enter the code to unlock/);
  assert.match(src, /le enviamos un código de 6 dígitos\. Escriba el código para desbloquear/);
  assert.match(src, /We use your email only to follow up on your numbers\. No spam\./);
  assert.match(src, /Usamos su correo solo para dar seguimiento a sus números\. Sin spam\./);
  assert.doesNotMatch(src, /Which email should we send it to\? Just fill this form/);
  // After code sent: email-code button gone (form stage only), resend is a small link.
  assert.match(src, /gateStage === 'form' \? \(\s*<button[^>]*>\{t\.gateBtn\}<\/button>/);
  assert.match(src, /className="calc-resend-link"[^>]*>\{t\.gateResend\}/);
  assert.match(src, /Didn't get it\? Send a new code/);
  assert.match(src, /¿No lo recibió\? Enviar un código nuevo/);
  // No leak numbers pre-gate: rows/ads/break-even/print all guarded.
  assert.match(src, /showResult \? \(\s*<div className="calc-rows"/);
  assert.match(src, /showResult && adsLine\(\)/);
  assert.match(src, /if \(!showResult\) return null;/);
});

check('result CTA exact EN, full ES equivalent, Continue labels', () => {
  const src = read('src/pages/CalculatorPage.tsx');
  assert.match(src, /book: 'Book free setup',/);
  assert.match(src, /bookFree: 'Book your free setup',/);
  assert.match(src, /book: 'Reservar configuración gratuita',/);
  assert.match(src, /continueLabel: 'Continue',/);
  assert.match(src, /continueLabel: 'Continuar',/);
  assert.doesNotMatch(src, /next: 'Next'|next: 'Siguiente'/);
  assert.doesNotMatch(src, /Reservar mi llamada gratuita de prueba/);
  assert.match(src, /Un mes cuenta como 30 días\./);
  assert.doesNotMatch(src, /52 semanas entre 12/);
});

check('audience phone separation: no toll-free number anywhere in src', () => {
  const walk = (dir) => readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
  for (const file of [...walk(join(root, 'src')), join(root, 'index.html'), join(root, 'public/llms.txt')]) {
    if (file.endsWith('.test.mjs')) continue;
    const text = readFileSync(file, 'utf8');
    assert.doesNotMatch(text, /844/, `toll-free digits in ${file}`);
    assert.doesNotMatch(text, /484-3939/, file);
  }
  const site = read('src/site.ts');
  assert.match(site, /pathname === '\/enterprise'/);
  assert.match(site, /return null;/);
  // Enterprise/staffing pages never reference the automation phone.
  for (const page of ['src/pages/EnterprisePage.tsx', 'src/pages/StaffingPage.tsx']) {
    assert.doesNotMatch(read(page), /737|PHONE/, page);
  }
  // Home general contact + government FAQ: no 737; local FAQ keeps it.
  const home = read('src/pages/HomePage.tsx');
  assert.match(home, /Email contact@lobsangsolutions\.com or book a call online/);
  assert.match(home, /Book a project scoping call, schedule a capability briefing/);
  assert.match(home, /Book a free missed-call audit or call \+1 \(737\) 271-0776/);
  assert.match(home, /does two things/);
  assert.match(home, /hace dos cosas/);
  assert.doesNotMatch(home, /three things|tres cosas/);
  const esFaq = home.slice(home.indexOf('es: ['));
  assert.doesNotMatch(esFaq, /inteligencia artificial/);
});

check('CTA labels not mixed: enterprise scoping, staffing talent, gov briefing', () => {
  const i18n = read('src/i18n.tsx');
  assert.match(i18n, /'enterprise\.ctaButton': 'Book a project scoping call'/);
  assert.match(i18n, /'enterprise\.capabilityBriefing': 'Schedule a capability briefing'/);
  assert.match(i18n, /'staffing\.ctaButton': 'Book a talent planning call'/);
  assert.doesNotMatch(read('src/pages/StaffingPage.tsx'), /capabilityBriefing|enterprise\.ctaButton/);
  assert.doesNotMatch(read('src/pages/EnterprisePage.tsx'), /staffing\.ctaButton/);
});

check('button pattern CSS: radius10, 11x20, min48, gold shine, reduced motion', () => {
  const css = read('src/calculator/calculator.css');
  for (const sel of ['.calc-primary', '.calc-book']) {
    const block = css.match(new RegExp(`\\${sel} \\{[^}]+\\}`))?.[0] ?? '';
    assert.match(block, /padding: 11px 20px/, sel);
    assert.match(block, /border-radius: 10px/, sel);
    assert.match(block, /min-height: 48px/, sel);
    assert.doesNotMatch(block, /width: 100%/, `${sel} stretched by default`);
  }
  assert.match(css, /calcBtnShine 4\.5s/);
  assert.match(css, /rgba\(245,197,66,\.55\)/); // gold shine only
  assert.match(css, /prefers-reduced-motion: reduce/);
  assert.match(css, /\.calc-primary:focus-visible/);
  // Mobile intentional full width only inside the small-screen query.
  const mobile = css.slice(css.indexOf('@media (max-width: 640px)'));
  assert.match(mobile, /\.calc-primary, \.calc-book \{ width: 100%; \}/);
});

check('nav rule: single-select auto-advances with no Continue, multi/slider/number keep Continue', () => {
  const src = read('src/pages/CalculatorPage.tsx');
  // Classification: crew/revenue/who/locations/niche/ads capture/quiz/gate are single-select.
  assert.match(src, /\['crew', 'revenue', 'who', 'locations', 'niche', 'ads:capture'\]/);
  assert.match(src, /stepId\.startsWith\('quiz:'\)/);
  assert.match(src, /stepId\.startsWith\('gate:'\)/);
  // Continue renders only for non-single-select steps (picker multi, ads number, field slider/number).
  assert.match(src, /step !== 'result' && !isSingleSelectStep\(step\)/);
  // Optional single-select steps show Skip (EN/ES), not Continue.
  assert.match(src, /\['crew', 'revenue', 'who', 'locations'\]\.includes\(step\)/);
  assert.match(src, /className="calc-skip" onClick=\{skipStep\}/);
  assert.match(src, /skip: 'Skip'/);
  assert.match(src, /skip: 'Omitir'/);
  assert.match(src, /Optional\. Tap Skip to skip\./);
  assert.match(src, /Opcional\. Toque Omitir para saltar\./);
  assert.doesNotMatch(src, /Tap Next to skip|Toque Siguiente para saltar/);
  // Tap records the answer and advances in the same click (click fires
  // before change; re-tapping a prefilled radio fires no change).
  assert.match(src, /onClick=\{auto \? \(\) => \{ onChange\(val\); autoAdvance\(\); \} : undefined\}/);
  assert.match(src, /if \(type\.preset !== niche\) applyNiche\(type\.preset\);\s*autoAdvance\(\);/);
  // Demo all-on-one-page never advances.
  assert.match(src, /function autoAdvance\(\) \{\s*if \(demo\) return;/);
});

console.log(`\n${passed} flow tests passed`);
