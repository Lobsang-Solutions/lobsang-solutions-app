/**
 * Niche wording + email-gate visibility tests.
 * Run: node src/calculator/nicheTerms.test.mjs
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { NICHE_SLUGS, PRESETS, resultsVisible } from './math.ts';
import { STR_OVERRIDES, fieldLabel, trackText } from './nicheTerms.ts';

let passed = 0;
function check(name, fn) {
  fn();
  passed++;
  console.log('ok -', name);
}

check('gate: public locked hides results, demo and unlocked show', () => {
  assert.equal(resultsVisible(false, false), false);
  assert.equal(resultsVisible(false, true), true);
  assert.equal(resultsVisible(true, false), true);
});

check('gate: track rows, break-even and ads line render only when visible', () => {
  const src = readFileSync(new URL('../pages/CalculatorPage.tsx', import.meta.url), 'utf8');
  assert.match(src, /showResult \? \(\s*<div className="calc-rows"/);
  assert.match(src, /showResult && track === 'missed' && breakEvenText\(\)/);
  assert.match(src, /showResult && adsLine\(\)/);
  assert.match(src, /step === 'result' && \(showResult \? renderResult\(\) : renderGate\(\)\)/);
  assert.match(src, /if \(!showResult\) return null;/); // print sheet
  assert.doesNotMatch(src, /unlocked.*localStorage|localStorage.*unlocked/);
});

check('gate: ?demo=1 cannot bypass public route, demo only via /calc prop', () => {
  const src = readFileSync(new URL('../pages/CalculatorPage.tsx', import.meta.url), 'utf8');
  assert.doesNotMatch(src, /qs\.get\('demo'\)/);
  assert.doesNotMatch(src, /initial\.demo/);
  assert.match(src, /const demo = demoProp;/);
  const routes = readFileSync(new URL('../Routes.tsx', import.meta.url), 'utf8');
  assert.match(routes, /path="\/calc" element=\{<CalcRoute demo \/>\}/);
  assert.doesNotMatch(routes, /missed-call-calculator[^>]*demo/);
});

check('med spa and salon are separate niches with separate defaults', () => {
  assert.equal(NICHE_SLUGS.medspa, 'medspa');
  assert.equal(NICHE_SLUGS.salon, 'salon');
  assert.equal(PRESETS.medspa.label, 'Med spa');
  assert.equal(PRESETS.salon.label, 'Salon');
  assert.ok(PRESETS.medspa.vals.value > PRESETS.salon.vals.value);
  assert.ok(PRESETS.medspa.vals.qValue > PRESETS.salon.vals.qValue);
});

check('dental wording: patients and appointments, never jobs', () => {
  assert.match(fieldLabel('dental', 'en', 'value', ''), /new patient appointment/);
  assert.match(fieldLabel('dental', 'en', 'revJobs', ''), /Appointments per month/);
  assert.match(fieldLabel('dental', 'es', 'value', ''), /paciente nuevo/);
  assert.match(fieldLabel('dental', 'es', 'revJobs', ''), /Citas por mes/);
  assert.match(STR_OVERRIDES.dental.en.rows.gross, /appointment/);
  assert.match(trackText('dental', 'en', 'missed', 'why', ''), /new patient/);
});

check('med spa treatments/clients vs salon services/appointments', () => {
  assert.match(fieldLabel('medspa', 'en', 'value', ''), /treatment/);
  assert.match(fieldLabel('medspa', 'es', 'revJobs', ''), /Tratamientos/);
  assert.match(fieldLabel('salon', 'en', 'value', ''), /service/);
  assert.match(fieldLabel('salon', 'en', 'revJobs', ''), /Appointments/);
  assert.match(STR_OVERRIDES.medspa.en.rows.jobsLost, /Treatments/);
  assert.match(STR_OVERRIDES.salon.en.rows.jobsLost, /Appointments/);
});

check('restaurant wording: orders and guests', () => {
  assert.match(fieldLabel('restaurant', 'en', 'value', ''), /order/);
  assert.match(fieldLabel('restaurant', 'en', 'revJobs', ''), /Orders and guests/);
  assert.match(fieldLabel('restaurant', 'es', 'crmOld', ''), /Invitados/);
  assert.match(STR_OVERRIDES.restaurant.en.rows.gross, /order/);
});

check('home services keep baseline job wording', () => {
  assert.equal(fieldLabel('home', 'en', 'value', 'Average job value'), 'Average job value');
  assert.equal(STR_OVERRIDES.home, undefined);
});

console.log(`${passed} checks passed`);
