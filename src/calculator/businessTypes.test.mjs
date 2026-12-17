/**
 * Dec 16 searchable business-type picker tests: catalog coverage,
 * preset mapping, accent-insensitive EN/ES search, ?niche= slugs,
 * saved-selection validation, picker wiring in CalculatorPage.
 * Run: node src/calculator/businessTypes.test.mjs
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { NICHE_SLUGS, PRESETS } from './math.ts';
import {
  BUSINESS_TYPES,
  BUSINESS_TYPE_GROUPS,
  bizTypeLabel,
  businessTypeBySlug,
  normalizeSearch,
  sanitizeBizType,
  searchBusinessTypes,
} from './businessTypes.ts';

let passed = 0;
function check(name, fn) {
  fn();
  passed++;
  console.log('ok -', name);
}
const slugs = (list) => list.map((t) => t.slug);

check('catalog: 60 types, unique slugs, EN+ES labels, valid preset/group', () => {
  assert.equal(BUSINESS_TYPES.length, 60);
  assert.equal(new Set(slugs(BUSINESS_TYPES)).size, BUSINESS_TYPES.length);
  const groups = new Set(BUSINESS_TYPE_GROUPS.map((g) => g.id));
  for (const type of BUSINESS_TYPES) {
    assert.ok(type.en.trim() && type.es.trim(), type.slug);
    assert.ok(type.preset in PRESETS, `${type.slug} preset ${type.preset}`);
    assert.ok(groups.has(type.group), `${type.slug} group ${type.group}`);
    assert.match(type.slug, /^[a-z0-9-]+$/, type.slug);
  }
  for (const group of BUSINESS_TYPE_GROUPS) {
    assert.ok(BUSINESS_TYPES.some((t) => t.group === group.id), group.id);
    assert.ok(group.en.trim() && group.es.trim(), group.id);
  }
});

check('coverage: major home services plus chiropractor/physiotherapist etc', () => {
  const have = new Set(slugs(BUSINESS_TYPES));
  for (const slug of [
    'hvac', 'plumbing', 'roofing', 'electrical', 'general-contractor', 'handyman',
    'landscaping', 'tree-service', 'pest-control', 'house-cleaning', 'carpet-cleaning',
    'pressure-washing', 'painting', 'flooring', 'concrete', 'fencing', 'garage-door',
    'appliance-repair', 'locksmith', 'moving', 'junk-removal', 'pool-service', 'septic',
    'solar', 'windows-doors', 'gutters', 'drywall', 'carpentry', 'masonry', 'excavation',
    'home-inspection', 'chimney', 'restoration', 'security-alarms',
    'chiropractor', 'physiotherapist', 'dental', 'medical-clinic', 'optometry',
    'veterinary', 'massage', 'acupuncture', 'mental-health', 'podiatry', 'dermatology',
    'urgent-care', 'hair-salon', 'barbershop', 'med-spa', 'nail-salon', 'spa',
    'restaurant', 'catering', 'auto-repair', 'towing', 'real-estate', 'law-office',
    'accounting', 'insurance', 'other',
  ]) assert.ok(have.has(slug), slug);
});

check('preset map: home/health/beauty/food/other as designed', () => {
  const preset = (slug) => businessTypeBySlug(slug).preset;
  assert.equal(preset('hvac'), 'home');
  assert.equal(preset('chiropractor'), 'dental');
  assert.equal(preset('physiotherapist'), 'dental');
  assert.equal(preset('veterinary'), 'dental');
  assert.equal(preset('hair-salon'), 'salon');
  assert.equal(preset('barbershop'), 'salon');
  assert.equal(preset('med-spa'), 'medspa');
  assert.equal(preset('restaurant'), 'restaurant');
  assert.equal(preset('catering'), 'restaurant');
  assert.equal(preset('auto-repair'), 'home');
  assert.equal(preset('other'), 'home');
});

check('search EN: chiro, physical therapy, exact spa first', () => {
  assert.deepEqual(slugs(searchBusinessTypes('chiro')), ['chiropractor']);
  assert.deepEqual(slugs(searchBusinessTypes('Chiropractor')), ['chiropractor']);
  assert.deepEqual(slugs(searchBusinessTypes('physical therapy')), ['physiotherapist']);
  assert.equal(searchBusinessTypes('spa')[0].slug, 'spa');
  assert.equal(searchBusinessTypes('').length, BUSINESS_TYPES.length);
  assert.deepEqual(searchBusinessTypes('zzzznope'), []);
});

check('search ES + keywords: fisioterapeuta, plomero, quiropráctico', () => {
  assert.deepEqual(slugs(searchBusinessTypes('fisioterapeuta')), ['physiotherapist']);
  assert.deepEqual(slugs(searchBusinessTypes('plomero')), ['plumbing']);
  assert.deepEqual(slugs(searchBusinessTypes('quiropráctico')), ['chiropractor']);
  assert.deepEqual(slugs(searchBusinessTypes('aire acondicionado')), ['hvac']);
  assert.deepEqual(slugs(searchBusinessTypes('barbería')), ['barbershop']);
});

check('search accent-insensitive both ways', () => {
  assert.equal(normalizeSearch('Plomería'), 'plomeria');
  assert.deepEqual(slugs(searchBusinessTypes('plomeria')), ['plumbing']);
  assert.deepEqual(slugs(searchBusinessTypes('plomería')), ['plumbing']);
  assert.deepEqual(slugs(searchBusinessTypes('QUIROPRACTICO')), ['chiropractor']);
  assert.deepEqual(slugs(searchBusinessTypes('jardineria')), ['landscaping']);
});

check('?niche= slugs: business types preselect, old NICHE_SLUGS keep working', () => {
  assert.equal(businessTypeBySlug('chiropractor').preset, 'dental');
  assert.equal(businessTypeBySlug('hvac').slug, 'hvac');
  assert.equal(businessTypeBySlug('medspa').slug, 'med-spa');
  assert.equal(businessTypeBySlug('salon').slug, 'hair-salon');
  assert.equal(businessTypeBySlug('clinic').slug, 'medical-clinic');
  assert.equal(businessTypeBySlug('home'), null); // generic preset only
  assert.equal(businessTypeBySlug('nope'), null);
  // Legacy map untouched for generic slugs.
  assert.equal(NICHE_SLUGS.home, 'home');
  assert.equal(NICHE_SLUGS.roofing, 'home');
  assert.equal(NICHE_SLUGS.dental, 'dental');
  const src = readFileSync(new URL('../pages/CalculatorPage.tsx', import.meta.url), 'utf8');
  assert.match(src, /const bizParam = businessTypeBySlug\(nicheParam\);/);
  assert.match(src, /const nicheSlug = NICHE_SLUGS\[nicheParam\];/);
});

check('saved selection: canonical labels restored, custom kept, junk dropped', () => {
  assert.deepEqual(
    sanitizeBizType({ slug: 'chiropractor', en: 'Hacked', es: 'Hacked' }),
    { slug: 'chiropractor', en: 'Chiropractor', es: 'Quiropráctico' },
  );
  assert.deepEqual(
    sanitizeBizType({ slug: 'custom', en: '  Dog grooming  ', es: '' }),
    { slug: 'custom', en: 'Dog grooming', es: 'Dog grooming' },
  );
  assert.equal(sanitizeBizType({ slug: 'nope', en: 'X', es: 'X' }), null);
  assert.equal(sanitizeBizType('chiropractor'), null);
  assert.equal(sanitizeBizType(null), null);
  assert.equal(bizTypeLabel(null, 'en', 'Fallback'), 'Fallback');
  assert.equal(bizTypeLabel({ slug: 'x', en: 'EN', es: 'ES' }, 'es', 'F'), 'ES');
});

check('picker wiring: search + grouped list, tap selects and auto-advances', () => {
  const src = readFileSync(new URL('../pages/CalculatorPage.tsx', import.meta.url), 'utf8');
  assert.match(src, /id="calc-biz-search"/);
  assert.match(src, /className="calc-biz-list"/);
  assert.match(src, /BUSINESS_TYPE_GROUPS\.map/);
  assert.match(src, /searchBusinessTypes\(showingSelection \? '' : shownQuery\)/);
  assert.match(src, /onClick=\{\(\) => chooseBizType\(type\)\}/);
  assert.match(src, /function chooseBizType\(type: BusinessType\) \{\s*setBizType\(\{ slug: type\.slug, en: type\.en, es: type\.es \}\);\s*setBizQuery\(lang === 'es' \? type\.es : type\.en\);\s*if \(type\.preset !== niche\) applyNiche\(type\.preset\);\s*autoAdvance\(\);/);
  // No-match custom option, home preset.
  assert.match(src, /matches\.length === 0 && typed/);
  assert.match(src, /bizUseCustom: \(typed: string\) => `Use "\$\{typed\}"`/);
  assert.match(src, /bizUseCustom: \(typed: string\) => `Usar "\$\{typed\}"`/);
  // Selected highlighted + search box shows selection on Back.
  assert.match(src, /aria-pressed=\{selectedType\}/);
  assert.match(src, /is-selected/);
  // Old preset-button niche step is gone.
  assert.doesNotMatch(src, /\(Object\.keys\(PRESETS\) as Niche\[\]\)\.map/);
});

check('label flows to summary, gate, pilot prefill and print; persisted', () => {
  const src = readFileSync(new URL('../pages/CalculatorPage.tsx', import.meta.url), 'utf8');
  assert.match(src, /lines\.push\(`\$\{t\.businessType\}: \$\{businessLabel\(\)\}`\);/);
  assert.match(src, /niche: businessLabelEn\(\),/); // gate payload + pilot prefill
  assert.equal((src.match(/niche: businessLabelEn\(\),/g) || []).length, 2);
  assert.match(src, /`Business type: \$\{businessLabelEn\(\)\}`/);
  assert.match(src, /<p>\{businessLabel\(\)\} · \{today\}<\/p>/); // print sheet
  assert.match(src, /niche, bizType, selected,/); // snapshot save
  assert.match(src, /bizType: sanitizeBizType\(data\.bizType\),/); // snapshot load
  const css = readFileSync(new URL('./calculator.css', import.meta.url), 'utf8');
  assert.match(css, /\.calc-biz-list \{[^}]*overflow-y: auto/);
  assert.match(css, /\.calc-biz-option \{[^}]*min-height: 48px/);
  assert.match(css, /\.calc-bizsearch input\[type="search"\] \{[^}]*font-size: 16px/);
});

console.log(`\n${passed} businessTypes tests passed`);
