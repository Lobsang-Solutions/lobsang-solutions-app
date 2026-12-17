/**
 * Revenue Leak Calculator math, ported 1:1 from the live static page
 * (missed-call-calculator.html, calc() lines 401-453, presets 464-473,
 * adaptive segment defaults/ranges in the v2 branching script).
 *
 * Pure functions only: no DOM, no React. Erasable TypeScript syntax only,
 * so `node src/calculator/math.test.mjs` can import this file directly
 * (Node >= 23.6 type stripping).
 */

export const PRICE = 495;
/** A month counts as 30 days everywhere (missed/after-hours per-day inputs). */
export const DAYS_PER_MONTH = 30;
/** @deprecated Kept only so old imports do not break; do not use for monthly math. */
export const WEEKS_PER_MONTH = 52 / 12;

export type Track = 'missed' | 'voice' | 'reviews' | 'quotes' | 'crm' | 'speed';
export const TRACKS: Track[] = ['missed', 'voice', 'reviews', 'quotes', 'crm', 'speed'];

/** URL slugs accepted in ?quiz= (live SLUGS map, line 620). */
export const TRACK_SLUGS: Record<string, Track> = {
  'missed-calls': 'missed',
  missed: 'missed',
  'after-hours': 'voice',
  voice: 'voice',
  reviews: 'reviews',
  'quote-follow-up': 'quotes',
  quotes: 'quotes',
  'database-reactivation': 'crm',
  crm: 'crm',
  'speed-to-lead': 'speed',
  speed: 'speed',
  ads: 'speed',
};

export const TRACK_TO_SLUG: Record<Track, string> = {
  missed: 'missed-calls',
  voice: 'after-hours',
  reviews: 'reviews',
  quotes: 'quote-follow-up',
  crm: 'database-reactivation',
  speed: 'speed-to-lead',
};

/** Every numeric input id from the live page (line 407), same names. */
export type InputId =
  | 'calls' | 'missed' | 'value' | 'close' | 'recover'
  | 'revJobs' | 'revNow' | 'revTarget' | 'revValue' | 'revCalls' | 'revClose'
  | 'ahCalls' | 'ahValue' | 'ahClose' | 'ahRecover'
  | 'qCount' | 'qValue' | 'qClose' | 'qLift'
  | 'webLeads' | 'webHours' | 'webValue' | 'webClose' | 'webLift'
  | 'crmOld' | 'crmReach' | 'crmReply' | 'crmBook' | 'crmValue' | 'crmRepeat';

export const INPUT_IDS: InputId[] = [
  'calls', 'missed', 'value', 'close', 'recover',
  'revJobs', 'revNow', 'revTarget', 'revValue', 'revCalls', 'revClose',
  'ahCalls', 'ahValue', 'ahClose', 'ahRecover',
  'qCount', 'qValue', 'qClose', 'qLift',
  'webLeads', 'webHours', 'webValue', 'webClose', 'webLift',
  'crmOld', 'crmReach', 'crmReply', 'crmBook', 'crmValue', 'crmRepeat',
];

export type Inputs = Record<InputId, number>;

export type Niche = 'home' | 'dental' | 'medspa' | 'salon' | 'restaurant';

export const NICHE_SLUGS: Record<string, Niche> = {
  roofing: 'home', hvac: 'home', plumbing: 'home', home: 'home',
  dental: 'dental', clinic: 'dental',
  salon: 'salon',
  medspa: 'medspa', 'med-spa': 'medspa',
  restaurant: 'restaurant',
};

/**
 * Public results stay behind the email gate: only the hidden /calc
 * demo or a submitted gate may show gross/leak/recovered numbers.
 */
export function resultsVisible(demo: boolean, unlocked: boolean): boolean {
  return demo || unlocked;
}

export interface Preset {
  label: string;
  labelEs: string;
  vals: Inputs;
  /** Live default "include in total" ticks per niche (lines 466-472). */
  inc: Record<Track, boolean>;
}

/** Live PRESETS, verbatim (lines 464-473). */
export const PRESETS: Record<Niche, Preset> = {
  home: {
    label: 'Roofing, HVAC and plumbing',
    labelEs: 'Techos, aire acondicionado y plomería',
    vals: { calls: 5, missed: 0.71, value: 1500, close: 3, recover: 5, revJobs: 40, revNow: 0.5, revTarget: 2, revValue: 1500, revCalls: 3, revClose: 3, ahCalls: 0.29, ahValue: 1500, ahClose: 3, ahRecover: 5, qCount: 20, qValue: 3000, qClose: 2.5, qLift: 0.3, webLeads: 20, webHours: 4, webValue: 1500, webClose: 2, webLift: 0.5, crmOld: 500, crmReach: 6, crmReply: 1, crmBook: 2, crmValue: 1500, crmRepeat: 1 },
    inc: { missed: true, reviews: true, voice: false, quotes: true, speed: false, crm: false },
  },
  dental: {
    label: 'Dental and clinics',
    labelEs: 'Dental y clínicas',
    vals: { calls: 8, missed: 0.86, value: 800, close: 5, recover: 5, revJobs: 200, revNow: 0.5, revTarget: 2, revValue: 800, revCalls: 6, revClose: 5, ahCalls: 0.43, ahValue: 800, ahClose: 5, ahRecover: 5, qCount: 30, qValue: 2000, qClose: 4, qLift: 0.5, webLeads: 40, webHours: 4, webValue: 800, webClose: 3, webLift: 0.5, crmOld: 2000, crmReach: 6, crmReply: 0.8, crmBook: 2.5, crmValue: 400, crmRepeat: 2 },
    inc: { missed: true, reviews: true, voice: false, quotes: true, speed: false, crm: true },
  },
  /* Med spa and salon are separate options: med spa defaults are
     higher-value treatments, salon lower-value services. All preset
     numbers are editable examples, not industry statistics. */
  medspa: {
    label: 'Med spa',
    labelEs: 'Med spa (spa médico)',
    vals: { calls: 8, missed: 0.86, value: 600, close: 5, recover: 6, revJobs: 150, revNow: 0.5, revTarget: 2.5, revValue: 600, revCalls: 8, revClose: 5, ahCalls: 0.43, ahValue: 600, ahClose: 5, ahRecover: 6, qCount: 15, qValue: 1200, qClose: 3, qLift: 0.5, webLeads: 50, webHours: 3, webValue: 600, webClose: 4, webLift: 0.8, crmOld: 800, crmReach: 7, crmReply: 1.2, crmBook: 3, crmValue: 500, crmRepeat: 2.5 },
    inc: { missed: true, reviews: true, voice: true, quotes: false, speed: false, crm: true },
  },
  salon: {
    label: 'Salon',
    labelEs: 'Salón',
    vals: { calls: 10, missed: 0.86, value: 250, close: 6, recover: 6, revJobs: 200, revNow: 0.5, revTarget: 2.5, revValue: 250, revCalls: 10, revClose: 6, ahCalls: 0.43, ahValue: 250, ahClose: 6, ahRecover: 6, qCount: 15, qValue: 600, qClose: 3, qLift: 0.5, webLeads: 50, webHours: 3, webValue: 250, webClose: 4, webLift: 0.8, crmOld: 800, crmReach: 7, crmReply: 1.2, crmBook: 3, crmValue: 250, crmRepeat: 3 },
    inc: { missed: true, reviews: true, voice: true, quotes: false, speed: false, crm: true },
  },
  restaurant: {
    label: 'Restaurant',
    labelEs: 'Restaurante',
    vals: { calls: 12, missed: 0.57, value: 400, close: 5, recover: 5, revJobs: 600, revNow: 0.2, revTarget: 1, revValue: 120, revCalls: 20, revClose: 5, ahCalls: 0.71, ahValue: 400, ahClose: 5, ahRecover: 5, qCount: 10, qValue: 1500, qClose: 3, qLift: 0.5, webLeads: 30, webHours: 4, webValue: 400, webClose: 3, webLift: 0.5, crmOld: 1000, crmReach: 6, crmReply: 1, crmBook: 3, crmValue: 80, crmRepeat: 3 },
    inc: { missed: true, reviews: true, voice: true, quotes: true, speed: false, crm: true },
  },
};

/* ---- size segment (live v2 branching script) ---- */

export type Segment = 'small' | 'growing' | 'large' | 'unknown';

/** Live segment(): crew/revenue score, max wins. */
export function segmentFor(crew: string, revenue: string): Segment {
  let score = 0;
  let known = false;
  if (crew) {
    known = true;
    score = Math.max(score, crew === '10+' ? 3 : crew === '4-9' ? 2 : 1);
  }
  if (revenue && revenue !== 'skip') {
    known = true;
    score = Math.max(score, revenue === 'over50k' ? 3 : revenue === '10-50k' ? 2 : 1);
  }
  if (!known) return 'unknown';
  return score >= 3 ? 'large' : score === 2 ? 'growing' : 'small';
}

/** Live DEFAULTS per segment (only fields the segment overrides). */
export const SEGMENT_DEFAULTS: Record<Exclude<Segment, 'unknown'>, Partial<Inputs>> = {
  small: { calls: 3, missed: 0.71, value: 250, revJobs: 40, revValue: 250, revCalls: 3, ahCalls: 0.29, ahValue: 250, qCount: 10, qValue: 400, webLeads: 10, webValue: 250, crmOld: 300, crmValue: 250 },
  growing: { calls: 6, missed: 1.14, value: 1500, revJobs: 100, revValue: 1500, revCalls: 5, ahCalls: 0.57, ahValue: 1500, qCount: 25, qValue: 3000, webLeads: 40, webValue: 1500, crmOld: 1000, crmValue: 1500 },
  large: { calls: 15, missed: 3.57, value: 6000, revJobs: 400, revValue: 6000, revCalls: 15, ahCalls: 2.14, ahValue: 6000, qCount: 80, qValue: 12000, webLeads: 150, webValue: 6000, crmOld: 5000, crmValue: 6000 },
};

/** Live RANGES per segment (slider maximums). */
export const SEGMENT_RANGES: Record<Exclude<Segment, 'unknown'>, Partial<Record<InputId, number>>> = {
  small: { calls: 15, missed: 4.29, value: 1000, revJobs: 150, revValue: 1000, revCalls: 20, ahCalls: 4.29, ahValue: 1000, qCount: 50, qValue: 5000, webLeads: 100, webValue: 1000, crmOld: 2000, crmValue: 1000 },
  growing: { calls: 30, missed: 8.57, value: 10000, revJobs: 400, revValue: 10000, revCalls: 30, ahCalls: 8.57, ahValue: 10000, qCount: 150, qValue: 20000, webLeads: 300, webValue: 10000, crmOld: 10000, crmValue: 10000 },
  large: { calls: 60, missed: 21.43, value: 25000, revJobs: 1500, revValue: 25000, revCalls: 60, ahCalls: 21.43, ahValue: 25000, qCount: 400, qValue: 50000, webLeads: 1000, webValue: 25000, crmOld: 50000, crmValue: 25000 },
};

/* ---- subset clamps (Dec 16): a part can never exceed its whole ---- */

/** Every "out of 10" rate field; number inputs clamp at 10 too. */
export const OUT_OF_TEN_IDS: InputId[] = [
  'close', 'recover', 'revNow', 'revTarget', 'revClose',
  'ahClose', 'ahRecover', 'qClose', 'qLift', 'webClose', 'webLift',
  'crmReach', 'crmReply', 'crmBook', 'crmRepeat',
];

/**
 * Clamp subset inputs to their whole, in place on a copy:
 * missed/day and after-hours/day <= calls/day, out-of-10 <= 10,
 * extra-won lift <= 10 - close rate. Applied on every edit, preset,
 * segment default and saved-state restore, so sliders, number inputs
 * and math always agree. Non-finite/negative values become 0.
 */
export function clampInputs(inputs: Inputs): Inputs {
  const next = { ...inputs };
  for (const id of INPUT_IDS) {
    const value = next[id];
    next[id] = Number.isFinite(value) && value > 0 ? value : 0;
  }
  next.missed = Math.min(next.missed, next.calls);
  next.ahCalls = Math.min(next.ahCalls, next.calls);
  for (const id of OUT_OF_TEN_IDS) next[id] = Math.min(next[id], 10);
  next.qLift = Math.min(next.qLift, Math.max(0, 10 - next.qClose));
  next.webLift = Math.min(next.webLift, Math.max(0, 10 - next.webClose));
  return next;
}

/** Ads missed leads can never exceed ads leads (UI clamp, Dec 16). */
export function clampAdsMissed(leads: number, missed: number): number {
  const cleanLeads = Number.isFinite(leads) && leads > 0 ? leads : 0;
  const cleanMissed = Number.isFinite(missed) && missed > 0 ? missed : 0;
  return Math.min(cleanMissed, cleanLeads);
}

/* ---- core math (live calc(), lines 408-453) ---- */

/** Live v(): positive finite, capped at 10,000,000, else 0. */
function v(n: number): number {
  return Number.isFinite(n) && n > 0 ? Math.min(n, 10000000) : 0;
}

/** Live pct(): percent input to fraction, capped at 100%. */
function pct(n: number): number {
  return Math.min(Math.max(v(n), 0), 10) / 10; // out-of-10 input
}

export interface TrackDetail {
  /** Gross job value at risk (missed/voice only; else = recovered). */
  gross: number;
  /** Revenue leaking after close rate (missed/voice; else = recovered). */
  leak: number;
  /** What the assistant could win back per month. This is the total unit. */
  recovered: number;
  /** Extra/recovered jobs per month where the live page computes them. */
  extraJobs: number;
  /** Track-specific extras for display (counts, one-time, repeat...). */
  extra: Record<string, number>;
}

export interface CalcResult {
  detail: Record<Track, TrackDetail>;
  /** Sum of recovered over included tracks only. */
  gaining: number;
  gainingYear: number;
  /**
   * "What you are losing": live losingTotal() sums leak for missed/voice
   * and recovered for the other tracks, over effective tracks.
   */
  losing: number;
  net: number;
  /** First year net, pilot month free: gaining*12 - PRICE*11. */
  netYear: number;
  breakEven: {
    /** Jobs/month at the missed-call job value needed to cover $495. */
    jobs: number;
    /** Missed calls/month needed at entered close/recovery, 0 if either is 0. */
    calls: number;
    /** Recovered jobs/month at entered assumptions. */
    recoveredJobs: number;
    /** True when recovered jobs alone do not cover break-even jobs. */
    caution: boolean;
  };
}

/**
 * @param inputs   all numeric inputs (percent fields are 0-100 numbers)
 * @param included tracks counted in the gaining total
 * @param effective tracks the user actually walked through (for losing);
 *                  defaults to included
 */
export function calculate(
  inputs: Inputs,
  included: Track[],
  effective: Track[] = included,
): CalcResult {
  const i = inputs;

  // Missed calls: missed/day can never exceed calls/day. A month is
  // 30 days. Old saved answers without calls fall back to missed only
  // when calls is missing (undefined), never when the user entered 0.
  const callsPerDay = i.calls === undefined ? v(i.missed) : v(i.calls);
  const missedPerDay = Math.min(v(i.missed), callsPerDay);
  const mM = missedPerDay * DAYS_PER_MONTH; // missed per day -> per month
  const mJobs = mM * pct(i.close);
  const mLeak = mJobs * v(i.value);
  const mGain = mLeak * pct(i.recover);

  // Reviews (line 414): extra revenue only if target beats current rate.
  const rNow = v(i.revJobs) * pct(i.revNow);
  const rTgt = v(i.revJobs) * pct(i.revTarget);
  const rJobs = rTgt > rNow ? v(i.revCalls) * pct(i.revClose) : 0;
  const rGain = rJobs * v(i.revValue);

  // After-hours voice (line 419): after-hours/day is a subset of
  // calls/day, clamped like missed/day above.
  const ahPerDay = Math.min(v(i.ahCalls), callsPerDay);
  const aM = ahPerDay * DAYS_PER_MONTH;
  const aJobs = aM * pct(i.ahClose);
  const aLeak = aJobs * v(i.ahValue);
  const aGain = aLeak * pct(i.ahRecover);

  // Quote follow-up (line 424): lift capped at 30 points and at 100-close.
  const qWon = v(i.qCount) * pct(i.qClose);
  const qExtra = v(i.qCount) * Math.min(v(i.qLift), Math.max(0, 10 - v(i.qClose))) / 10;
  const qGain = qExtra * v(i.qValue);

  // Speed to lead (line 428): lift scaled by reply time, full at 4+ hours.
  const wWon = v(i.webLeads) * pct(i.webClose);
  const wFactor = v(i.webHours) <= 0 ? 0 : Math.min(1, v(i.webHours) / 4);
  const wExtra =
    v(i.webLeads) * Math.min(v(i.webLift), Math.max(0, 10 - v(i.webClose))) / 10 * wFactor;
  const wGain = wExtra * v(i.webValue);

  // Database reactivation (line 432): one-time spread over 12 months,
  // repeat revenue monthly for the other 11, averaged. No double count.
  const cBook = v(i.crmOld) * pct(i.crmReach) * pct(i.crmReply) * pct(i.crmBook);
  const cOne = cBook * v(i.crmValue);
  const cMon = cOne * pct(i.crmRepeat);
  const cGain = (cOne + 11 * cMon) / 12;

  const detail: Record<Track, TrackDetail> = {
    missed: {
      gross: mM * v(i.value), leak: mLeak, recovered: mGain,
      extraJobs: mJobs * pct(i.recover),
      extra: { callsPerMonth: mM, callsPerYear: missedPerDay * 365, jobsLost: mJobs, totalCallsPerMonth: callsPerDay * DAYS_PER_MONTH, missedPerDay, callsPerDay },
    },
    voice: {
      gross: aM * v(i.ahValue), leak: aLeak, recovered: aGain,
      extraJobs: aJobs * pct(i.ahRecover),
      extra: { callsPerMonth: aM, jobsLost: aJobs, ahPerDay },
    },
    reviews: {
      gross: rGain, leak: rGain, recovered: rGain, extraJobs: rJobs,
      extra: { reviewsNow: rNow, reviewsTarget: rTgt },
    },
    quotes: {
      gross: qGain, leak: qGain, recovered: qGain, extraJobs: qExtra,
      extra: { wonNow: qWon },
    },
    speed: {
      gross: wGain, leak: wGain, recovered: wGain, extraJobs: wExtra,
      extra: { wonNow: wWon, factor: wFactor },
    },
    crm: {
      gross: cGain, leak: cGain, recovered: cGain, extraJobs: cBook,
      extra: { bookings: cBook, oneTime: cOne, monthlyRepeat: cMon },
    },
  };

  const gaining = included.reduce((sum, k) => sum + detail[k].recovered, 0);
  const losing = effective.reduce((sum, k) => sum + detail[k].leak, 0);

  // Break-even (lines 446-449)
  const beJobs = v(i.value) > 0 ? Math.ceil(PRICE / v(i.value)) : 0;
  const beCalls =
    v(i.value) > 0 && pct(i.close) > 0 && pct(i.recover) > 0
      ? Math.ceil(PRICE / (v(i.value) * pct(i.close) * pct(i.recover)))
      : 0;
  const recoveredJobs = mJobs * pct(i.recover);

  return {
    detail,
    gaining,
    gainingYear: gaining * 12,
    losing,
    net: gaining - PRICE,
    netYear: gaining * 12 - PRICE * 11,
    breakEven: { jobs: beJobs, calls: beCalls, recoveredJobs, caution: recoveredJobs < beJobs },
  };
}

/* ---- funnel inclusion rules (live rebuildSteps/applyQuiz/branch) ---- */

export type QuizAnswer = '' | 'no' | 'weak' | 'covered';

export interface BranchState {
  /** crm gate: 'no' = no old list, track excluded. */
  crmHasList: '' | 'yes' | 'no' | 'unsure';
  /** speed gate: 'no' = no online leads, track excluded. */
  speedHasLeads: '' | 'yes' | 'no';
  /** ads capture answer; 'well' excludes speed unless quiz says weak. */
  adsCapture: '' | 'well' | 'some' | 'many' | 'none';
}

/**
 * Tracks the user walks through: selected minus covered minus
 * branch-excluded (live rebuildSteps line 624).
 */
export function effectiveTracks(
  selected: Track[],
  quiz: Partial<Record<Track, QuizAnswer>>,
  branch: BranchState,
): Track[] {
  return TRACKS.filter(
    (k) =>
      selected.includes(k) &&
      quiz[k] !== 'covered' &&
      !(k === 'crm' && branch.crmHasList === 'no') &&
      !(k === 'speed' && branch.speedHasLeads === 'no'),
  );
}

/**
 * Tracks counted in the total. Live rules:
 * - effective tracks count, except
 * - "everything" (all 6 selected) leaves voice and speed out of the total
 *   to avoid double counting, unless the quiz marked them weak (line 627);
 * - ads capture "well" turns speed off unless quiz weak (line 757).
 */
export function includedTracks(
  selected: Track[],
  quiz: Partial<Record<Track, QuizAnswer>>,
  branch: BranchState,
): Track[] {
  const everything = selected.length === TRACKS.length;
  return effectiveTracks(selected, quiz, branch).filter((k) => {
    if (everything && (k === 'voice' || k === 'speed') && quiz[k] !== 'weak') return false;
    if (k === 'speed' && branch.adsCapture === 'well' && quiz.speed !== 'weak') return false;
    return true;
  });
}

/* ---- Pareto ranking (live ranked(), lines 694-701) ---- */

export interface ParetoRow {
  track: Track;
  amount: number;
  pct: number;
  cumulative: number;
}

export function pareto(
  detail: Record<Track, TrackDetail>,
  included: Track[],
): { rows: ParetoRow[]; total: number; topCount80: number } {
  const rows = included
    .filter((k) => detail[k].recovered > 0)
    .map((k) => ({ track: k, amount: detail[k].recovered, pct: 0, cumulative: 0 }))
    .sort((a, b) => b.amount - a.amount);
  const total = rows.reduce((sum, r) => sum + r.amount, 0);
  let cum = 0;
  for (const r of rows) {
    r.pct = total ? (r.amount / total) * 100 : 0;
    cum += r.pct;
    r.cumulative = cum;
  }
  let topCount80 = 0;
  for (const r of rows) {
    topCount80++;
    if (r.cumulative >= 80) break;
  }
  return { rows, total, topCount80 };
}

/* ---- ads insight (live adsNums/adsLine, lines 702-707) ---- */

export function adsInsight(spend: number, leads: number, missed: number): {
  costPerLead: number;
  waste: number;
  missedCapped: number;
} | null {
  const s = Math.max(0, spend || 0);
  const l = Math.max(0, leads || 0);
  const m = l > 0 ? Math.min(Math.max(0, missed || 0), l) : 0;
  if (!s && !l && !m) return null;
  const costPerLead = l ? s / l : 0;
  return { costPerLead, waste: costPerLead * m, missedCapped: m };
}

/* ---- formatting (live money/cnt, lines 403-404) ---- */

export function money(n: number): string {
  if (!Number.isFinite(n)) n = 0;
  const r = Math.round(Math.abs(n));
  return (n < 0 && r > 0 ? '-' : '') + '$' + r.toLocaleString('en-US');
}

export function count(n: number): string {
  if (!Number.isFinite(n)) n = 0;
  return (Math.round(n * 10) / 10).toLocaleString('en-US', { maximumFractionDigits: 1 });
}
