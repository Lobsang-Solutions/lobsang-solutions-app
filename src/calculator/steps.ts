/**
 * One-question-at-a-time step builder for the calculator. Pure logic
 * so node unit tests import it directly; CalculatorPage renders the
 * step ids this returns.
 */
import { FIELDS } from './fields.ts';
import { TRACKS, segmentFor } from './math.ts';
import type { BranchState, InputId, Inputs, QuizAnswer, Track } from './math.ts';

/* Step ids: picker, crew, revenue, who, locations, niche,
   quiz:<track>, ads:<key>, gate:<track>, field:<track>:<inputId>, result. */
export type Step = string;

export /** Fields skipped because an earlier answer makes them moot. */
function hiddenFieldIds(track: Track, inputs: Inputs, branch: BranchState): InputId[] {
  const i = inputs;
  switch (track) {
    case 'missed': return i.missed <= 0 ? ['close', 'recover'] : [];
    case 'voice': return i.ahCalls <= 0 ? ['ahValue', 'ahClose', 'ahRecover'] : [];
    case 'reviews': return i.revJobs <= 0 ? ['revNow', 'revTarget', 'revValue', 'revCalls', 'revClose'] : [];
    case 'quotes':
      if (i.qCount <= 0) return ['qValue', 'qClose', 'qLift'];
      if (i.qCount <= 2) return ['qLift'];
      return [];
    case 'crm':
      if (branch.crmHasList === 'no') return FIELDS.crm.map((f) => f.id);
      if (i.crmOld <= 0) return ['crmReach', 'crmReply', 'crmBook', 'crmValue', 'crmRepeat'];
      return [];
    case 'speed':
      if (branch.speedHasLeads === 'no') return FIELDS.speed.map((f) => f.id);
      if (i.webLeads <= 0) return ['webHours', 'webValue', 'webClose', 'webLift'];
      return [];
  }
}

/**
 * One question per screen: picker, crew, revenue, who answers (once size
 * is known), locations (bigger shops), niche, one quiz item per track,
 * one ads item at a time, branch gate, then one numeric field at a time.
 * Later steps appear/disappear as answers branch; earlier indexes stay
 * stable so Next/Back never skip.
 */
export function buildSteps(
  selected: Track[],
  quiz: Partial<Record<Track, QuizAnswer>>,
  branch: BranchState,
  inputs: Inputs,
  crew: string,
  revenue: string,
): Step[] {
  if (selected.length === 0) return ['picker'];
  const segment = segmentFor(crew, revenue);
  const steps: Step[] = ['picker', 'crew', 'revenue'];
  if (segment !== 'unknown') steps.push('who');
  if (segment === 'growing' || segment === 'large') steps.push('locations');
  steps.push('niche');
  if (selected.length > 1) {
    for (const track of TRACKS.filter((k) => selected.includes(k))) steps.push(`quiz:${track}`);
  }
  if (selected.includes('speed') && quiz.speed !== 'covered') {
    steps.push('ads:capture', 'ads:spend', 'ads:leads');
    if (branch.adsCapture !== 'none') steps.push('ads:missed');
  }
  for (const track of TRACKS.filter((k) => selected.includes(k))) {
    if (quiz[track] === 'covered') continue;
    if (track === 'crm' || track === 'speed') steps.push(`gate:${track}`);
    const excluded =
      (track === 'crm' && branch.crmHasList === 'no') ||
      (track === 'speed' && branch.speedHasLeads === 'no');
    if (excluded) continue;
    const hidden = hiddenFieldIds(track, inputs, branch);
    for (const def of FIELDS[track]) {
      if (!hidden.includes(def.id)) steps.push(`field:${track}:${def.id}`);
    }
  }
  steps.push('result');
  return steps;
}

