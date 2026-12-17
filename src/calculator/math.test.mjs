/**
 * Unit tests for calculator math. Run: node src/calculator/math.test.mjs
 * (from ~/workspace/lobsang-react-app). Node >= 23.6 strips types from
 * math.ts on import; math.ts uses erasable syntax only.
 */
import assert from 'node:assert/strict';
import {
  DAYS_PER_MONTH,
  PRICE,
  PRESETS,
  TRACKS,
  OUT_OF_TEN_IDS,
  adsInsight,
  calculate,
  clampAdsMissed,
  clampInputs,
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
   recovery 50%. A month counts as 30 days, so 65/mo = 65/30 per day.
   Leak 65 * 0.30 * 110 = 2145. Recovered 2145 * 0.50 = 1072.5 -> $1,073.
   Break-even ceil(495/110) = 5 jobs; calls ceil(495/(110*.3*.5)) = 30. */
check('Ronald exact: 65/mo, $110, leak 2145, recovered 1073, break-even 5', () => {
  const inputs = { ...PRESETS.home.vals, calls: 5, missed: 65/30, value: 110, close: 3, recover: 5 };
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

check('call defaults are whole numbers (no 0.86 missed)', () => {
  for (const pr of Object.values(PRESETS)) {
    assert.ok(Number.isInteger(pr.vals.missed), `missed ${pr.vals.missed}`);
    assert.ok(Number.isInteger(pr.vals.ahCalls), `ahCalls ${pr.vals.ahCalls}`);
    assert.ok(Number.isInteger(pr.vals.calls), `calls ${pr.vals.calls}`);
  }
});

check('home preset per-track recovered matches live formulas', () => {
  const r = calculate(PRESETS.home.vals, TRACKS);
  assert.ok(near(r.detail.missed.recovered, 6750)); // 1/day whole,30%,$1500,50%
  assert.ok(near(r.detail.reviews.recovered, 1350)); // 3 calls,30%,$1500
  assert.ok(near(r.detail.voice.recovered, 6750)); // 1/day whole,30%,$1500,50%
  assert.ok(near(r.detail.quotes.recovered, 1800)); // 20 quotes,+3pts,$3000
  assert.ok(near(r.detail.speed.recovered, 1500)); // 20 leads,+5pts,4h,$1500
  assert.ok(near(r.detail.crm.recovered, 1575)); // (9000+11*900)/12
  assert.ok(near(r.gaining, 6750 + 1350 + 6750 + 1800 + 1500 + 1575));
  assert.ok(near(r.netYear, r.gaining * 12 - PRICE * 11));
});

check('losing uses leak for missed/voice, recovered for the rest', () => {
  const r = calculate(PRESETS.home.vals, ['missed'], ['missed', 'voice', 'quotes']);
  assert.ok(near(r.losing, 13500 + 13500 + 1800));
  assert.ok(near(r.gaining, 6750));
});

check('reviews: target not above current counts zero', () => {
  const inputs = { ...PRESETS.home.vals, revNow: 2, revTarget: 2 };
  assert.equal(calculate(inputs, ['reviews']).detail.reviews.recovered, 0);
});

check('quotes/speed lift capped at 30 points and at 100-close', () => {
  const q = { ...PRESETS.home.vals, qCount: 10, qClose: 9, qLift: 3, qValue: 1000 };
  assert.ok(near(calculate(q, ['quotes']).detail.quotes.extraJobs, 1)); // 10 * 10pts
  const s = { ...PRESETS.home.vals, webLeads: 10, webClose: 0, webLift: 3, webHours: 4, webValue: 1000 };
  assert.ok(near(calculate(s, ['speed']).detail.speed.extraJobs, 3)); // 10 * 30pts
});

check('speed lift scaled by reply time, zero at 0 hours, full at 4+', () => {
  const base = { ...PRESETS.home.vals, webLeads: 20, webClose: 2, webLift: 0.5, webValue: 1500 };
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
  const inputs = { ...PRESETS.home.vals, missed: 0.2, value: 110, close: 3, recover: 5 };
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


check('month is 30 days and missed/day clamps to calls/day', () => {
  assert.equal(DAYS_PER_MONTH, 30);
  const base = { ...PRESETS.home.vals, calls: 2, missed: 5, value: 100, close: 10, recover: 10 };
  const r = calculate(base, ['missed']);
  assert.equal(r.detail.missed.extra.missedPerDay, 2);
  assert.equal(r.detail.missed.extra.callsPerMonth, 60); // 2/day x 30 days
  assert.equal(r.detail.missed.extra.totalCallsPerMonth, 60);
  assert.equal(r.detail.missed.leak, 6000);
  const zero = calculate({ ...base, calls: 0 }, ['missed']);
  assert.equal(zero.detail.missed.leak, 0);
  // Every preset: calls/day covers missed/day.
  for (const preset of Object.values(PRESETS)) {
    assert.ok(preset.vals.calls >= preset.vals.missed);
  }
});

check('clampInputs: missed and after-hours subsets of calls/day', () => {
  const c = clampInputs({ ...PRESETS.home.vals, calls: 3, missed: 9, ahCalls: 7 });
  assert.equal(c.missed, 3);
  assert.equal(c.ahCalls, 3);
  // Lowering the whole clamps the parts; raising it leaves them.
  assert.equal(clampInputs({ ...c, calls: 1 }).missed, 1);
  assert.equal(clampInputs({ ...c, calls: 10 }).missed, 3);
  assert.equal(clampInputs({ ...c, calls: 0 }).ahCalls, 0);
  // Math agrees even if unclamped inputs reach calculate().
  const r = calculate({ ...PRESETS.home.vals, calls: 2, ahCalls: 9 }, ['voice']);
  assert.equal(r.detail.voice.extra.ahPerDay, 2);
  assert.equal(r.detail.voice.extra.callsPerMonth, 60);
  // Every preset already satisfies the subsets.
  for (const preset of Object.values(PRESETS)) {
    assert.deepEqual(clampInputs(preset.vals), preset.vals);
  }
});

check('clampInputs: out-of-10 capped at 10, lift at 10-close', () => {
  const over = { ...PRESETS.home.vals };
  for (const id of OUT_OF_TEN_IDS) over[id] = 99;
  const c = clampInputs(over);
  for (const id of OUT_OF_TEN_IDS) assert.ok(c[id] <= 10, `${id}=${c[id]}`);
  assert.equal(c.close, 10);
  assert.equal(c.qLift, 0); // qClose capped at 10 leaves no lift room
  assert.equal(c.webLift, 0);
  const lift = clampInputs({ ...PRESETS.home.vals, qClose: 8, qLift: 5, webClose: 6.5, webLift: 9 });
  assert.equal(lift.qLift, 2);
  assert.equal(lift.webLift, 3.5);
  // Negative / non-finite become 0.
  const bad = clampInputs({ ...PRESETS.home.vals, calls: -1, missed: NaN });
  assert.equal(bad.calls, 0);
  assert.equal(bad.missed, 0);
});

check('clampAdsMissed: missed leads subset of leads', () => {
  assert.equal(clampAdsMissed(40, 50), 40);
  assert.equal(clampAdsMissed(40, 10), 10);
  assert.equal(clampAdsMissed(0, 10), 0);
  assert.equal(clampAdsMissed(NaN, 10), 0);
});

console.log(`\n${passed} tests passed`);
