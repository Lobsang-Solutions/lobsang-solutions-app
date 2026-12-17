import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  formatCurrency,
  formatCurrencyInput,
  formatGroupedNumber,
  formatNumberInput,
  formatPhoneInput,
  normalizePhoneNumber,
  parseAmount,
} from './format.ts';

let n = 0;
const t = (name, fn) => { fn(); n++; console.log('ok -', name); };

t('phone defaults US +1 (xxx) xxx-xxxx while typing and pasting', () => {
  assert.equal(formatPhoneInput('5'), '+1 (5');
  assert.equal(formatPhoneInput('5125'), '+1 (512) 5');
  assert.equal(formatPhoneInput('5125550100'), '+1 (512) 555-0100');
  assert.equal(formatPhoneInput('15125550100'), '+1 (512) 555-0100');
  assert.equal(formatPhoneInput('+1 512.555.0100'), '+1 (512) 555-0100');
  assert.equal(formatPhoneInput('(512) 555-0100'), '+1 (512) 555-0100');
  assert.equal(formatPhoneInput('+1 (512) 555-0100'), '+1 (512) 555-0100');
  assert.equal(formatPhoneInput('5125550100 x42'), '+1 (512) 555-0100 ext. 42');
  // Deleting the last digit clears instead of sticking on the prefix.
  assert.equal(formatPhoneInput('+1 (', '+1 (5'), '');
  assert.equal(formatPhoneInput(''), '');
});

t('phone preserves international grouping and digits', () => {
  assert.equal(formatPhoneInput('+44 20 7946 0958'), '+44 20 7946 0958');
  assert.equal(formatPhoneInput('+52 55 1234 5678'), '+52 55 1234 5678');
  assert.equal(formatPhoneInput('0044 20 7946 0958'), '+442079460958');
  assert.equal(formatPhoneInput('+'), '+');
  assert.equal(normalizePhoneNumber('+44 20 7946 0958'), '+442079460958');
  assert.equal(normalizePhoneNumber('0044 20 7946 0958'), '+442079460958');
  assert.equal(normalizePhoneNumber('5125550100'), '+15125550100');
  assert.equal(normalizePhoneNumber('+1 (512) 555-0100 ext. 42'), '+15125550100');
  assert.equal(normalizePhoneNumber('512555'), null);
  assert.equal(normalizePhoneNumber('+0123'), null);
});

t('currency shows $ commas decimals and parses back exactly', () => {
  assert.equal(formatCurrency(1234.5), '$1,234.50');
  assert.equal(formatCurrency('5000'), '$5,000.00');
  assert.equal(formatCurrency(''), '');
  assert.equal(formatCurrencyInput('1234'), '$1,234');
  assert.equal(formatCurrencyInput('1234.'), '$1,234.');
  assert.equal(formatCurrencyInput('$1,234.5'), '$1,234.5');
  assert.equal(formatCurrencyInput('1234.567'), '$1,234.56');
  assert.equal(parseAmount('$1,234.50'), 1234.5);
  assert.equal(parseAmount('1,234.5'), 1234.5);
  assert.equal(parseAmount('$5,000.00'), 5000);
  assert.equal(parseAmount('.5'), 0.5);
  assert.equal(parseAmount(''), null);
  assert.equal(parseAmount('abc'), null);
});

t('plain amounts group with commas and keep decimals', () => {
  assert.equal(formatNumberInput('5000'), '5,000');
  assert.equal(formatNumberInput('2.5'), '2.5');
  assert.equal(formatNumberInput('40.9', { integer: true }), '40');
  assert.equal(formatGroupedNumber(5000), '5,000');
  assert.equal(formatGroupedNumber(2.5), '2.5');
  assert.equal(formatGroupedNumber(''), '');
});

t('every phone/amount field uses tel/decimal/numeric keypads', () => {
  const inputs = readFileSync(new URL('./FormattedInputs.tsx', import.meta.url), 'utf8');
  assert.match(inputs, /type="tel"\s+inputMode="tel"/);
  assert.match(inputs, /inputMode=\{integer \? 'numeric' : 'decimal'\}/);
  const calc = readFileSync(new URL('../pages/CalculatorPage.tsx', import.meta.url), 'utf8');
  const pilot = readFileSync(new URL('../pages/PilotSignupPage.tsx', import.meta.url), 'utf8');
  const careers = readFileSync(new URL('../pages/CareersPage.tsx', import.meta.url), 'utf8');
  const fb = readFileSync(new URL('../pages/FbLeadConfigPage.tsx', import.meta.url), 'utf8');
  for (const src of [calc, pilot, careers, fb]) {
    assert.doesNotMatch(src, /type="number"/);
    assert.match(src, /PhoneInput/);
  }
  assert.match(calc, /CurrencyInput/);
  assert.match(fb, /CurrencyInput/);
});

t('Continue EN / Continuar ES, no Next/Siguiente advance button', () => {
  const calc = readFileSync(new URL('../pages/CalculatorPage.tsx', import.meta.url), 'utf8');
  assert.match(calc, /continueLabel: 'Continue'/);
  assert.match(calc, /continueLabel: 'Continuar'/);
  assert.doesNotMatch(calc, /next: 'Next'|next: 'Siguiente'|seeResult/);
  const q = JSON.parse(readFileSync(new URL('../pilot/questions.json', import.meta.url), 'utf8'));
  assert.equal(q.en.ui.next, 'Continue');
  assert.equal(q.es.ui.next, 'Continuar');
});

console.log(n + ' pass');
