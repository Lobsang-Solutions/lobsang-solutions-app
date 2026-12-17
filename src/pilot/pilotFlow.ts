/** Self-serve pilot signup logic. Draft/preview only, submits nowhere.
 * Required minimum first; optional tap questions; conditional follow-ups
 * only when relevant (external calendar, phone system, chosen services),
 * so setup is collected once and onboarding is only secure connect/A2P.
 * Mirror of leads/self-serve-pilot-dec16/flow.js. */
export type Phase = 'required' | 'optional' | 'conditional' | 'agree';
export interface Step { key: string; phase: Phase; type: string; options?: string[] }
export const REQUIRED = ['ownerName','businessName','phone','email','servicesDo','days','openTime','closeTime','area','customerNumber','typedName'];
export const DAYS = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
export const CITIES = ['Austin','Round Rock','Pflugerville','Georgetown','Cedar Park','Leander','Hutto','San Antonio'];
/** Trades are multi-select: an owner may do several. */
export const TRADES = ['HVAC','Plumbing','Roofing','Electrical','Landscaping / handyman','Detailing','Other'];
/** Services interested: multi-select, missed calls is the core pilot. */
export const SERVICES = ['missed-calls','reviews','website','database-reactivation','quote-follow-up','after-hours','speed-to-lead'];
export const EXTERNAL_CALENDARS = ['google','housecall','jobber','other'];
export const PHONE_SYSTEMS = ['housecall','jobber','other'];
export const OPTIONAL = ['legalName','trade','tradeOther','servicesInterested','gbpStatus','googleProfile','reviewsAccessPermission','websiteStatus','website','websiteAccessPermission','customerListSource','databasePermission','quotesWhere','quotesOther','quotePermission','leadSources','speedLeadPermission','logo','servicesNot','areasNot','quoteRule','prices','freeEstimates','emergency','emergencyTransfer','transferNumber','ringWhere','phoneSystemName','phoneSystemNumber','forwardOk','ringSeconds','afterHours','calendarWhere','calendarOther','bookingLink','calendarAccountEmail','calendarUseSignupEmail','calendarPermission','jobLength','sameDay','alertBy','assistantName','language','voiceStyle','assistantSay'];
export const STEPS: Step[] = [
  {key:'ownerName',phase:'required',type:'text'},
  {key:'isOwner',phase:'required',type:'choice',options:['yes','no']},
  {key:'businessName',phase:'required',type:'text'},
  {key:'phone',phase:'required',type:'tel'},
  {key:'email',phase:'required',type:'email'},
  {key:'servicesDo',phase:'required',type:'textarea'},
  {key:'days',phase:'required',type:'days',options:DAYS},
  {key:'hours',phase:'required',type:'hours'},
  {key:'area',phase:'required',type:'area',options:CITIES},
  {key:'customerNumber',phase:'required',type:'tel'},
  {key:'legalName',phase:'optional',type:'text'},
  {key:'trade',phase:'optional',type:'trades',options:TRADES},
  {key:'servicesInterested',phase:'optional',type:'services',options:SERVICES},
  {key:'reviewsDetails',phase:'conditional',type:'reviewsDetails'},
  {key:'websiteDetails',phase:'conditional',type:'websiteDetails'},
  {key:'databaseDetails',phase:'conditional',type:'databaseDetails'},
  {key:'quoteDetails',phase:'conditional',type:'quoteDetails'},
  {key:'speedLeadDetails',phase:'conditional',type:'speedLeadDetails'},
  {key:'logo',phase:'optional',type:'file'},
  {key:'servicesNot',phase:'optional',type:'textarea'},
  {key:'areasNot',phase:'optional',type:'textarea'},
  {key:'prices',phase:'optional',type:'textarea'},
  {key:'quoteRule',phase:'optional',type:'choice',options:['starting','never','exact']},
  {key:'freeEstimates',phase:'optional',type:'choice',options:['yes','no','depends']},
  {key:'emergency',phase:'optional',type:'textarea'},
  {key:'emergencyTransfer',phase:'optional',type:'choice',options:['transfer','book','ask-me']},
  {key:'transferNumber',phase:'conditional',type:'tel'},
  {key:'ringWhere',phase:'optional',type:'choice',options:['cell','shop','housecall','jobber','other']},
  {key:'phoneSystemDetails',phase:'conditional',type:'phoneSystemDetails'},
  {key:'forwardOk',phase:'optional',type:'choice',options:['yes','talk-first']},
  {key:'ringSeconds',phase:'conditional',type:'choice',options:['15','20','30','no-preference']},
  {key:'afterHours',phase:'optional',type:'choice',options:['missed-and-after-hours','after-hours-only','always']},
  {key:'calendarWhere',phase:'optional',type:'calendar',options:['setup-for-me','google','housecall','jobber','other']},
  {key:'calendarDetails',phase:'conditional',type:'calendarDetails'},
  {key:'calendarPermission',phase:'conditional',type:'calendarPermission'},
  {key:'jobLength',phase:'optional',type:'choice',options:['30','60','90','120','varies']},
  {key:'sameDay',phase:'optional',type:'choice',options:['yes','no','ask-me']},
  {key:'alertBy',phase:'optional',type:'choice',options:['both','text','email']},
  {key:'assistantName',phase:'optional',type:'text'},
  {key:'language',phase:'optional',type:'choice',options:['en','es','both']},
  {key:'voiceStyle',phase:'optional',type:'choice',options:['warm-female','warm-male','no-preference']},
  {key:'assistantSay',phase:'optional',type:'textarea'},
  {key:'calculatorAnswers',phase:'conditional',type:'textarea'},
  {key:'agree',phase:'agree',type:'agree'},
];
export type Data = Record<string, string | boolean>;
export function listOf(v: unknown): string[] {
  return Array.isArray(v) ? v.map(String) : String(v ?? '').split(',').map((x) => x.trim()).filter(Boolean);
}
export function toggleList(v: unknown, item: string): string {
  const a = listOf(v); const i = a.indexOf(item);
  if (i > -1) a.splice(i, 1); else a.push(item);
  return a.join(', ');
}
export function hasItem(v: unknown, item: string): boolean { return listOf(v).includes(item); }
export function wants(data: Data, service: string): boolean { return hasItem(data.servicesInterested, service); }
export function isExternalCalendar(data: Data): boolean { return EXTERNAL_CALENDARS.includes(String(data.calendarWhere || '')); }
export function isPhoneSystem(data: Data): boolean { return PHONE_SYSTEMS.includes(String(data.ringWhere || '')); }
/** Conditional steps appear only when their trigger was chosen. */
export function stepApplies(step: Step, data: Data): boolean {
  switch (step.key) {
    case 'reviewsDetails': return wants(data, 'reviews');
    case 'websiteDetails': return wants(data, 'website');
    case 'databaseDetails': return wants(data, 'database-reactivation');
    case 'quoteDetails': return wants(data, 'quote-follow-up');
    case 'speedLeadDetails': return wants(data, 'speed-to-lead');
    case 'calculatorAnswers': return !!String(data.calculatorAnswers || '').trim();
    case 'transferNumber': return data.emergencyTransfer === 'transfer';
    case 'phoneSystemDetails': return isPhoneSystem(data);
    case 'ringSeconds': return data.forwardOk === 'yes';
    case 'calendarDetails':
    case 'calendarPermission': return isExternalCalendar(data);
    default: return true;
  }
}
export function visibleSteps(data: Data): Step[] { return STEPS.filter((s) => stepApplies(s, data)); }
export function normalizePhone(p: unknown): string | null {
  const d = String(p ?? '').replace(/\D/g, '');
  if (d.length === 11 && d[0] === '1') return '+1' + d.slice(1);
  return d.length === 10 ? '+1' + d : null;
}
const emailOk = (v: unknown) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || ''));
export function validateStep(step: Step, data: Data): string[] {
  if (step.phase === 'optional') {
    // Skip always works; Continue with Other trade/calendar needs its text.
    if (step.key === 'trade' && hasItem(data.trade, 'Other') && !String(data.tradeOther || '').trim()) return ['tradeOther'];
    if (step.key === 'calendarWhere' && data.calendarWhere === 'other' && !String(data.calendarOther || '').trim()) return ['calendarOther'];
    return [];
  }
  if (step.phase === 'conditional') {
    // Chosen service/system follow-ups: complete here so onboarding is
    // only the secure connect. Easy taps (no profile, use my email)
    // keep owners from getting stuck. Back changes the trigger.
    switch (step.key) {
      case 'reviewsDetails': {
        const e: string[] = [];
        if (!data.gbpStatus) e.push('gbpStatus');
        if (data.gbpStatus === 'have' && !String(data.googleProfile || '').trim()) e.push('googleProfile');
        if (data.reviewsAccessPermission !== true) e.push('reviewsAccessPermission');
        return e;
      }
      case 'websiteDetails': {
        const e: string[] = [];
        if (!data.websiteStatus) e.push('websiteStatus');
        if ((data.websiteStatus === 'have' || data.websiteStatus === 'redesign') && !String(data.website || '').trim()) e.push('website');
        if (data.websiteAccessPermission !== true) e.push('websiteAccessPermission');
        return e;
      }
      case 'databaseDetails': {
        const e: string[] = [];
        if (!data.customerListSource) e.push('customerListSource');
        if (data.databasePermission !== true) e.push('databasePermission');
        return e;
      }
      case 'quoteDetails': {
        const e: string[] = [];
        if (!data.quotesWhere) e.push('quotesWhere');
        if (data.quotesWhere === 'other' && !String(data.quotesOther || '').trim()) e.push('quotesOther');
        if (data.quotePermission !== true) e.push('quotePermission');
        return e;
      }
      case 'speedLeadDetails': {
        const e: string[] = [];
        if (!listOf(data.leadSources).length) e.push('leadSources');
        if (data.speedLeadPermission !== true) e.push('speedLeadPermission');
        return e;
      }
      case 'transferNumber':
        return normalizePhone(data.transferNumber || data.phone) ? [] : ['transferNumber'];
      case 'phoneSystemDetails': {
        const e: string[] = [];
        if (data.ringWhere === 'other' && !String(data.phoneSystemName || '').trim()) e.push('phoneSystemName');
        if (!normalizePhone(data.phoneSystemNumber || data.customerNumber)) e.push('phoneSystemNumber');
        return e;
      }
      case 'ringSeconds':
        return data.ringSeconds ? [] : ['ringSeconds'];
      case 'calculatorAnswers': return [];
    case 'calendarDetails': {
        const e: string[] = [];
        if (!String(data.bookingLink || '').trim() && !emailOk(data.calendarAccountEmail) && data.calendarUseSignupEmail !== true) e.push('bookingLink');
        if (data.calendarAccountEmail && !emailOk(data.calendarAccountEmail)) e.push('calendarAccountEmail');
        return e;
      }
      case 'calendarPermission':
        return data.calendarPermission === true ? [] : ['calendarPermission'];
      default: return [];
    }
  }
  if (step.type === 'hours') return data.openTime && data.closeTime ? [] : ['hours'];
  if (step.type === 'agree') {
    const e: string[] = [];
    if (data.agreePilot !== true) e.push('agreePilot');
    if (data.agreeRecording !== true) e.push('agreeRecording');
    if (data.checkCalendarDaily !== true) e.push('checkCalendarDaily');
    if (data.deliverWork !== true) e.push('deliverWork');
    if (String(data.typedName || data.ownerName || '').trim().split(/\s+/).length < 2) e.push('typedName');
    return e;
  }
  const v = step.key === 'area' ? (data.area || data.areaOther) : data[step.key];
  if (!v) return [step.key];
  if ((step.key === 'phone' || step.key === 'customerNumber') && !normalizePhone(v)) return [step.key];
  if (step.key === 'email' && !emailOk(v)) return ['email'];
  return [];
}
export function validateAll(data: Data): string[] {
  const e = visibleSteps(data).flatMap((s) => validateStep(s, data));
  if (data.isOwner !== 'yes') e.push('isOwner');
  if (hasItem(data.trade, 'Other') && !String(data.tradeOther || '').trim()) e.push('tradeOther');
  if (data.calendarWhere === 'other' && !String(data.calendarOther || '').trim()) e.push('calendarOther');
  for (const k of ['ssn','cardNumber','password']) if (data[k]) e.push(k);
  return [...new Set(e)];
}
export function laterItems(data: Data): string[] {
  return OPTIONAL.filter((k) => {
    if (k === 'tradeOther') return hasItem(data.trade, 'Other') && !data.tradeOther;
    if (k === 'calendarOther') return data.calendarWhere === 'other' && !data.calendarOther;
    if (['gbpStatus','googleProfile','reviewsAccessPermission'].includes(k)) return wants(data,'reviews') && !data[k] && !(k==='googleProfile' && data.gbpStatus && data.gbpStatus !== 'have');
    if (['websiteStatus','website','websiteAccessPermission'].includes(k)) return wants(data,'website') && !data[k] && !(k==='website' && data.websiteStatus === 'none');
    if (['customerListSource','databasePermission'].includes(k)) return wants(data,'database-reactivation') && !data[k];
    if (['quotesWhere','quotesOther','quotePermission'].includes(k)) return wants(data,'quote-follow-up') && !data[k] && !(k==='quotesOther' && data.quotesWhere !== 'other');
    if (['leadSources','speedLeadPermission'].includes(k)) return wants(data,'speed-to-lead') && !data[k];
    if (k === 'transferNumber') return data.emergencyTransfer === 'transfer' && !data[k];
    if (['phoneSystemName','phoneSystemNumber'].includes(k)) return isPhoneSystem(data) && !data[k] && !(k==='phoneSystemName' && data.ringWhere !== 'other');
    if (k === 'ringSeconds') return data.forwardOk === 'yes' && !data[k];
    if (['bookingLink','calendarAccountEmail','calendarUseSignupEmail','calendarPermission'].includes(k)) return isExternalCalendar(data) && !data[k] && !(k==='bookingLink' && (data.calendarAccountEmail || data.calendarUseSignupEmail)) && !(k==='calendarAccountEmail' && (data.bookingLink || data.calendarUseSignupEmail)) && !(k==='calendarUseSignupEmail' && (data.bookingLink || data.calendarAccountEmail));
    return !data[k];
  });
}
/** Every owner-only action becomes a checklist item with automated
 * follow-up reminders until it is marked done. Draft: simulated. */
export interface OwnerAction { key: string; status: string; reminders: string[]; channels: string; stopWhen: string }
export function ownerActions(data: Data): OwnerAction[] {
  const keys = ['sign-agreement','book-onboarding','a2p-registration'];
  if (isExternalCalendar(data)) keys.push('calendar-connect');
  if (isPhoneSystem(data) || data.forwardOk) keys.push('phone-forwarding');
  if (wants(data,'reviews')) keys.push(data.gbpStatus === 'have' ? 'google-reviews-access' : 'google-profile-create-claim');
  if (wants(data,'website')) keys.push('website-access');
  if (wants(data,'database-reactivation')) keys.push('customer-list-upload');
  if (wants(data,'quote-follow-up')) keys.push('quote-system-access');
  if (wants(data,'speed-to-lead')) keys.push('lead-source-connect');
  return keys.map((key) => ({ key, status: 'pending',
    reminders: ['Day 1','Day 3','Day 5','weekly until done'],
    channels: 'text + email', stopWhen: 'marked done' }));
}
export function applyDefaults(data: Data, lang: string): Data {
  const d: Data = { assistantName: lang === 'es' ? 'su asistente' : 'your assistant',
    language: lang, alertBy: 'both', calendarWhere: 'setup-for-me',
    forwardOk: 'talk-first', servicesInterested: 'missed-calls', ...data };
  if (!d.typedName) d.typedName = String(d.ownerName || '');
  if (!d.servicesInterested) d.servicesInterested = 'missed-calls';
  // Default booking calendar is GoHighLevel, set up for the owner.
  if (d.calendarWhere === 'setup-for-me') d.calendarProvider = 'GoHighLevel (set up for you)';
  if (isPhoneSystem(d) && !d.phoneSystemNumber) d.phoneSystemNumber = String(d.customerNumber || '');
  if (d.emergencyTransfer === 'transfer' && !d.transferNumber) d.transferNumber = String(d.phone || '');
  if (d.forwardOk === 'yes' && !d.ringSeconds) d.ringSeconds = '20';
  if (d.calendarUseSignupEmail === true && !d.calendarAccountEmail) d.calendarAccountEmail = String(d.email || '');
  return d;
}
export function prefill(params: Record<string, string>): Data {
  const map: Record<string, string> = { name:'ownerName', owner:'ownerName',
    business:'businessName', company:'businessName', phone:'phone', email:'email',
    trade:'trade', area:'area', city:'area', zip:'area', lang:'language',
    monthlyLeak:'monthlyLeak', calculatorAnswers:'calculatorAnswers' };
  const out: Data = {};
  for (const k in map) if (params[k] && params[k].trim()) out[map[k]] = params[k].trim();
  // All calculator/quiz values prefill editable fields; unknown stays blank.
  const trackMap: Record<string, string> = { missed: 'missed-calls', voice: 'after-hours', reviews: 'reviews', quotes: 'quote-follow-up', crm: 'database-reactivation', speed: 'speed-to-lead' };
  const tracks = (params.tracks || params.biggestLeak || '').split(',').map((x) => trackMap[x.trim()] || x.trim()).filter(Boolean);
  if (tracks.length) out.servicesInterested = tracks.join(', ');
  const niche = (params.niche || '').trim();
  if (niche) {
    const known = TRADES.filter((t) => t !== 'Other' && niche.toLowerCase().includes(t.split(' ')[0].toLowerCase()));
    if (known.length) out.trade = known.join(', ');
    else { out.trade = 'Other'; out.tradeOther = niche; }
    out.servicesDo = niche;
  }
  if (params.jobValue && Number(params.jobValue) > 0)
    out.prices = 'Average job: $' + Number(params.jobValue).toLocaleString('en-US');
  return out;
}
export function progress(idx: number, total: number = STEPS.length) {
  return { step: Math.min(idx + 1, total), total, pct: Math.round(Math.min(idx + 1, total) / total * 100) };
}
