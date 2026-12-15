/**
 * Unit tests for calculator math. Run: node src/calculator/math.test.mjs
 * (from ~/workspace/lobsang-react-app). Node >= 23.6 strips types from
 * math.ts on import; math.ts uses erasable syntax only.
 */
import assert from 'node:assert/strict';
import {
  PRICE,
  PRESETS,
  TRACKS,
  adsInsight,
  calculate,
  effectiveTracks,
  includedTracks,
  money,
  pareto,
  segmentFor,
} from './math.ts';

let passed = 0;
function check(name, fn) {
  fn();
  passed++;
  console.log('ok -', name);
}
const near = (a, b, eps = 1e-9) => Math.abs(a - b) < eps;

/* Ronald Hill exact case (plan Phase 1 gate):
   65 missed calls/month, $110 job, home-preset defaults close 30%,
   recovery 50%. 65/mo = 15/week at 52/12 weeks per month.
   Leak 65 * 0.30 * 110 = 2145. Recovered 2145 * 0.50 = 1072.5 -> $1,073.
   Break-even ceil(495/110) = 5 jobs; calls ceil(495/(110*.3*.5)) = 30. */
check('Ronald exact: 65/mo, $110, leak 2145, recovered 1073, break-even 5', () => {
  const inputs = { ...PRESETS.home.vals, missed: 15, value: 110, close: 30, recover: 50 };
  const r = calculate(inputs, ['missed']);
  assert.equal(r.detail.missed.extra.callsPerMonth, 65);
  assert.equal(r.detail.missed.gross, 7150);
  assert.equal(r.detail.missed.leak, 2145);
  assert.equal(r.detail.missed.recovered, 1072.5);
  assert.equal(money(r.detail.missed.recovered), '$1,073');
  assert.equal(r.gaining, 1072.5);
  assert.equal(r.losing, 2145);
  assert.equal(r.net, 1072.5 - PRICE);
  assert.equal(r.breakEven.jobs, 5);
  assert.equal(r.breakEven.calls, 30);
  assert.equal(r.breakEven.caution, false);
});

check('home preset per-track recovered matches live formulas', () => {
  const r = calculate(PRESETS.home.vals, TRACKS);
  assert.ok(near(r.detail.missed.recovered, 4875)); // 5/wk,30%,$1500,50%
  assert.ok(near(r.detail.reviews.recovered, 1350)); // 3 calls,30%,$1500
  assert.ok(near(r.detail.voice.recovered, 1950)); // 2/wk,30%,$1500,50%
  assert.ok(near(r.detail.quotes.recovered, 1800)); // 20 quotes,+3pts,$3000
  assert.ok(near(r.detail.speed.recovered, 1500)); // 20 leads,+5pts,4h,$1500
  assert.ok(near(r.detail.crm.recovered, 1575)); // (9000+11*900)/12
  assert.ok(near(r.gaining, 4875 + 1350 + 1950 + 1800 + 1500 + 1575));
  assert.ok(near(r.netYear, r.gaining * 12 - PRICE * 11));
});

check('losing uses leak for missed/voice, recovered for the rest', () => {
  const r = calculate(PRESETS.home.vals, ['missed'], ['missed', 'voice', 'quotes']);
  assert.ok(near(r.losing, 9750 + 3900 + 1800));
  assert.ok(near(r.gaining, 4875));
});

check('reviews: target not above current counts zero', () => {
  const inputs = { ...PRESETS.home.vals, revNow: 20, revTarget: 20 };
  assert.equal(calculate(inputs, ['reviews']).detail.reviews.recovered, 0);
});

check('quotes/speed lift capped at 30 points and at 100-close', () => {
  const q = { ...PRESETS.home.vals, qCount: 10, qClose: 90, qLift: 30, qValue: 1000 };
  assert.ok(near(calculate(q, ['quotes']).detail.quotes.extraJobs, 1)); // 10 * 10pts
  const s = { ...PRESETS.home.vals, webLeads: 10, webClose: 0, webLift: 99, webHours: 4, webValue: 1000 };
  assert.ok(near(calculate(s, ['speed']).detail.speed.extraJobs, 3)); // 10 * 30pts
});

check('speed lift scaled by reply time, zero at 0 hours, full at 4+', () => {
  const base = { ...PRESETS.home.vals, webLeads: 20, webClose: 20, webLift: 5, webValue: 1500 };
  assert.equal(calculate({ ...base, webHours: 0 }, ['speed']).detail.speed.recovered, 0);
  assert.ok(near(calculate({ ...base, webHours: 2 }, ['speed']).detail.speed.recovered, 750));
  assert.ok(near(calculate({ ...base, webHours: 9 }, ['speed']).detail.speed.recovered, 1500));
});

check('crm one-time spread over 12 months, no double count', () => {
  const r = calculate(PRESETS.home.vals, ['crm']);
  assert.ok(near(r.detail.crm.extra.bookings, 6));
  assert.ok(near(r.detail.crm.extra.oneTime, 9000));
  assert.ok(near(r.detail.crm.extra.monthlyRepeat, 900));
  assert.ok(near(r.detail.crm.recovered, (9000 + 11 * 900) / 12));
});

check('break-even caution when recovered jobs do not cover $495', () => {
  const inputs = { ...PRESETS.home.vals, missed: 1, value: 110, close: 30, recover: 50 };
  const r = calculate(inputs, ['missed']);
  assert.equal(r.breakEven.jobs, 5);
  assert.equal(r.breakEven.caution, true);
  const zero = calculate({ ...inputs, close: 0 }, ['missed']);
  assert.equal(zero.breakEven.calls, 0);
});

check('segment scoring matches live segment()', () => {
  assert.equal(segmentFor('', ''), 'unknown');
  assert.equal(segmentFor('', 'skip'), 'unknown');
  assert.equal(segmentFor('solo', 'under10k'), 'small');
  assert.equal(segmentFor('2-3', ''), 'small');
  assert.equal(segmentFor('4-9', 'under10k'), 'growing');
  assert.equal(segmentFor('solo', 'over50k'), 'large');
  assert.equal(segmentFor('10+', ''), 'large');
});

check('effective/included: covered, no-list, no-leads, everything overlap', () => {
  const branch = { crmHasList: '', speedHasLeads: '', adsCapture: '' };
  assert.deepEqual(
    effectiveTracks(['missed', 'crm'], { missed: 'covered' }, branch),
    ['crm'],
  );
  assert.deepEqual(
    effectiveTracks(['crm', 'speed'], {}, { ...branch, crmHasList: 'no', speedHasLeads: 'no' }),
    [],
  );
  // Everything: voice+speed out of total unless quiz weak.
  assert.deepEqual(includedTracks(TRACKS, {}, branch), ['missed', 'reviews', 'quotes', 'crm']);
  assert.deepEqual(
    includedTracks(TRACKS, { voice: 'weak', speed: 'weak' }, branch),
    TRACKS,
  );
  // Ads captured well turns speed off unless weak.
  assert.deepEqual(
    includedTracks(['speed'], {}, { ...branch, adsCapture: 'well' }),
    [],
  );
  assert.deepEqual(
    includedTracks(['speed'], { speed: 'weak' }, { ...branch, adsCapture: 'well' }),
    ['speed'],
  );
});

check('pareto ranking, cumulative, top-80 count', () => {
  const r = calculate(PRESETS.home.vals, TRACKS);
  const p = pareto(r.detail, TRACKS);
  assert.equal(p.rows[0].track, 'missed');
  assert.ok(near(p.rows[p.rows.length - 1].cumulative, 100));
  assert.ok(p.topCount80 >= 1 && p.topCount80 <= TRACKS.length);
  assert.ok(near(p.total, r.gaining));
});

check('ads insight caps missed at leads', () => {
  assert.equal(adsInsight(0, 0, 0), null);
  const a = adsInsight(1000, 40, 50);
  assert.equal(a.missedCapped, 40);
  assert.equal(a.costPerLead, 25);
  assert.equal(a.waste, 1000);
});

check('money formatting matches live (round half up, negative sign)', () => {
  assert.equal(money(1072.5), '$1,073');
  assert.equal(money(-495), '-$495');
  assert.equal(money(0), '$0');
  assert.equal(money(NaN), '$0');
});

console.log(`\n${passed} tests passed`);
