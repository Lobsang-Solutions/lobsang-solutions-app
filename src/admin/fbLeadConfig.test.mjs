/**
 * Unit tests for FB Lead config logic.
 * Run: node src/admin/fbLeadConfig.test.mjs
 * Node strips types from fbLeadConfig.ts on import (erasable syntax only).
 */
import assert from 'node:assert/strict';
import {
  DEFAULT_FB_LEAD_CONFIG,
  customValuesChecklist,
  exportConfig,
  instantText,
  money,
  parseImportedConfig,
  totalMaxSpend,
  validateConfig,
} from './fbLeadConfig.ts';

let passed = 0;
function check(name, fn) {
  fn();
  passed++;
  console.log('ok -', name);
}

check('default total max is English launch $210 (10 x 7 x 3)', () => {
  assert.equal(totalMaxSpend(DEFAULT_FB_LEAD_CONFIG), 210);
  assert.equal(money(210), '$210');
  assert.equal(money(5000), '$5,000');
});

check('instant text EN substitutes every variable', () => {
  const c = {
    ...DEFAULT_FB_LEAD_CONFIG,
    businessName: 'Acme Plumbing',
    ownerFirstName: 'Maria',
    assistantName: 'Andy',
  };
  const t = instantText(c, 'en', { firstName: 'Sam', companyName: "Sam's Roofing" });
  assert.ok(t.startsWith('Hi Sam, this is Maria with Acme Plumbing.'));
  assert.ok(t.includes("missed calls for Sam's Roofing"));
  assert.ok(t.includes('set up Andy free for 30 days'));
  assert.ok(t.includes(c.bookingLink));
  assert.ok(t.includes(c.calculatorLink));
  assert.ok(!t.includes('{{'));
});

check('instant text ES substitutes and uses ES calculator link', () => {
  const t = instantText(DEFAULT_FB_LEAD_CONFIG, 'es', {
    firstName: 'Sam',
    companyName: 'Techos Sam',
  });
  assert.ok(t.startsWith('Hola Sam, soy Tenzin de Lobsang Solutions.'));
  assert.ok(t.includes('lang=es'));
  assert.ok(!t.includes('{{'));
});

check('checklist has registry keys, total, qualification, manual Meta note', () => {
  const s = customValuesChecklist(DEFAULT_FB_LEAD_CONFIG);
  for (const k of [
    'fb_business_name = Lobsang Solutions',
    'fb_owner_first_name = Tenzin',
    'fb_timing_days = 0,1,3,5',
    'fb_calculator_link_es = ',
    'Total max spend: $210',
    '4+ missed calls/week',
    '$5,000+/month',
    'Meta Ads Manager (manual paste',
  ]) {
    assert.ok(s.includes(k), `missing: ${k}`);
  }
});

check('export then import round-trips', () => {
  const c = {
    ...DEFAULT_FB_LEAD_CONFIG,
    businessName: 'Acme Plumbing',
    language: 'es',
    mediaType: 'video',
    dailyBudget: 15,
    timingDays: [0, 2, 4, 7],
  };
  const back = parseImportedConfig(JSON.stringify(exportConfig(c)));
  assert.equal(back.businessName, 'Acme Plumbing');
  assert.equal(back.language, 'es');
  assert.equal(back.mediaType, 'video');
  assert.equal(back.dailyBudget, 15);
  assert.deepEqual(back.timingDays, [0, 2, 4, 7]);
  assert.equal(back.mediaFiles, c.mediaFiles);
  assert.equal(totalMaxSpend(back), 15 * 7 * 3);
});

check('import flat partial keeps defaults, bad JSON throws plain error', () => {
  const c = parseImportedConfig('{"businessName":"Solo Shop","dailyBudget":20}');
  assert.equal(c.businessName, 'Solo Shop');
  assert.equal(c.ownerFirstName, 'Tenzin');
  assert.equal(c.dailyBudget, 20);
  assert.throws(() => parseImportedConfig('not json'), /not valid JSON/);
});

check('validate flags missing required and both-language budget honesty', () => {
  const bad = { ...DEFAULT_FB_LEAD_CONFIG, businessName: '', dailyBudget: 0 };
  const w = validateConfig(bad);
  assert.ok(w.some((x) => x.includes('Business name')));
  assert.ok(w.some((x) => x.includes('Daily budget')));
  // Default is both languages with 3 ad sets: Spanish not counted.
  assert.ok(
    validateConfig(DEFAULT_FB_LEAD_CONFIG).some((x) =>
      x.includes('Spanish ad set'),
    ),
  );
  const ok = { ...DEFAULT_FB_LEAD_CONFIG, language: 'en' };
  assert.deepEqual(validateConfig(ok), []);
});

console.log(`\n${passed} checks passed`);
