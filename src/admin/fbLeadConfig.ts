/**
 * FB Lead Master Template client config (Dec 15, 2026).
 *
 * Pure logic only: no API calls, no secrets, no storage. The admin form
 * at /admin/fb-lead-config edits one config object; export produces the
 * JSON schema from ~/workspace/leads/fb-lead-master-template-dec15.md,
 * and the checklist maps every variable to its HighLevel custom value.
 * Changing client = change values, never edit workflow copy.
 */

import { formatPhoneInput, parseAmount } from '../forms/format.ts';

export type FbLanguage = 'en' | 'es' | 'both';
export type FbMediaType = 'image' | 'video';

export interface FbLeadConfig {
  businessName: string;
  ownerFirstName: string;
  assistantName: string;
  phone: string;
  trade: string;
  city: string;
  serviceArea: string;
  language: FbLanguage;
  mediaType: FbMediaType;
  /** File names, one per line or comma separated. Names only, no upload. */
  mediaFiles: string;
  mediaUrl: string;
  primaryText: string;
  adHeadline: string;
  adDescription: string;
  cta: string;
  targetingLocations: string;
  ageMin: number;
  ageMax: number;
  dailyBudget: number;
  days: number;
  adSetCount: number;
  offerHeadline: string;
  pilotTerms: string;
  pilotTermsEs: string;
  spotsLeft: string;
  bookingLink: string;
  calculatorLink: string;
  calculatorLinkEs: string;
  /** [instant, day1, day3, day5] day numbers. */
  timingDays: [number, number, number, number];
  minMissedCallsPerWeek: number;
  minMonthlyRevenue: number;
  waitlistUnderRevenue: boolean;
  stopOnReply: boolean;
  stopOnBooking: boolean;
  notifyOwner: boolean;
}

/** Current Lobsang values, matching the Dec 15 custom-value registry. */
export const DEFAULT_FB_LEAD_CONFIG: FbLeadConfig = {
  businessName: 'Lobsang Solutions',
  ownerFirstName: 'Tenzin',
  assistantName: 'your assistant',
  phone: '+1 (737) 271-0776',
  trade: 'home services',
  city: 'Austin',
  serviceArea: 'Travis County and San Antonio (Bexar County)',
  language: 'both',
  mediaType: 'image',
  mediaFiles: '01-leak-math.png\n02-biggest-leak.png\n03-after-hours.png',
  mediaUrl: '',
  primaryText:
    'Shop owners: 5 missed calls a week can mean about $9,750 a month leaking out of your shop. Answer 4 quick questions, see your leak number, then try your assistant free for 30 days. It answers, texts back, and helps book the job. $0 setup. For home service business owners only. This is not a job posting.',
  adHeadline: 'See what missed calls cost your shop',
  adDescription: 'Free 30-day pilot. $0 setup.',
  cta: 'Learn More',
  targetingLocations: 'Travis County + Bexar County',
  ageMin: 25,
  ageMax: 65,
  dailyBudget: 10,
  days: 7,
  adSetCount: 3,
  offerHeadline: 'Free 30-day pilot for shop owners',
  pilotTerms:
    'free for 30 days, $0 setup, then $495 a month if it brings you booked work',
  pilotTermsEs:
    'gratis por 30 dias, $0 de configuracion, y luego $495 al mes si le trae trabajos reservados',
  spotsLeft: 'First 10 shops only',
  bookingLink: 'https://lobsangsolutions.com/discovery-call',
  calculatorLink: 'https://lobsangsolutions.com/missed-call-calculator',
  calculatorLinkEs:
    'https://lobsangsolutions.com/missed-call-calculator?lang=es',
  timingDays: [0, 1, 3, 5],
  minMissedCallsPerWeek: 4,
  minMonthlyRevenue: 5000,
  waitlistUnderRevenue: true,
  stopOnReply: true,
  stopOnBooking: true,
  notifyOwner: true,
};

export function money(n: number): string {
  return '$' + Math.round(n).toLocaleString('en-US');
}

/** Total max spend = daily budget per ad set x days x ad sets. */
export function totalMaxSpend(c: FbLeadConfig): number {
  return c.dailyBudget * c.days * c.adSetCount;
}

export interface SampleLead {
  firstName: string;
  companyName: string;
}

/**
 * Instant text with variables substituted, exactly the spec copy.
 * Spanish avoids accents for SMS segment safety, per spec.
 */
export function instantText(
  c: FbLeadConfig,
  lang: 'en' | 'es',
  lead: SampleLead,
): string {
  if (lang === 'es') {
    return (
      `Hola ${lead.firstName}, soy ${c.ownerFirstName} de ${c.businessName}. ` +
      `Vi que pregunto por las llamadas perdidas de ${lead.companyName}. ` +
      `El paso mas rapido es una llamada corta y le configuro ${c.assistantName} gratis por 30 dias. ` +
      `Elija un horario aqui: ${c.bookingLink} ` +
      `O vea su numero primero: ${c.calculatorLinkEs}`
    );
  }
  return (
    `Hi ${lead.firstName}, this is ${c.ownerFirstName} with ${c.businessName}. ` +
    `Saw you asked about missed calls for ${lead.companyName}. ` +
    `Quickest next step is a short call and I will set up ${c.assistantName} free for 30 days. ` +
    `Pick a time here: ${c.bookingLink} ` +
    `Or see your number first: ${c.calculatorLink}`
  );
}

/** Media file names as a clean list. */
export function mediaFileList(c: FbLeadConfig): string[] {
  return c.mediaFiles
    .split(/[\n,]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * HighLevel custom-values checklist: paste-ready lines in registry
 * order, then the builder-only and manual-Meta notes. No secrets.
 */
export function customValuesChecklist(c: FbLeadConfig): string {
  const lines: Array<[string, string]> = [
    ['fb_business_name', c.businessName],
    ['fb_owner_first_name', c.ownerFirstName],
    ['fb_assistant_name', c.assistantName],
    ['fb_business_phone', c.phone],
    ['fb_trade', c.trade],
    ['fb_service_area', c.serviceArea],
    ['fb_language', c.language],
    ['fb_offer_headline', c.offerHeadline],
    ['fb_pilot_terms', c.pilotTerms],
    ['fb_pilot_terms_es', c.pilotTermsEs],
    ['fb_spots_left', c.spotsLeft],
    ['fb_daily_budget', String(c.dailyBudget)],
    ['fb_campaign_days', String(c.days)],
    ['fb_targeting_locations', c.targetingLocations],
    ['fb_age_range', `${c.ageMin}-${c.ageMax}+`],
    ['fb_media_type', c.mediaType],
    ['fb_media_files', mediaFileList(c).join(', ')],
    ['fb_timing_days', c.timingDays.join(',')],
    ['fb_booking_link', c.bookingLink],
    ['discovery_call_booking_link', c.bookingLink],
    ['fb_calculator_link', c.calculatorLink],
    ['fb_calculator_link_es', c.calculatorLinkEs],
  ];
  const out = [
    `FB Lead Master config for ${c.businessName}`,
    `Total max spend: ${money(totalMaxSpend(c))} (${money(c.dailyBudget)}/day x ${c.days} days x ${c.adSetCount} ad sets)`,
    '',
    'HighLevel custom values (Settings > Custom Values, per sub-account):',
    ...lines.map(([k, v]) => `${k} = ${v}`),
    '',
    'Workflow builder (one place, FB Lead - Master):',
    `- Qualified: owner + ${c.minMissedCallsPerWeek}+ missed calls/week + ${money(c.minMonthlyRevenue)}+/month revenue`,
    c.waitlistUnderRevenue
      ? `- Waitlist: owner under ${money(c.minMonthlyRevenue)}/month, one kind message, no nurture`
      : '- Waitlist under revenue threshold: off',
    '- Kind pass: employee, looking for work, prefer not to say. One kind message, exit, no nurture',
    `- Timing days: instant ${c.timingDays[0]}, then Day ${c.timingDays[1]}, Day ${c.timingDays[2]}, Day ${c.timingDays[3]}`,
    `- Stop on reply: ${c.stopOnReply ? 'yes' : 'no'}; stop on booking: ${c.stopOnBooking ? 'yes' : 'no'}; notify owner: ${c.notifyOwner ? 'yes' : 'no'}`,
    '',
    'Meta Ads Manager (manual paste, publish is a separate explicit step):',
    `- Media: ${c.mediaType} (${mediaFileList(c).join(', ') || 'no files named'})${c.mediaUrl ? ` ${c.mediaUrl}` : ''}`,
    `- Primary text: ${c.primaryText}`,
    `- Headline: ${c.adHeadline}`,
    `- Description: ${c.adDescription}`,
    `- CTA: ${c.cta}`,
    `- Targeting: ${c.targetingLocations}, age ${c.ageMin}-${c.ageMax}+, language ${c.language}`,
    `- Budget: ${money(c.dailyBudget)}/day per ad set, ${c.days} days, ${c.adSetCount} ad sets, total max ${money(totalMaxSpend(c))}`,
  ];
  return out.join('\n');
}

/** Export shape: the spec config schema, one JSON object per client. */
export function exportConfig(c: FbLeadConfig) {
  return {
    version: 1,
    template: 'fb-lead-master',
    client: {
      businessName: c.businessName,
      ownerFirstName: c.ownerFirstName,
      assistantName: c.assistantName,
      trade: c.trade,
      city: c.city,
      serviceArea: c.serviceArea,
      phone: c.phone,
      language: c.language,
    },
    offer: {
      headline: c.offerHeadline,
      terms: c.pilotTerms,
      termsEs: c.pilotTermsEs,
      spotsLeft: c.spotsLeft,
      bookingLink: c.bookingLink,
      calculatorLink: c.calculatorLink,
      calculatorLinkEs: c.calculatorLinkEs,
    },
    creative: {
      mediaType: c.mediaType,
      mediaFiles: mediaFileList(c),
      mediaUrl: c.mediaUrl,
      primaryText: c.primaryText,
      headline: c.adHeadline,
      description: c.adDescription,
      cta: c.cta,
    },
    targeting: {
      locations: c.targetingLocations,
      ageMin: c.ageMin,
      ageMax: c.ageMax,
      dailyBudget: c.dailyBudget,
      days: c.days,
      adSetCount: c.adSetCount,
      totalMaxSpend: totalMaxSpend(c),
    },
    qualification: {
      minMissedCallsPerWeek: c.minMissedCallsPerWeek,
      minMonthlyRevenue: c.minMonthlyRevenue,
      waitlistUnderRevenue: c.waitlistUnderRevenue,
    },
    workflow: {
      timingDays: [...c.timingDays],
      stopOnReply: c.stopOnReply,
      stopOnBooking: c.stopOnBooking,
      notifyOwner: c.notifyOwner,
    },
  };
}

function str(v: unknown, fallback: string): string {
  return typeof v === 'string' ? v : fallback;
}
function num(v: unknown, fallback: number): number {
  const n = parseAmount(v);
  return n === null ? fallback : n;
}
function bool(v: unknown, fallback: boolean): boolean {
  return typeof v === 'boolean' ? v : fallback;
}
function obj(v: unknown): Record<string, unknown> {
  return v && typeof v === 'object' ? (v as Record<string, unknown>) : {};
}

/**
 * Import: accepts the exported schema shape, or a flat partial config.
 * Unknown keys are ignored, missing keys keep defaults. Throws a plain
 * error on invalid JSON so the form can show it.
 */
export function parseImportedConfig(text: string): FbLeadConfig {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new Error('That is not valid JSON. Paste an exported config file.');
  }
  const root = obj(raw);
  const client = obj(root.client);
  const offer = obj(root.offer);
  const creative = obj(root.creative);
  const targeting = obj(root.targeting);
  const qualification = obj(root.qualification);
  const workflow = obj(root.workflow);
  const d = DEFAULT_FB_LEAD_CONFIG;
  // Flat fallback: allow top-level keys matching FbLeadConfig names.
  const pick = (section: Record<string, unknown>, key: string) =>
    section[key] !== undefined ? section[key] : root[key];

  const languageRaw = str(pick(client, 'language'), d.language);
  const language: FbLanguage =
    languageRaw === 'es' || languageRaw === 'both' ? languageRaw : 'en';
  const mediaRaw = str(pick(creative, 'mediaType'), d.mediaType);
  const mediaFilesRaw = pick(creative, 'mediaFiles');
  const mediaFiles = Array.isArray(mediaFilesRaw)
    ? mediaFilesRaw.filter((x) => typeof x === 'string').join('\n')
    : str(mediaFilesRaw, d.mediaFiles);
  const timingRaw = pick(workflow, 'timingDays');
  const timing = Array.isArray(timingRaw) ? timingRaw : d.timingDays;

  return {
    businessName: str(pick(client, 'businessName'), d.businessName),
    ownerFirstName: str(pick(client, 'ownerFirstName'), d.ownerFirstName),
    assistantName: str(pick(client, 'assistantName'), d.assistantName),
    phone: formatPhoneInput(str(pick(client, 'phone'), d.phone)),
    trade: str(pick(client, 'trade'), d.trade),
    city: str(pick(client, 'city'), d.city),
    serviceArea: str(pick(client, 'serviceArea'), d.serviceArea),
    language,
    mediaType: mediaRaw === 'video' ? 'video' : 'image',
    mediaFiles,
    mediaUrl: str(pick(creative, 'mediaUrl'), d.mediaUrl),
    primaryText: str(pick(creative, 'primaryText'), d.primaryText),
    adHeadline: str(
      creative.headline !== undefined ? creative.headline : root.adHeadline,
      d.adHeadline,
    ),
    adDescription: str(
      creative.description !== undefined
        ? creative.description
        : root.adDescription,
      d.adDescription,
    ),
    cta: str(pick(creative, 'cta'), d.cta),
    targetingLocations: str(
      targeting.locations !== undefined
        ? Array.isArray(targeting.locations)
          ? targeting.locations.join(', ')
          : targeting.locations
        : root.targetingLocations,
      d.targetingLocations,
    ),
    ageMin: num(pick(targeting, 'ageMin'), d.ageMin),
    ageMax: num(pick(targeting, 'ageMax'), d.ageMax),
    dailyBudget: num(pick(targeting, 'dailyBudget'), d.dailyBudget),
    days: num(pick(targeting, 'days'), d.days),
    adSetCount: num(pick(targeting, 'adSetCount'), d.adSetCount),
    offerHeadline: str(
      offer.headline !== undefined ? offer.headline : root.offerHeadline,
      d.offerHeadline,
    ),
    pilotTerms: str(
      offer.terms !== undefined ? offer.terms : root.pilotTerms,
      d.pilotTerms,
    ),
    pilotTermsEs: str(
      offer.termsEs !== undefined ? offer.termsEs : root.pilotTermsEs,
      d.pilotTermsEs,
    ),
    spotsLeft: str(pick(offer, 'spotsLeft'), d.spotsLeft),
    bookingLink: str(pick(offer, 'bookingLink'), d.bookingLink),
    calculatorLink: str(pick(offer, 'calculatorLink'), d.calculatorLink),
    calculatorLinkEs: str(
      pick(offer, 'calculatorLinkEs'),
      d.calculatorLinkEs,
    ),
    timingDays: [
      num(timing[0], d.timingDays[0]),
      num(timing[1], d.timingDays[1]),
      num(timing[2], d.timingDays[2]),
      num(timing[3], d.timingDays[3]),
    ],
    minMissedCallsPerWeek: num(
      pick(qualification, 'minMissedCallsPerWeek'),
      d.minMissedCallsPerWeek,
    ),
    minMonthlyRevenue: num(
      pick(qualification, 'minMonthlyRevenue'),
      d.minMonthlyRevenue,
    ),
    waitlistUnderRevenue: bool(
      pick(qualification, 'waitlistUnderRevenue'),
      d.waitlistUnderRevenue,
    ),
    stopOnReply: bool(pick(workflow, 'stopOnReply'), d.stopOnReply),
    stopOnBooking: bool(pick(workflow, 'stopOnBooking'), d.stopOnBooking),
    notifyOwner: bool(pick(workflow, 'notifyOwner'), d.notifyOwner),
  };
}

/** Plain warnings shown before save/export. Empty means ready. */
export function validateConfig(c: FbLeadConfig): string[] {
  const w: string[] = [];
  if (!c.businessName.trim()) w.push('Business name is required.');
  if (!c.ownerFirstName.trim()) w.push('Owner first name is required.');
  if (!c.phone.trim()) w.push('Business phone is required.');
  if (!c.serviceArea.trim()) w.push('Service area is required.');
  if (!c.bookingLink.trim()) w.push('Booking link is required.');
  if (mediaFileList(c).length === 0 && !c.mediaUrl.trim())
    w.push('Name at least one media file, or add a media URL.');
  if (c.dailyBudget <= 0) w.push('Daily budget must be above $0.');
  if (c.days <= 0) w.push('Campaign days must be above 0.');
  if (c.adSetCount <= 0) w.push('Ad set count must be above 0.');
  if (c.ageMax < c.ageMin) w.push('Age max is below age min.');
  const t = c.timingDays;
  if (!(t[0] <= t[1] && t[1] <= t[2] && t[2] <= t[3]))
    w.push('Timing days should increase: instant, then later follow-ups.');
  if (c.language === 'both' && c.adSetCount < 4)
    w.push(
      'Language is both but ad sets look English-only. Add the Spanish ad set to the count so total max spend is honest.',
    );
  return w;
}
