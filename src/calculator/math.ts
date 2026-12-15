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
  | 'missed' | 'value' | 'close' | 'recover'
  | 'revJobs' | 'revNow' | 'revTarget' | 'revValue' | 'revCalls' | 'revClose'
  | 'ahCalls' | 'ahValue' | 'ahClose' | 'ahRecover'
  | 'qCount' | 'qValue' | 'qClose' | 'qLift'
  | 'webLeads' | 'webHours' | 'webValue' | 'webClose' | 'webLift'
  | 'crmOld' | 'crmReach' | 'crmReply' | 'crmBook' | 'crmValue' | 'crmRepeat';

export const INPUT_IDS: InputId[] = [
  'missed', 'value', 'close', 'recover',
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
    vals: { missed: 5, value: 1500, close: 30, recover: 50, revJobs: 40, revNow: 5, revTarget: 20, revValue: 1500, revCalls: 3, revClose: 30, ahCalls: 2, ahValue: 1500, ahClose: 30, ahRecover: 50, qCount: 20, qValue: 3000, qClose: 25, qLift: 3, webLeads: 20, webHours: 4, webValue: 1500, webClose: 20, webLift: 5, crmOld: 500, crmReach: 60, crmReply: 10, crmBook: 20, crmValue: 1500, crmRepeat: 10 },
    inc: { missed: true, reviews: true, voice: false, quotes: true, speed: false, crm: false },
  },
  dental: {
    label: 'Dental and clinics',
    labelEs: 'Dental y clínicas',
    vals: { missed: 6, value: 800, close: 50, recover: 50, revJobs: 200, revNow: 5, revTarget: 20, revValue: 800, revCalls: 6, revClose: 50, ahCalls: 3, ahValue: 800, ahClose: 50, ahRecover: 50, qCount: 30, qValue: 2000, qClose: 40, qLift: 5, webLeads: 40, webHours: 4, webValue: 800, webClose: 30, webLift: 5, crmOld: 2000, crmReach: 60, crmReply: 8, crmBook: 25, crmValue: 400, crmRepeat: 20 },
    inc: { missed: true, reviews: true, voice: false, quotes: true, speed: false, crm: true },
  },
  /* Med spa and salon are separate options: med spa defaults are
     higher-value treatments, salon lower-value services. All preset
     numbers are editable examples, not industry statistics. */
  medspa: {
    label: 'Med spa',
    labelEs: 'Med spa (spa médico)',
    vals: { missed: 6, value: 600, close: 50, recover: 60, revJobs: 150, revNow: 5, revTarget: 25, revValue: 600, revCalls: 8, revClose: 50, ahCalls: 3, ahValue: 600, ahClose: 50, ahRecover: 60, qCount: 15, qValue: 1200, qClose: 30, qLift: 5, webLeads: 50, webHours: 3, webValue: 600, webClose: 40, webLift: 8, crmOld: 800, crmReach: 70, crmReply: 12, crmBook: 30, crmValue: 500, crmRepeat: 25 },
    inc: { missed: true, reviews: true, voice: true, quotes: false, speed: false, crm: true },
  },
  salon: {
    label: 'Salon',
    labelEs: 'Salón',
    vals: { missed: 6, value: 250, close: 60, recover: 60, revJobs: 200, revNow: 5, revTarget: 25, revValue: 250, revCalls: 10, revClose: 60, ahCalls: 3, ahValue: 250, ahClose: 60, ahRecover: 60, qCount: 15, qValue: 600, qClose: 30, qLift: 5, webLeads: 50, webHours: 3, webValue: 250, webClose: 40, webLift: 8, crmOld: 800, crmReach: 70, crmReply: 12, crmBook: 30, crmValue: 250, crmRepeat: 30 },
    inc: { missed: true, reviews: true, voice: true, quotes: false, speed: false, crm: true },
  },
  restaurant: {
    label: 'Restaurant',
    labelEs: 'Restaurante',
    vals: { missed: 4, value: 400, close: 50, recover: 50, revJobs: 600, revNow: 2, revTarget: 10, revValue: 120, revCalls: 20, revClose: 50, ahCalls: 5, ahValue: 400, ahClose: 50, ahRecover: 50, qCount: 10, qValue: 1500, qClose: 30, qLift: 5, webLeads: 30, webHours: 4, webValue: 400, webClose: 30, webLift: 5, crmOld: 1000, crmReach: 60, crmReply: 10, crmBook: 30, crmValue: 80, crmRepeat: 30 },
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
  small: { missed: 5, value: 250, revJobs: 40, revValue: 250, revCalls: 3, ahCalls: 2, ahValue: 250, qCount: 10, qValue: 400, webLeads: 10, webValue: 250, crmOld: 300, crmValue: 250 },
  growing: { missed: 8, value: 1500, revJobs: 100, revValue: 1500, revCalls: 5, ahCalls: 4, ahValue: 1500, qCount: 25, qValue: 3000, webLeads: 40, webValue: 1500, crmOld: 1000, crmValue: 1500 },
  large: { missed: 25, value: 6000, revJobs: 400, revValue: 6000, revCalls: 15, ahCalls: 15, ahValue: 6000, qCount: 80, qValue: 12000, webLeads: 150, webValue: 6000, crmOld: 5000, crmValue: 6000 },
};

/** Live RANGES per segment (slider maximums). */
export const SEGMENT_RANGES: Record<Exclude<Segment, 'unknown'>, Partial<Record<InputId, number>>> = {
  small: { missed: 30, value: 1000, revJobs: 150, revValue: 1000, revCalls: 20, ahCalls: 30, ahValue: 1000, qCount: 50, qValue: 5000, webLeads: 100, webValue: 1000, crmOld: 2000, crmValue: 1000 },
  growing: { missed: 60, value: 10000, revJobs: 400, revValue: 10000, revCalls: 30, ahCalls: 60, ahValue: 10000, qCount: 150, qValue: 20000, webLeads: 300, webValue: 10000, crmOld: 10000, crmValue: 10000 },
  large: { missed: 150, value: 25000, revJobs: 1500, revValue: 25000, revCalls: 60, ahCalls: 150, ahValue: 25000, qCount: 400, qValue: 50000, webLeads: 1000, webValue: 25000, crmOld: 50000, crmValue: 25000 },
};

/* ---- core math (live calc(), lines 408-453) ---- */

/** Live v(): positive finite, capped at 10,000,000, else 0. */
function v(n: number): number {
  return Number.isFinite(n) && n > 0 ? Math.min(n, 10000000) : 0;
}

/** Live pct(): percent input to fraction, capped at 100%. */
function pct(n: number): number {
  return Math.min(v(n), 100) / 100;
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
 * @param inputs   all 29 numeric inputs (percent fields are 0-100 numbers)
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

  // Missed calls (line 409)
  const mM = v(i.missed) * WEEKS_PER_MONTH;
  const mJobs = mM * pct(i.close);
  const mLeak = mJobs * v(i.value);
  const mGain = mLeak * pct(i.recover);

  // Reviews (line 414): extra revenue only if target beats current rate.
  const rNow = v(i.revJobs) * pct(i.revNow);
  const rTgt = v(i.revJobs) * pct(i.revTarget);
  const rJobs = rTgt > rNow ? v(i.revCalls) * pct(i.revClose) : 0;
  const rGain = rJobs * v(i.revValue);

  // After-hours voice (line 419)
  const aM = v(i.ahCalls) * WEEKS_PER_MONTH;
  const aJobs = aM * pct(i.ahClose);
  const aLeak = aJobs * v(i.ahValue);
  const aGain = aLeak * pct(i.ahRecover);

  // Quote follow-up (line 424): lift capped at 30 points and at 100-close.
  const qWon = v(i.qCount) * pct(i.qClose);
  const qExtra = (v(i.qCount) * Math.min(Math.min(v(i.qLift), 30), Math.max(0, 100 - pct(i.qClose) * 100))) / 100;
  const qGain = qExtra * v(i.qValue);

  // Speed to lead (line 428): lift scaled by reply time, full at 4+ hours.
  const wWon = v(i.webLeads) * pct(i.webClose);
  const wFactor = v(i.webHours) <= 0 ? 0 : Math.min(1, v(i.webHours) / 4);
  const wExtra =
    ((v(i.webLeads) * Math.min(Math.min(v(i.webLift), 30), Math.max(0, 100 - pct(i.webClose) * 100))) / 100) * wFactor;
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
      extra: { callsPerMonth: mM, callsPerYear: v(i.missed) * 52, jobsLost: mJobs },
    },
    voice: {
      gross: aM * v(i.ahValue), leak: aLeak, recovered: aGain,
      extraJobs: aJobs * pct(i.ahRecover),
      extra: { callsPerMonth: aM, jobsLost: aJobs },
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
