import { useEffect, useMemo, useRef, useState } from 'react';
import '../calculator/calculator.css';
import {
  INPUT_IDS,
  NICHE_SLUGS,
  PRESETS,
  PRICE,
  SEGMENT_DEFAULTS,
  SEGMENT_RANGES,
  TRACKS,
  TRACK_SLUGS,
  TRACK_TO_SLUG,
  DAYS_PER_MONTH,
  adsInsight,
  calculate,
  clampAdsMissed,
  clampInputs,
  count,
  effectiveTracks,
  includedTracks,
  money,
  pareto,
  resultsVisible,
  segmentFor,
} from '../calculator/math';
import { STR_OVERRIDES, fieldLabel, trackText } from '../calculator/nicheTerms';
import {
  BUSINESS_TYPE_GROUPS,
  bizTypeLabel,
  businessTypeBySlug,
  sanitizeBizType,
  searchBusinessTypes,
} from '../calculator/businessTypes';
import type { BusinessType, SelectedBizType } from '../calculator/businessTypes';
import { FIELDS } from '../calculator/fields';
import type { FieldDef } from '../calculator/fields';
import { buildSteps, hiddenFieldIds } from '../calculator/steps';
import { CurrencyInput, NumberInput, PhoneInput } from '../forms/FormattedInputs';
import { parseAmount } from '../forms/format';
import type { Step } from '../calculator/steps';
import type {
  BranchState,
  InputId,
  Inputs,
  Niche,
  QuizAnswer,
  Segment,
  Track,
} from '../calculator/math';

/**
 * Revenue Leak Calculator: React port of the live static
 * missed-call-calculator.html (adaptive picker, 6 tracks, size segment,
 * covered/no-list/no-leads branching, Pareto ranking, EN/ES, email-code gate
 * (Cloudflare Worker calc-verify, same as live HTML; lang sent for one-language
 * code email + lead_language/lang tag in HighLevel),
 * share/print). Math lives in ../calculator/math.ts and is unit tested.
 *
 * Parent integration: route this at /missed-call-calculator (public, gated)
 * and /calc with demo (no gate, everything on one page). Pass lang from the
 * site i18n layer; the header owns the EN/ES toggle (no in-page duplicate).
 * Query params quiz/size/crew/revenue/lang/niche are parsed on mount.
 * Demo is route-controlled only (/calc); ?demo=1 is ignored so the public
 * route can never bypass the email gate.
 * and win over props for the first render, matching the live page.
 *
 * Refresh / new visit starts fresh at step 1 with no result (Dec 16).
 * Answers persist in localStorage on this device only and are restored
 * only on explicit resume (?resume=1); in-page back/forward uses state.
 * Explicit query params win over the saved snapshot.
 * Gate name/email/phone and the unlocked flag are never persisted.
 * Demo (/calc) uses a separate storage key from the public calculator.
 */

export type CalcLang = 'en' | 'es';

export interface CalculatorPageProps {
  lang?: CalcLang;
  demo?: boolean;
  /** Deprecated: kept for route compatibility; the header toggle owns lang. */
  onLangChange?: (lang: CalcLang) => void;
}


const BOOKING_URL = 'https://lobsangsolutions.com/discovery-call';
const CALC_URL = 'https://lobsangsolutions.com/missed-call-calculator';
// Same Worker as live HTML gate. CORS allows lobsangsolutions.com only,
// so code send/verify works on the production domain, not workers.dev preview.
const VERIFY_API = 'https://calc-verify.long-snow-aaab.workers.dev';

const TRACK_INFO: Record<
  Track,
  { label: Record<CalcLang, string>; desc: Record<CalcLang, string>; why: Record<CalcLang, string>; quiz: Record<CalcLang, string> }
> = {
  missed: {
    label: { en: 'Missed calls', es: 'Llamadas perdidas' },
    desc: { en: 'Calls you cannot answer on a job, texted back in under a minute.', es: 'Llamadas que no puede contestar en un trabajo, respondidas por mensaje en menos de un minuto.' },
    why: { en: 'Every missed call is a job handed to the next shop. Text back in under a minute is the fastest fix.', es: 'Cada llamada perdida es un trabajo para el siguiente negocio. Responder por mensaje en menos de un minuto es la solución más rápida.' },
    quiz: { en: 'Do you already have missed-call text back?', es: '¿Ya tiene respuesta por mensaje a llamadas perdidas?' },
  },
  voice: {
    label: { en: 'After-hours answering', es: 'Fuera de horario' },
    desc: { en: 'Evening and weekend callers get an answer and a booking.', es: 'Quienes llaman en la noche y fines de semana reciben respuesta y reserva.' },
    why: { en: 'After-hours callers book with whoever answers. Your assistant answers all night.', es: 'Fuera de horario, el cliente reserva con quien conteste. Su asistente contesta toda la noche.' },
    quiz: { en: 'Do you already have after-hours answering?', es: '¿Ya tiene quien conteste fuera de horario?' },
  },
  reviews: {
    label: { en: 'Reviews', es: 'Reseñas' },
    desc: { en: 'Happy customers get asked for a Google review for you.', es: 'A sus clientes contentos se les pide una reseña en Google por usted.' },
    why: { en: 'More recent reviews win the Google click before price is even compared.', es: 'Más reseñas recientes ganan el clic en Google antes de comparar precios.' },
    quiz: { en: 'Do reviews get asked for automatically?', es: '¿Se piden las reseñas automáticamente?' },
  },
  quotes: {
    label: { en: 'Quote follow up', es: 'Seguimiento de cotizaciones' },
    desc: { en: 'Open quotes and old leads get steady follow up until yes or no.', es: 'Cotizaciones abiertas y clientes anteriores reciben seguimiento constante hasta el sí o el no.' },
    why: { en: 'Quotes you already sent are paid-for work sitting open. Steady follow up closes more of them.', es: 'Las cotizaciones que ya envió son trabajo pagado esperando. El seguimiento constante cierra más.' },
    quiz: { en: 'Do quotes and old leads get steady follow up?', es: '¿Las cotizaciones y clientes anteriores reciben seguimiento constante?' },
  },
  crm: {
    label: { en: 'Database reactivation', es: 'Reactivación de su base de datos' },
    desc: { en: 'Old customers and leads get one friendly offer.', es: 'Clientes y contactos anteriores reciben una oferta amable.' },
    why: { en: 'Old customers already trust you. One friendly offer brings jobs back with no ad spend.', es: 'Sus clientes anteriores ya confían en usted. Una oferta amable trae trabajos sin gasto en anuncios.' },
    quiz: { en: 'Have you worked your old customers and leads list (database reactivation)?', es: '¿Ya trabajó su lista de clientes y contactos anteriores (reactivación de su base de datos)?' },
  },
  speed: {
    label: { en: 'Speed to lead and ads capture', es: 'Respuesta rápida y anuncios' },
    desc: { en: 'New website, Google and ad leads get a reply in under a minute.', es: 'Clientes nuevos del sitio web, Google y anuncios reciben respuesta en menos de un minuto.' },
    why: { en: 'The first shop to reply usually gets the job. Under a minute beats hours later.', es: 'El primer negocio que responde suele quedarse con el trabajo. Menos de un minuto gana a horas después.' },
    quiz: { en: 'Do new website and Google leads get a reply in under a minute?', es: '¿Los clientes nuevos del sitio web y Google reciben respuesta en menos de un minuto?' },
  },
};


const STR = {
  en: {
    title: 'Where is your shop leaking revenue?',
    lede: 'Pick one track, or pick a few. We only ask about what you pick. Your assistant plugs the leaks for you, starting with a free 30 day pilot.',
    pickTitle: 'What do you want to check?',
    pickHelp: 'Pick one, or pick a few. Then one question at a time. No long form.',
    everything: 'Show me everything / biggest leak',
    pickError: 'Pick at least one to check.',
    sizeTitle: 'How big is your shop? (Optional)',
    crewTitle: 'How many people are on your crew, including you? (Optional)',
    revenueTitle: 'What is your monthly revenue? (Optional)',
    optionalSkip: 'Optional. Tap Skip to skip.',
    missedClamp: 'Missed calls cannot be more than your calls per day, so we cap them at your calls per day. A month counts as 30 days.',
    ahClamp: 'After-hours calls cannot be more than your calls per day, so we cap them there.',
    maxLabel: 'Max',
    adsMissedMax: (n: string) => `Missed leads cannot be more than your ${n} leads, so we cap them there.`,
    sizeHelp: 'This only sets sensible ranges and defaults. A solo handyman and a large crew should not get the same questions or numbers. You can change every number.',
    crew: 'Crew size, including you', justMe: 'Just me',
    revenue: 'Monthly revenue, optional', under10k: 'Under $10k', over50k: 'Over $50k', preferNot: 'Prefer not to say',
    whoSmall: 'When you are on a job, who answers the phone?',
    whoNobody: 'Nobody, it rings out', whoMe: 'Me, when I can', whoSoftware: 'Software / transcript only', whoHelper: 'Family or helper',
    whoLarge: 'Bigger shop check: how do calls and leads get handled today?',
    whoOffice: 'Office / dispatcher', whoOverflow: 'Office, but overflow is missed',
    whoSoftwareLarge: 'Software, no human follow up', whoNone: 'No clear owner',
    locations: 'How many locations or crews?',
    nicheTitle: 'Pick your type of business',
    bizSearchLabel: 'Search business types',
    bizSearchPlaceholder: 'Search: HVAC, chiropractor, salon...',
    bizSearchHelp: 'Search, or pick from the list. Tap one to continue.',
    bizUseCustom: (typed: string) => `Use "${typed}"`,
    bizResults: (n: number) => `${n} business type${n === 1 ? '' : 's'}`,
    nicheDefaultsNote: 'Starting numbers are editable examples only, not industry statistics. Change every number to yours.',
    quizTitle: 'Quick check: where is your biggest leak?',
    quizHelp: 'Answer fast. If you already have a system and it works well, we mark it covered and push it down the list. The result ranks every leak by size, so you start with the low-hanging fruit.',
    qNo: 'No', qWeak: 'Yes, but not working well', qCovered: 'Yes, and it works well',
    coveredBadge: 'Covered, lower priority',
    adsTitle: 'Your ads and leads',
    adsSpend: 'How much do you spend on ads per month?', adsLeads: 'How many leads per month do you get from ads and Google?',
    adsMissed: 'How many of those leads do you think you miss each month?',
    adsCapture: 'Are leads captured, followed up and booked, or falling through?',
    adsPick: 'Pick one', adsWell: 'We capture and follow up well', adsSome: 'Some fall through',
    adsMany: 'Many fall through, no real follow up or booking system', adsNone: 'We do not run ads',
    back: 'Back', continueLabel: 'Continue', skip: 'Skip',
    savedNote: 'Refreshing this page starts the calculator over from step 1.',
    startOver: 'Start over',
    stepOf: (a: number, b: number) => `Step ${a} of ${b}`,
    pickStep: 'Pick what you want to check',
    missedMonth: 'Or missed calls per month',
    missedMonthHelp: 'Use whichever you know. Changing one updates the other. A month counts as 30 days, so 65 missed calls a month is a little over 2 a day.',
    grossNote: 'Gross is calls times job value. Leak applies your close rate. Recovered applies your recovery rate. All three are shown separately after the email step.',
    noMissed: 'No missed calls, so no leak here. We skip close and recovery questions.',
    noAfter: 'No after-hours calls, so we skip the rest of this section.',
    noJobs: 'No finished jobs yet, so reviews cannot grow yet. We skip the rest.',
    revFlat: 'Your target does not beat your current review rate, so we count zero extra review revenue. Raise the target if automatic texts would help.',
    revNote: 'Estimate only. More recent reviews help you get picked on Google, but the extra calls number is yours to set. Keep it low and judge the pilot by real calls.',
    voiceNote: 'Left out of the total when you check everything, so the same call is not counted twice. It counts when you pick it on its own or mark it not working well.',
    noQuotes: 'No open quotes, so we skip the rest.',
    lowQuotes: 'Few quotes: we use your value and close rate, with the follow-up lift as a labelled estimate. No more questions here.',
    quotesNote: 'Estimate only. Follow up texts and emails go out for you until the customer says yes or no. Old quotes and old leads can be worked the same way.',
    speedGate: 'Do you get website, Google or ad leads?',
    yes: 'Yes', noPhone: 'No, mostly phone calls',
    noOnline: 'No online leads, so speed to lead is not your leak. Your phone matters more.',
    noLeads: 'No online leads this month, so we skip the rest.',
    fastReply: 'You already reply fast. The under-a-minute lift is scaled down by your current reply time.',
    speedNote: 'Estimate only. The first shop to reply usually gets the job. Your assistant replies right away, day or night, and books the call.',
    crmGate: 'Do you have a list of old customers or leads?',
    noListYet: 'No list yet', notSure: 'Not sure',
    noList: 'No old list yet, so reactivation cannot work yet. Start with missed calls, where work is already coming in.',
    noOld: 'Your list is zero, so we skip the rest.',
    crmNote: 'Estimate only. One friendly text or email offer to people who already know you. No ad spend. In the total, the one time revenue is spread over 12 months and repeat revenue is added monthly, so nothing is counted twice.',
    switchMissed: 'Check missed calls instead',
    rows: {
      callsMonth: 'Calls per month', gross: 'Gross job value at risk', jobsLost: 'Jobs lost',
      leak: 'Revenue leaking', recovers: 'Your assistant recovers',
      reviewsNow: 'New reviews now', reviewsTarget: 'New reviews with automation',
      extraJobs: 'Extra jobs (estimate)', extraRevenue: 'Extra revenue (estimate)',
      wonNow: 'Won now', bookings: 'Jobs booked from your database (estimate)',
      oneTime: 'One time revenue (estimate)', monthlyRepeat: 'Monthly revenue if they repeat (estimate)',
      counted: 'Counted in total, per month',
    },
    gateTitle: 'Get your free missed-call report',
    gateTeaser: 'Your number is ready. Enter your name, business and email to see the full breakdown.',
    gateUnlocks: ['Your total leak and what you could win back', 'Your biggest leak first, ranked 80/20', 'Your recommended next step and break-even'], 
    trackTeaser: 'Your number for this section is ready at the end. Enter your name, business and email there to see the full breakdown.',
    gateIntro: 'Your result is ready. Enter your name, business name and email, and we email you a 6 digit code. Enter the code to unlock the full breakdown by section. Phone is optional.',
    gateName: 'Your name', gateBusiness: 'Business name', gateEmail: 'Your email', gatePhone: 'Phone (optional)',
    gateBtn: 'Email me a code to unlock',
    gateError: 'Please add your name, business name and a valid email. Phone is optional.',
    gateHonest: 'We use your email only to follow up on your numbers. No spam.',
    gateCode: '6 digit code', gateVerifyBtn: 'Unlock my breakdown', gateResend: "Didn't get it? Send a new code",
    gateSending: 'Sending your code...', gateChecking: 'Checking your code...',
    gateCodeSent: 'Code sent. Enter it below. It expires in 10 minutes.',
    gateCodeError: 'Enter the 6 digit code from your email.',
    gateSendFail: 'Could not send the code. Check the email and try again.',
    gateVerifyFail: 'That code did not match. Try again.',
    gateNetFail: 'Could not reach the verification service. Try again in a minute.',
    resultTitle: 'Your total leak', reportEyebrow: 'Your free Revenue Leak Report', breakdownTitle: 'Where the money is leaking', mathTitle: 'The math, plain and simple', shareToggle: 'Copy or share your summary',
    yearLabel: 'a year your assistant could help win back, from the sections ticked on',
    losing: 'What you are losing', gaining: 'What you could gain', perMo: '/ mo', recoveredMo: '/ mo recovered',
    couldWinBack: 'Could win back', assistant: 'Your assistant',
    pilotHint: 'Free 30 day pilot, then $495 a month',
    netGain: 'Net gain', netHint: 'Won back minus $495',
    netYear: 'Net gain, first year', netYearHint: 'Pilot month is free',
    segment: 'Your segment',
    segSmall: 'Small shop', segGrowing: 'Growing shop', segLarge: 'Large shop', segUnknown: 'Size not set',
    nextStep: 'Recommended next step',
    recStrong: 'Likely strong fit: start the free 30 day pilot and judge it by real booked jobs.',
    recPilot: 'Worth testing: the free pilot should prove booked jobs before you pay $495 a month.',
    recCaution: 'Caution: at these numbers, $495 a month may not pay for itself. Use the free pilot and do not continue if it does not book real work.',
    recZero: 'No leak in what you checked. Do not pay to fix what already works. Try another track or talk to us.',
    whoNobodyNote: ' Nobody answers today: that is the first leak your assistant plugs.',
    whoSoftwareNote: ' A transcript is not a booking: your assistant answers, texts back and books.',
    whoOverflowNote: ' Overflow is the leak: your assistant takes only what the office misses.',
    whoOfficeNote: ' With an office, value is after-hours, overflow and follow-up.',
    otherLeaks: 'Other leaks worth checking:', check: 'Check',
    breakEven: (jobs: number, value: string) => `Break-even: save ${jobs} job${jobs === 1 ? '' : 's'} a month at ${value} to cover $495.`,
    breakEvenCalls: (calls: number, entered: string) => ` That is about ${calls} missed calls a month at your close and recovery rates; you entered ${entered} a month.`,
    breakEvenZero: ' Caution: with close or recovery at zero, missed calls cannot cover $495 under these assumptions.',
    breakEvenCaution: (jobs: string) => ` Caution: at these assumptions you recover about ${jobs} jobs a month, so $495 may not pay for itself from missed calls alone. Judge the free pilot by real booked jobs.`,
    estimateOnly: ' Estimate only.',
    paretoTitle: '80/20: your biggest leak first',
    paretoHelp: 'A few leaks make most of the money. Fix the top one first, then work down.',
    startHere: 'Highest saving · Recommended',
    ofTotal: 'of your total leak',
    pctCum: (p: number, c: number) => `${p}% of ticked total, cumulative ${c}%`,
    paretoOne: 'This is your only ticked leak, so it is 100% of the money.',
    paretoTop: (n: number, total: number, cum: number) => `The top ${n} of ${total} leaks make about ${cum}% of the money.`,
    coveredList: 'Already covered, lower priority:',
    excludedNote: 'After-hours and speed to lead are left out of this total so the same job is not counted twice.',
    book: 'Book free setup', startPilot: 'Get started', startPilotNote: 'Begin saving right away. Free 30 days, $0 setup, no card. Get started and we activate your pilot, or book a free setup call first.',
    pilotBox: 'Free 30-day pilot. $0 setup. No cost to start.',
    pilotBoxText: 'Your assistant answers every call, texts customers back within a minute, asks happy customers for reviews, and follows up on quotes. After the pilot it is $495 a month. Judge it by booked jobs, not promises.',
    note: 'These are estimates based on the numbers you enter, not a promise of results. Defaults are set low on purpose. A month counts as 30 days.',
    summaryLabel: 'Your results summary',
    copySummary: 'Copy summary', copied: 'Copied',
    share: 'Share', shareEmail: 'Share by email', shareText: 'Share by text',
    copyLink: 'Copy link', linkCopied: 'Link copied',
    pdf: 'Download PDF result',
    shareHelp: 'Send your numbers to a partner, manager or yourself. Download PDF opens a clean one page result. Choose Save as PDF in the print window.',
    summaryTitle: 'Revenue leak estimate',
    summaryFor: 'for',
    tracksChecked: 'Tracks checked', businessType: 'Business type',
    seeCalc: 'See the calculator', bookFree: 'Book your free setup',
    printFoot: 'Estimates based on the numbers entered, not a promise of results. Lobsang Solutions LLC, 1005 Congress Avenue, Suite 925, Austin, TX.',
    demoNote: 'Demo mode. Breakdown unlocked.',
  },
  es: {
    title: '¿Dónde está perdiendo ingresos su negocio?',
    lede: 'Elija una opción, o varias. Solo preguntamos sobre lo que elija. Su asistente tapa esas fugas por usted, empezando con una prueba gratuita de 30 días.',
    pickTitle: '¿Qué quiere revisar?',
    pickHelp: 'Elija una, o varias. Luego, una pregunta a la vez. Sin formularios largos.',
    everything: 'Mostrar todo / la mayor fuga',
    pickError: 'Elija al menos una opción, o toque Mostrar todo.',
    sizeTitle: '¿Qué tamaño tiene su negocio? (Opcional)',
    crewTitle: '¿Cuántas personas hay en su equipo, incluyéndolo a usted? (Opcional)',
    revenueTitle: '¿Cuáles son sus ingresos mensuales? (Opcional)',
    optionalSkip: 'Opcional. Toque Omitir para saltar.',
    missedClamp: 'Las llamadas perdidas no pueden ser más que sus llamadas por día, así que las limitamos a sus llamadas por día. Un mes cuenta como 30 días.',
    ahClamp: 'Las llamadas fuera de horario no pueden ser más que sus llamadas por día, así que las limitamos a ese número.',
    maxLabel: 'Máx.',
    adsMissedMax: (n: string) => `Los clientes perdidos no pueden ser más que sus ${n} clientes, así que los limitamos a ese número.`,
    sizeHelp: 'Esto solo ajusta rangos y valores sensatos. Un trabajador solo y un equipo grande no deben recibir las mismas preguntas ni números. Puede cambiar cada número.',
    crew: 'Tamaño del equipo, incluyéndolo a usted', justMe: 'Solo yo',
    revenue: 'Ingresos mensuales, opcional', under10k: 'Menos de $10k', over50k: 'Más de $50k', preferNot: 'Prefiero no decir',
    whoSmall: 'Cuando está en un trabajo, ¿quién contesta el teléfono?',
    whoNobody: 'Nadie, suena sin respuesta', whoMe: 'Yo, cuando puedo', whoSoftware: 'Software / solo transcripción', whoHelper: 'Familia o ayudante',
    whoLarge: 'Negocio más grande: ¿cómo se manejan hoy llamadas y contactos?',
    whoOffice: 'Oficina / despachador', whoOverflow: 'Oficina, pero se pierden llamadas extra',
    whoSoftwareLarge: 'Software, sin seguimiento humano', whoNone: 'Sin responsable claro',
    locations: '¿Cuántas ubicaciones o equipos tiene?',
    nicheTitle: 'Elija su tipo de negocio',
    bizSearchLabel: 'Buscar tipos de negocio',
    bizSearchPlaceholder: 'Buscar: plomería, quiropráctico, salón...',
    bizSearchHelp: 'Busque, o elija de la lista. Toque uno para continuar.',
    bizUseCustom: (typed: string) => `Usar "${typed}"`,
    bizResults: (n: number) => `${n} tipo${n === 1 ? '' : 's'} de negocio`,
    nicheDefaultsNote: 'Los números iniciales son solo ejemplos editables, no estadísticas del sector. Cambie cada número por el suyo.',
    quizTitle: 'Revisión rápida: ¿dónde está su mayor fuga?',
    quizHelp: 'Responda rápido. Si ya tiene un sistema y funciona bien, lo marcamos como cubierto y baja en la lista. El resultado ordena cada fuga por tamaño, para empezar con lo más fácil y rentable.',
    qNo: 'No', qWeak: 'Sí, pero no funciona bien', qCovered: 'Sí, y funciona bien',
    coveredBadge: 'Ya cubierto, menor prioridad',
    adsTitle: 'Sus anuncios y clientes potenciales',
    adsSpend: '¿Cuánto gasta en anuncios por mes?', adsLeads: '¿Cuántos contactos por mes recibe de anuncios y Google?',
    adsMissed: '¿Cuántos de esos clientes cree que pierde cada mes?',
    adsCapture: '¿Los clientes se capturan, reciben seguimiento y reservan, o se pierden?',
    adsPick: 'Elija uno', adsWell: 'Capturamos y damos seguimiento bien', adsSome: 'Algunos se pierden',
    adsMany: 'Muchos se pierden, sin sistema real de seguimiento o reservas', adsNone: 'No usamos anuncios',
    back: 'Atrás', continueLabel: 'Continuar', skip: 'Omitir',
    savedNote: 'Al actualizar esta página, la calculadora vuelve a empezar desde el paso 1.',
    startOver: 'Empezar de nuevo',
    stepOf: (a: number, b: number) => `Paso ${a} de ${b}`,
    pickStep: 'Elija qué quiere revisar',
    missedMonth: 'O llamadas perdidas por mes',
    missedMonthHelp: 'Use el que sepa. Al cambiar uno se actualiza el otro. Un mes cuenta como 30 días, así que 65 llamadas perdidas al mes son poco más de 2 al día.',
    grossNote: 'Bruto es llamadas por valor del trabajo. Fuga aplica su porcentaje de cierre. Recuperado aplica su porcentaje de recuperación. Los tres se muestran por separado después del paso del correo.',
    noMissed: 'Sin llamadas perdidas, no hay fuga aquí. Saltamos cierre y recuperación.',
    noAfter: 'Sin llamadas fuera de horario, saltamos el resto de esta sección.',
    noJobs: 'Sin trabajos terminados, las reseñas no pueden crecer todavía. Saltamos el resto.',
    revFlat: 'Su meta no supera su nivel actual, así que contamos cero ingreso extra por reseñas. Suba la meta si los textos automáticos ayudarían.',
    revNote: 'Solo es un estimado. Más reseñas recientes ayudan a que lo elijan en Google, pero el número de llamadas extra lo pone usted. Manténgalo bajo y juzgue la prueba por las llamadas reales.',
    voiceNote: 'Queda fuera del total cuando revisa todo, para no contar la misma llamada dos veces. Cuenta cuando lo elige solo o marca que no funciona bien.',
    noQuotes: 'Sin cotizaciones abiertas, saltamos el resto.',
    lowQuotes: 'Pocas cotizaciones: usamos su valor y cierre, con el aumento por seguimiento ya incluido como estimado. No le hacemos más preguntas aquí.',
    quotesNote: 'Solo es un estimado. Los mensajes y correos de seguimiento salen por usted hasta que el cliente diga sí o no. Las cotizaciones y clientes anteriores se pueden trabajar igual.',
    speedGate: '¿Recibe contactos de su sitio web, Google o anuncios?',
    yes: 'Sí', noPhone: 'No, casi todo por teléfono',
    noOnline: 'Sin contactos en línea, la respuesta rápida no es su fuga. Su teléfono importa más.',
    noLeads: 'Sin contactos en línea este mes, saltamos el resto.',
    fastReply: 'Ya responde rápido. El aumento por responder en menos de un minuto se reduce según su tiempo actual.',
    speedNote: 'Solo es un estimado. El primer negocio que responde suele quedarse con el trabajo. Su asistente responde de inmediato, de día o de noche, y reserva la llamada.',
    crmGate: '¿Tiene una lista de clientes o contactos anteriores?',
    noListYet: 'Todavía no', notSure: 'No estoy seguro',
    noList: 'Sin lista anterior, la reactivación no puede funcionar todavía. Empiece por llamadas perdidas, donde el trabajo ya está llegando.',
    noOld: 'Su lista está en cero, así que saltamos el resto.',
    crmNote: 'Solo es un estimado. Una oferta amable por mensaje o correo a personas que ya lo conocen. Sin gasto en anuncios. En el total, el ingreso único se reparte en 12 meses y el ingreso repetido se suma cada mes, para no contar nada dos veces.',
    switchMissed: 'Revisar llamadas perdidas en su lugar',
    rows: {
      callsMonth: 'Llamadas por mes', gross: 'Valor bruto en riesgo', jobsLost: 'Trabajos perdidos',
      leak: 'Ingresos que se pierden', recovers: 'Su asistente recupera',
      reviewsNow: 'Reseñas nuevas hoy', reviewsTarget: 'Reseñas nuevas con automatización',
      extraJobs: 'Trabajos extra (estimado)', extraRevenue: 'Ingresos extra (estimado)',
      wonNow: 'Ganados hoy', bookings: 'Trabajos reservados de su base de datos (estimado)',
      oneTime: 'Ingreso único (estimado)', monthlyRepeat: 'Ingreso mensual si repiten (estimado)',
      counted: 'Contado en el total, por mes',
    },
    gateTitle: 'Vea su detalle completo',
    gateTeaser: 'Su número está listo. Escriba su nombre, su negocio y su correo para ver el detalle completo.',
    gateUnlocks: ['Su pérdida total y lo que podría recuperar', 'Su mayor fuga primero, ordenada 80/20', 'Su siguiente paso recomendado y punto de equilibrio'],
    trackTeaser: 'Su número de esta sección está listo al final. Escriba su nombre, su negocio y su correo allí para ver el detalle completo.',
    gateIntro: 'Su resultado está listo. Escriba su nombre, el nombre de su negocio y su correo, y le enviamos un código de 6 dígitos. Escriba el código para desbloquear el detalle completo por sección. El teléfono es opcional.',
    gateName: 'Su nombre', gateBusiness: 'Nombre de su negocio', gateEmail: 'Su correo', gatePhone: 'Teléfono (opcional)',
    gateBtn: 'Enviarme un código para desbloquear',
    gateError: 'Agregue su nombre, nombre de su negocio y un correo válido. El teléfono es opcional.',
    gateHonest: 'Usamos su correo solo para dar seguimiento a sus números. Sin spam.',
    gateCode: 'Código de 6 dígitos', gateVerifyBtn: 'Desbloquear mi detalle', gateResend: '¿No lo recibió? Enviar un código nuevo',
    gateSending: 'Enviando su código...', gateChecking: 'Revisando su código...',
    gateCodeSent: 'Código enviado. Escríbalo abajo. Vence en 10 minutos.',
    gateCodeError: 'Escriba el código de 6 dígitos de su correo.',
    gateSendFail: 'No se pudo enviar el código. Revise el correo e inténtelo de nuevo.',
    gateVerifyFail: 'Ese código no coincide. Inténtelo de nuevo.',
    gateNetFail: 'No se pudo contactar el servicio de verificación. Inténtelo en un minuto.',
    resultTitle: 'Su pérdida total', reportEyebrow: 'Su informe gratuito de ingresos perdidos', breakdownTitle: 'Dónde se está perdiendo el dinero', mathTitle: 'Las cuentas, claras y simples', shareToggle: 'Copiar o compartir su resumen',
    yearLabel: 'al año que su asistente podría ayudarle a recuperar, de las secciones marcadas',
    losing: 'Lo que pierde', gaining: 'Lo que podría ganar', perMo: '/ mes', recoveredMo: '/ mes recuperado',
    couldWinBack: 'Podría recuperar', assistant: 'Su asistente',
    pilotHint: 'Prueba gratuita de 30 días, luego $495 al mes',
    netGain: 'Ganancia neta', netHint: 'Recuperado menos $495',
    netYear: 'Ganancia neta, primer año', netYearHint: 'El mes de prueba es gratis',
    segment: 'Su segmento',
    segSmall: 'Negocio pequeño', segGrowing: 'Negocio en crecimiento', segLarge: 'Negocio grande', segUnknown: 'Tamaño no indicado',
    nextStep: 'Siguiente paso recomendado',
    recStrong: 'Buen ajuste probable: empiece con la prueba gratuita de 30 días y mida trabajos reservados reales.',
    recPilot: 'Vale la pena probar: la prueba gratuita debe demostrar trabajos reservados antes de pagar $495 al mes.',
    recCaution: 'Precaución: con estos números, $495 al mes puede no pagarse solo. Use la prueba gratuita y no continúe si no reserva trabajo real.',
    recZero: 'Sin fuga en lo que revisó. No pague por arreglar lo que ya funciona. Pruebe otra opción o hable con nosotros.',
    whoNobodyNote: ' Nadie contesta hoy: esa es la fuga principal que su asistente tapa primero.',
    whoSoftwareNote: ' Una transcripción no es una reserva: su asistente contesta, responde por texto y reserva.',
    whoOverflowNote: ' El desbordamiento es la fuga: su asistente toma solo lo que la oficina pierde.',
    whoOfficeNote: ' Con oficina, el valor está en fuera de horario, desbordamiento y seguimiento.',
    otherLeaks: 'Otras fugas que vale revisar:', check: 'Revisar',
    breakEven: (jobs: number, value: string) => `Punto de equilibrio: salve ${jobs} trabajo${jobs === 1 ? '' : 's'} al mes a ${value} para cubrir $495.`,
    breakEvenCalls: (calls: number, entered: string) => ` Eso es unas ${calls} llamadas perdidas al mes con sus tasas de cierre y recuperación; usted puso ${entered} al mes.`,
    breakEvenZero: ' Precaución: con cierre o recuperación en cero, las llamadas perdidas no cubren $495 con estos supuestos.',
    breakEvenCaution: (jobs: string) => ` Precaución: con estos supuestos recupera unos ${jobs} trabajos al mes, así que $495 puede no pagarse solo con llamadas perdidas. Juzgue la prueba gratuita por trabajos reservados reales.`,
    estimateOnly: ' Solo es un estimado.',
    paretoTitle: '80/20: su mayor fuga primero',
    paretoHelp: 'Unas pocas fugas hacen la mayor parte del dinero. Arregle la primera y siga bajando.',
    startHere: 'Mayor ahorro · Recomendado',
    ofTotal: 'de su fuga total',
    pctCum: (p: number, c: number) => `${p}% del total marcado, acumulado ${c}%`,
    paretoOne: 'Es su única fuga marcada, así que es el 100% del dinero.',
    paretoTop: (n: number, total: number, cum: number) => `Las ${n} mayores de ${total} fugas hacen cerca del ${cum}% del dinero.`,
    coveredList: 'Ya cubierto, menor prioridad:',
    excludedNote: 'Fuera de horario y respuesta rápida quedan fuera de este total para no contar el mismo trabajo dos veces.',
    book: 'Reservar configuración gratuita', startPilot: 'Empezar ahora', startPilotNote: 'Empiece a ahorrar de inmediato. 30 días gratis, $0 de instalación, sin tarjeta. Toque Empezar ahora y activamos su piloto, o reserve primero una llamada gratuita de configuración.',
    pilotBox: 'Prueba gratuita de 30 días. $0 de instalación.',
    pilotBoxText: 'Su asistente contesta cada llamada, responde a los clientes por mensaje en menos de un minuto, pide reseñas a clientes contentos y da seguimiento a cotizaciones. Después de la prueba cuesta $495 al mes. Júzguelo por trabajos reservados, no por promesas.',
    note: 'Son estimados según los números que usted escriba, no una promesa de resultados. Los valores iniciales son bajos a propósito. Un mes cuenta como 30 días.',
    summaryLabel: 'Resumen de sus resultados',
    copySummary: 'Copiar resumen', copied: 'Copiado',
    share: 'Compartir', shareEmail: 'Compartir por correo', shareText: 'Compartir por mensaje',
    copyLink: 'Copiar enlace', linkCopied: 'Enlace copiado',
    pdf: 'Descargar resultado en PDF',
    shareHelp: 'Envíe sus números a un socio, gerente o a usted mismo. Descargar PDF abre un resultado limpio de una página. Elija Guardar como PDF en la ventana de impresión.',
    summaryTitle: 'Estimado de ingresos perdidos',
    summaryFor: 'para',
    tracksChecked: 'Opciones revisadas', businessType: 'Tipo de negocio',
    seeCalc: 'Ver la calculadora', bookFree: 'Reserve su configuración gratuita',
    printFoot: 'Estimados según los números escritos, no una promesa de resultados. Lobsang Solutions LLC, 1005 Congress Avenue, Suite 925, Austin, TX.',
    demoNote: 'Modo de demostración. Detalle desbloqueado.',
  },
} as const;

interface InitialState {
  lang: CalcLang | null;
  niche: Niche;
  /** Specific business type from ?niche=<slug>, when it names one. */
  bizType: SelectedBizType | null;
  selected: Track[];
  crew: string;
  revenue: string;
  /** Which fields the URL set explicitly; those win over saved answers. */
  hasNiche: boolean;
  hasSelected: boolean;
  hasCrew: boolean;
  hasRevenue: boolean;
  /** Explicit resume (?resume=1): restore saved answers instead of fresh start. */
  resume: boolean;
}

function parseQuery(): InitialState {
  const out: InitialState = {
    lang: null, niche: 'home', bizType: null, selected: [], crew: '', revenue: '',
    hasNiche: false, hasSelected: false, hasCrew: false, hasRevenue: false, resume: false,
  };
  if (typeof window === 'undefined') return out;
  const qs = new URLSearchParams(window.location.search);
  out.resume = qs.get('resume') === '1';
  const lang = (qs.get('lang') || '').toLowerCase();
  if (lang === 'es' || lang === 'en') out.lang = lang;
  // Deliberately ignore ?demo: demo mode comes only from the /calc route prop.
  const nicheParam = (qs.get('niche') || '').toLowerCase();
  const bizParam = businessTypeBySlug(nicheParam);
  if (bizParam) {
    out.niche = bizParam.preset;
    out.bizType = { slug: bizParam.slug, en: bizParam.en, es: bizParam.es };
    out.hasNiche = true;
  } else {
    const nicheSlug = NICHE_SLUGS[nicheParam];
    if (nicheSlug) { out.niche = nicheSlug; out.hasNiche = true; }
  }
  const quiz = (qs.get('quiz') || '').toLowerCase();
  if (quiz === 'everything' || quiz === 'all') out.selected = [...TRACKS];
  else if (quiz) {
    out.selected = TRACKS.filter((k) =>
      quiz.split(',').map((s) => TRACK_SLUGS[s.trim()]).includes(k),
    );
  }
  out.hasSelected = out.selected.length > 0;
  out.crew = qs.get('crew') || '';
  out.hasCrew = out.crew !== '';
  out.revenue = qs.get('revenue') || '';
  out.hasRevenue = out.revenue !== '';
  const size = (qs.get('size') || '').toLowerCase();
  if (!out.crew && (size === 'small' || size === 'growing' || size === 'large')) {
    out.crew = size === 'large' ? '10+' : size === 'growing' ? '4-9' : 'solo';
    out.hasCrew = true;
  }
  return out;
}

/** Segment defaults applied over a preset, untouched fields only (live). */
function withSegmentDefaults(base: Inputs, segment: Segment, touched: Set<InputId>): Inputs {
  if (segment === 'unknown') return base;
  const next = { ...base };
  for (const [id, val] of Object.entries(SEGMENT_DEFAULTS[segment])) {
    if (val !== undefined && !touched.has(id as InputId)) next[id as InputId] = val;
  }
  return next;
}

/* ---- persistence: answers + step in localStorage, restored only on ?resume=1 ---- */

interface CalcSnapshot {
  niche: Niche;
  bizType: SelectedBizType | null;
  selected: Track[];
  crew: string;
  revenue: string;
  who: string;
  whoLarge: string;
  locations: string;
  inputs: Inputs;
  touched: InputId[];
  quiz: Partial<Record<Track, QuizAnswer>>;
  branch: BranchState;
  ads: { spend: string; leads: string; missed: string };
  stepIdx: number;
}

function storageKey(demo: boolean): string {
  return demo ? 'lobsang-calculator-v1-demo' : 'lobsang-calculator-v1';
}

function pickAllowed(value: unknown, allowed: readonly string[]): string {
  return typeof value === 'string' && allowed.includes(value) ? value : '';
}

/** Read and validate the saved snapshot; anything unexpected is dropped. */
function loadSnapshot(demo: boolean): CalcSnapshot | null {
  if (typeof window === 'undefined') return null;
  let raw: string | null;
  try {
    raw = window.localStorage.getItem(storageKey(demo));
  } catch {
    return null;
  }
  if (!raw) return null;
  let data: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    data = parsed as Record<string, unknown>;
  } catch {
    return null;
  }
  const niche = (Object.keys(PRESETS) as Niche[]).includes(data.niche as Niche)
    ? (data.niche as Niche)
    : 'home';
  const savedSelected = Array.isArray(data.selected) ? data.selected : [];
  const selected = TRACKS.filter((k) => savedSelected.includes(k));
  const savedInputs = (data.inputs && typeof data.inputs === 'object'
    ? data.inputs
    : {}) as Record<string, unknown>;
  const inputs = { ...PRESETS[niche].vals };
  for (const id of INPUT_IDS) {
    const v = savedInputs[id];
    if (typeof v === 'number' && Number.isFinite(v) && v >= 0) {
      inputs[id] = Math.min(v, 10000000);
    }
  }
  const savedTouched = Array.isArray(data.touched) ? data.touched : [];
  const touched = INPUT_IDS.filter((id) => savedTouched.includes(id));
  const savedQuiz = (data.quiz && typeof data.quiz === 'object'
    ? data.quiz
    : {}) as Record<string, unknown>;
  const quiz: Partial<Record<Track, QuizAnswer>> = {};
  for (const k of TRACKS) {
    const a = pickAllowed(savedQuiz[k], ['no', 'weak', 'covered']);
    if (a) quiz[k] = a as QuizAnswer;
  }
  const savedBranch = (data.branch && typeof data.branch === 'object'
    ? data.branch
    : {}) as Record<string, unknown>;
  const branch: BranchState = {
    crmHasList: pickAllowed(savedBranch.crmHasList, ['yes', 'no', 'unsure']) as BranchState['crmHasList'],
    speedHasLeads: pickAllowed(savedBranch.speedHasLeads, ['yes', 'no']) as BranchState['speedHasLeads'],
    adsCapture: pickAllowed(savedBranch.adsCapture, ['well', 'some', 'many', 'none']) as BranchState['adsCapture'],
  };
  const savedAds = (data.ads && typeof data.ads === 'object'
    ? data.ads
    : {}) as Record<string, unknown>;
  const adsField = (v: unknown): string =>
    typeof v === 'string' && v.length <= 12 && /^[0-9]*\.?[0-9]*$/.test(v) ? v : '';
  const ads = {
    spend: adsField(savedAds.spend),
    leads: adsField(savedAds.leads),
    missed: adsField(savedAds.missed),
  };
  // Restored subsets clamp to their whole (ads missed <= ads leads;
  // a missing leads total rises to at least the missed count).
  const savedLeads = parseAmount(ads.leads);
  const savedMissed = parseAmount(ads.missed);
  if (savedMissed !== null && savedMissed > 0) {
    if (savedLeads === null) ads.leads = String(savedMissed);
    else if (savedMissed > savedLeads) ads.missed = String(clampAdsMissed(savedLeads, savedMissed));
  }
  const stepRaw = typeof data.stepIdx === 'number' && Number.isFinite(data.stepIdx)
    ? Math.floor(data.stepIdx)
    : 0;
  return {
    niche,
    bizType: sanitizeBizType(data.bizType),
    selected,
    crew: pickAllowed(data.crew, ['solo', '2-3', '4-9', '10+']),
    revenue: pickAllowed(data.revenue, ['under10k', '10-50k', 'over50k', 'skip']),
    who: pickAllowed(data.who, ['nobody', 'me', 'software', 'helper']),
    whoLarge: pickAllowed(data.whoLarge, ['office', 'overflow', 'software', 'none']),
    locations: pickAllowed(data.locations, ['1', '2-3', '4+']),
    inputs: clampInputs(inputs),
    touched,
    quiz,
    branch,
    ads,
    stepIdx: Math.max(0, Math.min(stepRaw, 20)),
  };
}

/**
 * First-render state: saved answers restored, explicit query params win.
 * A different niche or track selection in the URL starts at the picker
 * with that niche's preset, matching a fresh shared link.
 */
function bootState(initial: InitialState, demo: boolean): CalcSnapshot {
  // Fresh start on refresh/new visit: clear saved state unless the
  // visitor explicitly asked to resume (?resume=1).
  if (!initial.resume && typeof window !== 'undefined') {
    try { window.localStorage.removeItem(storageKey(demo)); } catch { /* ignore */ }
  }
  const saved = initial.resume ? loadSnapshot(demo) : null;
  const niche = initial.hasNiche ? initial.niche : saved?.niche ?? initial.niche;
  const selected = initial.hasSelected
    ? initial.selected
    : saved?.selected ?? (demo ? ['missed'] : []);
  const crew = initial.hasCrew ? initial.crew : saved?.crew ?? '';
  const revenue = initial.hasRevenue ? initial.revenue : saved?.revenue ?? '';
  const sameNiche = saved !== null && saved.niche === niche;
  const touched = sameNiche ? saved.touched : [];
  const inputs = clampInputs(sameNiche
    ? withSegmentDefaults({ ...saved.inputs }, segmentFor(crew, revenue), new Set(touched))
    : { ...PRESETS[niche].vals });
  const quiz = saved?.quiz ?? {};
  const branch = saved?.branch ?? { crmHasList: '', speedHasLeads: '', adsCapture: '' };
  const selectionChanged =
    initial.hasSelected &&
    (saved === null ||
      saved.selected.length !== selected.length ||
      saved.selected.some((k) => !selected.includes(k)));
  const steps = buildSteps(selected, quiz, branch, inputs, crew, revenue);
  const stepIdx = demo || !saved || selectionChanged || !sameNiche || selected.length === 0
    ? 0
    : Math.min(saved.stepIdx, steps.length - 1);
  return {
    niche,
    bizType: initial.hasNiche ? initial.bizType : saved?.bizType ?? null,
    selected,
    crew,
    revenue,
    who: saved?.who ?? '',
    whoLarge: saved?.whoLarge ?? '',
    locations: saved?.locations ?? '',
    inputs,
    touched,
    quiz,
    branch,
    ads: saved?.ads ?? { spend: '', leads: '', missed: '' },
    stepIdx,
  };
}

export default function CalculatorPage({ lang: langProp = 'en', demo: demoProp = false }: CalculatorPageProps) {
  const [initial] = useState<InitialState>(parseQuery);
  const demo = demoProp; // route-controlled only; never from query string

  const [lang, setLang] = useState<CalcLang>(initial.lang || langProp);
  const prevLangProp = useRef(langProp);
  useEffect(() => {
    // Parent toggle wins after mount; ?lang wins only for first render.
    if (prevLangProp.current !== langProp) {
      prevLangProp.current = langProp;
      setLang(langProp);
    }
  }, [langProp]);

  const [boot] = useState<CalcSnapshot>(() => bootState(initial, demo));
  const [niche, setNiche] = useState<Niche>(boot.niche);
  const [bizType, setBizType] = useState<SelectedBizType | null>(boot.bizType);
  /* Search box shows the picked type, so Back lands on the selection. */
  const [bizQuery, setBizQuery] = useState(() =>
    boot.bizType ? bizTypeLabel(boot.bizType, initial.lang || langProp, '') : '',
  );
  /* Niche wording merged over home-services baseline (jobs -> appointments etc). */
  const nicheStr = STR_OVERRIDES[niche]?.[lang] ?? {};
  const t = {
    ...STR[lang],
    ...nicheStr,
    rows: { ...STR[lang].rows, ...((nicheStr.rows as Record<string, string> | undefined) ?? {}) },
  } as typeof STR.en;
  const [selected, setSelected] = useState<Track[]>(boot.selected);
  const [crew, setCrew] = useState(boot.crew);
  const [revenue, setRevenue] = useState(boot.revenue);
  const [who, setWho] = useState(boot.who);
  const [whoLarge, setWhoLarge] = useState(boot.whoLarge);
  const [locations, setLocations] = useState(boot.locations);
  const segment = segmentFor(crew, revenue);

  const touched = useRef<Set<InputId>>(new Set(boot.touched));
  const [callsEntered, setCallsEntered] = useState(boot.touched.includes('calls'));
  const [inputs, setInputs] = useState<Inputs>(boot.inputs);
  const [quiz, setQuiz] = useState<Partial<Record<Track, QuizAnswer>>>(boot.quiz);
  const [branch, setBranch] = useState<BranchState>(boot.branch);
  const [ads, setAds] = useState(boot.ads);

  const [stepIdx, setStepIdx] = useState(boot.stepIdx);
  const [pickerError, setPickerError] = useState('');
  const steps = useMemo(
    () => buildSteps(selected, quiz, branch, inputs, crew, revenue),
    [selected, quiz, branch, inputs, crew, revenue],
  );
  const step: Step = steps[Math.min(stepIdx, steps.length - 1)];
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const firstStep = useRef(true);
  useEffect(() => {
    if (demo) return;
    if (firstStep.current) { firstStep.current = false; return; }
    // Every advance/back/skip lands at the top of the new question
    // with focus on its heading, never mid-page with focus lost.
    const heading = headingRef.current;
    heading?.focus({ preventScroll: true });
    (heading?.closest('section') ?? heading)?.scrollIntoView({ block: 'start', behavior: 'instant' });
  }, [demo, stepIdx, step]);

  /* Persist answers + step on every change (gate PII never saved). */
  const skipSave = useRef(false);
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      if (skipSave.current) {
        skipSave.current = false;
        window.localStorage.removeItem(storageKey(demo));
        return;
      }
      const snapshot: CalcSnapshot = {
        niche, bizType, selected, crew, revenue, who, whoLarge, locations,
        inputs, touched: [...touched.current], quiz, branch, ads, stepIdx,
      };
      window.localStorage.setItem(storageKey(demo), JSON.stringify(snapshot));
    } catch {
      /* private mode / quota: calculator still works for this visit */
    }
  }, [demo, niche, bizType, selected, crew, revenue, who, whoLarge, locations, inputs, quiz, branch, ads, stepIdx]);

  /*
   * Browser back/forward moves between calculator steps. Each step
   * change pushes a same-URL history entry tagged with the step name;
   * popstate restores that step (answers come from state/localStorage).
   * Router state fields are preserved and idx advanced like a router
   * push, so React Router treats it as a normal same-route entry.
   */
  const historyStepIdx = useRef(boot.stepIdx);
  const historySeq = useRef(0);
  const historyBackDepth = useRef(0);
  const stepsRef = useRef(steps);
  stepsRef.current = steps;
  const stepIdxRef = useRef(stepIdx);
  stepIdxRef.current = stepIdx;
  useEffect(() => {
    if (demo || typeof window === 'undefined') return;
    const state = (window.history.state ?? {}) as Record<string, unknown>;
    const seq = typeof state.calcSeq === 'number' ? state.calcSeq : 0;
    historySeq.current = seq;
    historyBackDepth.current = seq > 0 ? 1 : 0;
    historyStepIdx.current = stepIdxRef.current;
    try {
      window.history.replaceState(
        {
          ...state,
          calcStep: stepsRef.current[stepIdxRef.current],
          calcStepIdx: stepIdxRef.current,
          calcSeq: seq,
        },
        '',
        window.location.href,
      );
    } catch {
      /* history tagging is best-effort */
    }
    const onPopState = (event: PopStateEvent) => {
      const s = event.state as Record<string, unknown> | null;
      if (!s || typeof s.calcStep !== 'string') return;
      const seqNow = typeof s.calcSeq === 'number' ? s.calcSeq : historySeq.current;
      historyBackDepth.current = Math.max(
        0,
        historyBackDepth.current + (seqNow - historySeq.current),
      );
      historySeq.current = seqNow;
      const currentSteps = stepsRef.current;
      let target = currentSteps.indexOf(s.calcStep as Step);
      if (target < 0) {
        const fallback = typeof s.calcStepIdx === 'number' ? s.calcStepIdx : 0;
        target = Math.max(0, Math.min(fallback, currentSteps.length - 1));
      }
      historyStepIdx.current = target;
      if (target !== stepIdxRef.current) setStepIdx(target);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [demo]);
  useEffect(() => {
    if (demo || typeof window === 'undefined') return;
    if (stepIdx === historyStepIdx.current) return;
    historyStepIdx.current = stepIdx;
    historySeq.current += 1;
    historyBackDepth.current += 1;
    const state = (window.history.state ?? {}) as Record<string, unknown>;
    try {
      window.history.pushState(
        {
          ...state,
          ...(typeof state.idx === 'number' ? { idx: state.idx + 1 } : {}),
          key: Math.random().toString(36).slice(2, 10),
          calcStep: stepsRef.current[stepIdx] ?? 'picker',
          calcStepIdx: stepIdx,
          calcSeq: historySeq.current,
        },
        '',
        window.location.href,
      );
    } catch {
      /* history tagging is best-effort */
    }
  }, [demo, stepIdx]);

  const [gate, setGate] = useState({ name: '', business: '', email: '', phone: '' });
  const [gateInvalid, setGateInvalid] = useState<Record<string, boolean>>({});
  const [gateError, setGateError] = useState('');
  const [gateStage, setGateStage] = useState<'form' | 'code'>('form');
  const [gateCode, setGateCode] = useState('');
  const [gateBusy, setGateBusy] = useState(false);
  const [gateNote, setGateNote] = useState('');
  const codeRef = useRef<HTMLInputElement | null>(null);
  const [unlocked, setUnlocked] = useState(false);
  const [copied, setCopied] = useState(false);
  const showResult = resultsVisible(demo, unlocked);
  const gateRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const effective = effectiveTracks(selected, quiz, branch);
  const included = includedTracks(selected, quiz, branch);
  const result = calculate(inputs, included, effective);
  const ranking = pareto(result.detail, included);
  const covered = selected.filter((k) => quiz[k] === 'covered');
  const adsInfo = adsInsight(parseAmount(ads.spend) || 0, parseAmount(ads.leads) || 0, parseAmount(ads.missed) || 0);

  /** Total calls/day was actually asked (missed track or demo). */
  function callsKnown(): boolean {
    return demo || selected.includes('missed') || callsEntered;
  }

  function setInput(id: InputId, value: number) {
    touched.current.add(id);
    if (id === 'calls') setCallsEntered(true);
    const clean = Number.isFinite(value) ? Math.max(0, value) : 0;
    setInputs((prev) => {
      const next = { ...prev, [id]: clean };
      // Voice-only flow never asks total calls: after-hours raises the
      // unseen total to at least itself instead of hitting a hidden cap.
      if (id === 'ahCalls' && !callsKnown() && clean > next.calls) next.calls = clean;
      // Subsets clamp to their whole whichever side was just edited:
      // missed/after-hours <= calls, out-of-10 <= 10, lift <= 10-close.
      return clampInputs(next);
    });
  }

  function applySize(nextCrew: string, nextRevenue: string) {
    setCrew(nextCrew);
    setRevenue(nextRevenue);
    if (niche !== 'home') return; /* niche preset defaults stand */
    const seg = segmentFor(nextCrew, nextRevenue);
    setInputs((prev) => clampInputs(withSegmentDefaults(prev, seg, touched.current)));
  }

  function applyNiche(next: Niche) {
    setNiche(next);
    touched.current = new Set();
    setInputs(clampInputs({ ...PRESETS[next].vals })); /* editable example defaults per niche */
  }

  /** Tap a business type: record it, apply its preset, auto-advance. */
  function chooseBizType(type: BusinessType) {
    setBizType({ slug: type.slug, en: type.en, es: type.es });
    setBizQuery(lang === 'es' ? type.es : type.en);
    if (type.preset !== niche) applyNiche(type.preset);
    autoAdvance();
  }

  /** Search box text: a shown selection relabels on language switch. */
  function displayBizQuery(): string {
    return bizType && (bizQuery === bizType.en || bizQuery === bizType.es)
      ? bizTypeLabel(bizType, lang, '')
      : bizQuery;
  }

  /** No catalog match: keep the owner's own words, home preset. */
  function chooseCustomBizType() {
    const typed = displayBizQuery().trim().slice(0, 80);
    if (!typed) return;
    setBizType({ slug: 'custom', en: typed, es: typed });
    setBizQuery(typed);
    if (niche !== 'home') applyNiche('home');
    autoAdvance();
  }

  function toggleTrack(track: Track, on: boolean) {
    setPickerError('');
    setSelected((prev) => TRACKS.filter((k) => (k === track ? on : prev.includes(k))));
  }

  function goContinue() {
    if (step === 'picker' && selected.length === 0) {
      setPickerError(t.pickError);
      document.getElementById('calc-track-missed')?.focus();
      return;
    }
    setPickerError('');
    setStepIdx((i) => Math.min(i + 1, steps.length - 1));
  }

  /*
   * Navigation rule (quiz + signup): single-select questions
   * auto-advance on tap and show no Continue button;
   * multi-select (picker) and text/number/slider steps keep Continue.
   * Optional single-select steps (crew/revenue/who/locations) show
   * Skip instead of Continue. Demo (/calc) is all-on-one-page: no advance.
   * Answering only inserts/removes steps after the current one
   * (who/locations, covered-track fields, branch fields, ads missed),
   * and result always stays last, so current index + 1 is the next
   * screen in the recomputed step list.
   */
  function isSingleSelectStep(stepId: Step): boolean {
    return (
      ['crew', 'revenue', 'who', 'locations', 'niche', 'ads:capture'].includes(stepId) ||
      stepId.startsWith('quiz:') ||
      stepId.startsWith('gate:')
    );
  }

  function autoAdvance() {
    if (demo) return;
    setPickerError('');
    setStepIdx((i) => Math.min(i + 1, steps.length - 1));
  }

  /** Skip an optional single-select step, clearing any earlier answer. */
  function skipStep() {
    if (step === 'crew') applySize('', revenue);
    else if (step === 'revenue') applySize(crew, 'skip');
    else if (step === 'who') { setWho(''); setWhoLarge(''); }
    else if (step === 'locations') setLocations('');
    autoAdvance();
  }

  function goBack() {
    if (stepIdx === 0) return;
    // Prefer real history so browser forward still works; fall back to
    // an in-page step change (restored step with no entries behind it).
    if (!demo && historyBackDepth.current > 0 && typeof window !== 'undefined') {
      window.history.back();
      return;
    }
    const target = stepIdx - 1;
    historyStepIdx.current = target;
    if (typeof window !== 'undefined') {
      try {
        const state = (window.history.state ?? {}) as Record<string, unknown>;
        window.history.replaceState(
          { ...state, calcStep: steps[target], calcStepIdx: target, calcSeq: historySeq.current },
          '',
          window.location.href,
        );
      } catch {
        /* best-effort */
      }
    }
    setStepIdx(target);
  }

  /** Clear saved answers and return to the query/default starting point. */
  function resetCalc() {
    skipSave.current = true;
    const freshNiche = initial.niche;
    const freshSelected = initial.selected.length
      ? initial.selected
      : demo
        ? (['missed'] as Track[])
        : [];
    touched.current = new Set();
    setCallsEntered(false);
    setNiche(freshNiche);
    setBizType(initial.bizType);
    setBizQuery(initial.bizType ? bizTypeLabel(initial.bizType, lang, '') : '');
    setSelected(freshSelected);
    setCrew(initial.crew);
    setRevenue(initial.revenue);
    setWho('');
    setWhoLarge('');
    setLocations('');
    setInputs(clampInputs(withSegmentDefaults(
      { ...PRESETS[freshNiche].vals },
      segmentFor(initial.crew, initial.revenue),
      new Set(),
    )));
    setQuiz({});
    setBranch({ crmHasList: '', speedHasLeads: '', adsCapture: '' });
    setAds({ spend: '', leads: '', missed: '' });
    setGate({ name: '', business: '', email: '', phone: '' });
    setGateInvalid({});
    setGateError('');
    setUnlocked(false);
    setPickerError('');
    setStepIdx(0);
  }

  function switchToMissed() {
    setSelected(['missed']);
    const nextSteps = buildSteps(['missed'], quiz, branch, inputs, crew, revenue);
    const idx = nextSteps.indexOf('field:missed:calls');
    setStepIdx(idx >= 0 ? idx : 0);
  }


  function calcLink(): string {
    const q = selected.length
      ? `&quiz=${selected.length === TRACKS.length ? 'everything' : selected.map((k) => TRACK_TO_SLUG[k]).join(',')}`
      : '';
    const size = segment !== 'unknown' ? `&size=${segment}` : '';
    return `${CALC_URL}?niche=${bizType && bizType.slug !== 'custom' ? bizType.slug : niche}${q}${size}&lang=${lang}`;
  }

  function breakEvenText(): string {
    if (!effective.includes('missed') || result.breakEven.jobs === 0) return '';
    const be = result.breakEven;
    let text = t.breakEven(be.jobs, money(inputs.value));
    text += be.calls
      ? t.breakEvenCalls(be.calls, count(result.detail.missed.extra.callsPerMonth))
      : t.breakEvenZero;
    text += t.estimateOnly;
    if (be.caution) text += t.breakEvenCaution(count(be.recoveredJobs));
    return text;
  }

  function segmentLabel(): string {
    return segment === 'small' ? t.segSmall
      : segment === 'growing' ? t.segGrowing
      : segment === 'large' ? t.segLarge : t.segUnknown;
  }

  /** Picked business type label; preset label only as fallback. */
  function businessLabel(): string {
    return bizTypeLabel(bizType, lang, lang === 'es' ? PRESETS[niche].labelEs : PRESETS[niche].label);
  }
  function businessLabelEn(): string {
    return bizType ? bizType.en : PRESETS[niche].label;
  }

  function recommendation(): string {
    const g = result.gaining;
    const base = g <= 0 ? t.recZero : g >= 990 ? t.recStrong : g >= PRICE ? t.recPilot : t.recCaution;
    const whoVal = who || whoLarge;
    const note = whoVal === 'nobody' || whoVal === 'none' ? t.whoNobodyNote
      : whoVal === 'software' ? t.whoSoftwareNote
      : whoVal === 'overflow' ? t.whoOverflowNote
      : whoVal === 'office' ? t.whoOfficeNote : '';
    return base + note;
  }

  function adsLine(): string {
    if (!adsInfo) return '';
    const spend = parseAmount(ads.spend) || 0;
    const leads = parseAmount(ads.leads) || 0;
    if (lang === 'es') {
      return `Anuncios: ${money(spend)} al mes, ${count(leads)} clientes${adsInfo.costPerLead ? `, cerca de ${money(adsInfo.costPerLead)} por cliente` : ''}. Usted estima ${count(adsInfo.missedCapped)} perdidos al mes${adsInfo.waste ? `, cerca de ${money(adsInfo.waste)} al mes de gasto en anuncios que se pierde` : ''}.`;
    }
    return `Ads: ${money(spend)} a month, ${count(leads)} leads${adsInfo.costPerLead ? `, about ${money(adsInfo.costPerLead)} per lead` : ''}. You estimate ${count(adsInfo.missedCapped)} missed a month${adsInfo.waste ? `, about ${money(adsInfo.waste)} a month of ad spend leaking` : ''}.`;
  }

  function summaryText(): string {
    const lines: string[] = [
      `${t.summaryTitle}${gate.business.trim() ? ` ${t.summaryFor} ${gate.business.trim()}` : ''} (${businessLabel()})`,
      `${t.losing}: ${money(result.losing)} ${t.perMo}`,
      `${t.couldWinBack}: ${money(result.gaining)} ${t.perMo} (${money(result.gainingYear)}${lang === 'es' ? ' al año' : ' a year'})`,
      `${t.netGain} ${lang === 'es' ? 'después de' : 'after'} $495${lang === 'es' ? ' al mes' : ' a month'}: ${money(result.net)} ${t.perMo}`,
    ];
    if (included.includes('missed')) {
      lines.push(lang === 'es'
        ? `Llamadas por día: ${count(inputs.calls)}; perdidas por día: ${count(result.detail.missed.extra.missedPerDay)} (${count(result.detail.missed.extra.callsPerMonth)} al mes, mes de 30 días)`
        : `Calls per day: ${count(inputs.calls)}; missed per day: ${count(result.detail.missed.extra.missedPerDay)} (${count(result.detail.missed.extra.callsPerMonth)} a month, 30-day month)`);
    }
    for (const k of included) lines.push(`${TRACK_INFO[k].label[lang]}: ${money(result.detail[k].recovered)} ${t.perMo}`);
    if (ranking.rows.length) {
      const top = ranking.rows[0];
      lines.push(`${t.startHere}: ${TRACK_INFO[top.track].label[lang]}, ${money(top.amount)} ${t.perMo}, ${Math.round(top.pct)}% ${t.ofTotal}.`);
      lines.push(`80/20: ${ranking.rows.map((r) => `${TRACK_INFO[r.track].label[lang]} ${Math.round(r.pct)}% (${Math.round(r.cumulative)}%)`).join('; ')}.`);
    }
    if (covered.length) lines.push(`${t.coveredList} ${covered.map((k) => TRACK_INFO[k].label[lang]).join(', ')}.`);
    const be = breakEvenText();
    if (be) lines.push(be);
    lines.push(`${t.segment}: ${segmentLabel()}. ${t.nextStep}: ${recommendation()}`);
    const al = adsLine();
    if (al) lines.push(al);
    lines.push(`${t.tracksChecked}: ${selected.join(', ') || 'everything'}`);
    lines.push(`${t.businessType}: ${businessLabel()}`);
    lines.push(`${t.pilotHint}.`);
    lines.push(`${t.seeCalc}: ${calcLink()}`);
    lines.push(`${t.bookFree}: ${BOOKING_URL}`);
    return lines.join('\n');
  }

  async function submitGate() {
    const name = gate.name.trim();
    const business = gate.business.trim();
    const email = gate.email.trim();
    const emailOk = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email);
    const invalid = { name: !name, business: !business, email: !emailOk };
    setGateInvalid(invalid);
    if (invalid.name || invalid.business || invalid.email) {
      setGateError(t.gateError);
      const first = invalid.name ? 'name' : invalid.business ? 'business' : 'email';
      gateRefs.current[first]?.focus();
      return;
    }
    setGateError('');
    setGateBusy(true);
    setGateNote(t.gateSending);
    try {
      const r = await fetch(`${VERIFY_API}/send-code`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name, business, email, phone: gate.phone.trim(),
          lang: lang === 'es' ? 'es' : 'en',
          niche: businessLabelEn(),
          answers: summaryText(),
          monthlyLeak: Math.round(result.losing),
        }),
      });
      const d = (await r.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (r.ok && d.ok) {
        setGateStage('code');
        setGateNote(t.gateCodeSent);
        requestAnimationFrame(() => codeRef.current?.focus());
      } else {
        setGateNote('');
        setGateError(lang === 'es' ? t.gateSendFail : d.error || t.gateSendFail);
      }
    } catch {
      setGateNote('');
      setGateError(t.gateNetFail);
    } finally {
      setGateBusy(false);
    }
  }

  async function verifyGate() {
    const code = gateCode.trim();
    if (!/^\d{6}$/.test(code)) {
      setGateError(t.gateCodeError);
      codeRef.current?.focus();
      return;
    }
    setGateError('');
    setGateBusy(true);
    setGateNote(t.gateChecking);
    try {
      const r = await fetch(`${VERIFY_API}/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: gate.email.trim(), code }),
      });
      const d = (await r.json().catch(() => ({}))) as { ok?: boolean; verified?: boolean; error?: string };
      if (r.ok && d.verified) {
        if (typeof window !== 'undefined') {
          const w = window as unknown as {
            fbq?: (event: string, name: string, params: Record<string, string>) => void;
          };
          // Pixel Lead: content name/category only, never personal data.
          w.fbq?.('track', 'Lead', { content_name: 'Revenue Leak Calculator', content_category: niche });
        }
        setGateNote('');
        setUnlocked(true);
        // Verify-unlock: land at the very top of the result report with
        // focus on its heading, never mid-page at the gate. Double rAF
        // so the unlocked result has rendered (gate heading unmounts);
        // instant scroll first, then focus with preventScroll.
        requestAnimationFrame(() => requestAnimationFrame(() => {
          window.scrollTo(0, 0);
          document.getElementById('calc-result-title')?.focus({ preventScroll: true });
          window.scrollTo(0, 0);
        }));
      } else {
        setGateNote('');
        setGateError(lang === 'es' ? t.gateVerifyFail : d.error || t.gateVerifyFail);
        codeRef.current?.focus();
      }
    } catch {
      setGateNote('');
      setGateError(t.gateNetFail);
    } finally {
      setGateBusy(false);
    }
  }


  /* ---- field rendering ---- */

  /**
   * Slider/number maximum. Subset fields cap at their whole: missed
   * and after-hours at the total calls/day entered, lift at
   * 10 - close rate, out-of-10 at 10. Others keep segment ranges.
   */
  function fieldMax(def: FieldDef): { max: number; subset: boolean } {
    if (def.id === 'missed') return { max: inputs.calls, subset: true };
    if (def.id === 'ahCalls' && callsKnown()) return { max: inputs.calls, subset: true };
    if (def.id === 'qLift') return { max: Math.max(0, 10 - inputs.qClose), subset: true };
    if (def.id === 'webLift') return { max: Math.max(0, 10 - inputs.webClose), subset: true };
    if (def.unit === '/10') return { max: 10, subset: true };
    if (segment !== 'unknown') {
      const segMax = SEGMENT_RANGES[segment][def.id];
      if (segMax !== undefined) return { max: segMax, subset: false };
    }
    return { max: def.max, subset: false };
  }

  function renderField(def: FieldDef) {
    const label = fieldLabel(niche, lang, def.id, def.label[lang]);
    const { max, subset } = fieldMax(def);
    const value = inputs[def.id];
    const numId = `calc-${def.id}-num`;
    const rangeId = `calc-${def.id}-range`;
    const unitText = def.unit === 'pts' ? `+ ${lang === 'es' ? 'pts' : 'pts'}` : def.unit;
    return (
      <div className="calc-field" key={def.id}>
        <div className="calc-field-label">
          <span id={`${rangeId}-label`}>{label}</span>
          <span className="calc-num">
            {def.unit === '$' ? (
              <CurrencyInput
                id={numId}
                className="calc-currency-input"
                value={Number.isFinite(value) ? value : 0}
                aria-label={`${label} (${lang === 'es' ? 'número' : 'number'})`}
                onValueChange={(n) => setInput(def.id, n ?? 0)}
              />
            ) : (
              <>
                <NumberInput
                  id={numId}
                  min={0}
                  max={subset ? max : undefined}
                  value={Number.isFinite(value) ? value : 0}
                  aria-label={`${label} (${lang === 'es' ? 'número' : 'number'})`}
                  onValueChange={(n) => setInput(def.id, n ?? 0)}
                />
                {unitText}
              </>
            )}
          </span>
        </div>
        <input
          id={rangeId}
          type="range"
          min={def.min}
          max={max}
          step={def.step}
          value={Math.max(def.min, Math.min(max, value || 0))}
          aria-valuemin={def.min}
          aria-valuemax={max}
          aria-valuenow={Math.max(def.min, Math.min(max, value || 0))}
          aria-labelledby={`${rangeId}-label`}
          aria-valuetext={`${Math.max(def.min, Math.min(max, value || 0))}${def.unit === '%' ? (lang === 'es' ? ' por ciento' : ' percent') : def.unit === '$' ? (lang === 'es' ? ' dólares' : ' dollars') : def.unit === 'pts' ? (lang === 'es' ? ' puntos' : ' points') : ''}`}
          onChange={(e) => setInput(def.id, parseFloat(e.target.value))}
        />
        <div className="calc-scale" aria-hidden="true">
          <span>{def.unit === '$' ? money(def.min) : def.min}</span>
          <span>{subset ? `${t.maxLabel} ` : ''}{def.unit === '$' ? money(max) : max.toLocaleString('en-US', { maximumFractionDigits: 2 })}</span>
        </div>
      </div>
    );
  }

  function hiddenFields(track: Track): InputId[] {
    return hiddenFieldIds(track, inputs, branch);
  }

  function trackNote(track: Track): { text: string; switchBtn?: boolean } | null {
    const i = inputs;
    switch (track) {
      case 'missed': return { text: i.missed <= 0 ? t.noMissed : t.grossNote };
      case 'voice': return { text: i.ahCalls <= 0 ? t.noAfter : `${t.grossNote} ${t.voiceNote}` };
      case 'reviews':
        if (i.revJobs <= 0) return { text: t.noJobs };
        return { text: i.revTarget <= i.revNow ? `${t.revFlat} ${t.revNote}` : t.revNote };
      case 'quotes':
        if (i.qCount <= 0) return { text: t.noQuotes };
        if (i.qCount <= 2) return { text: `${t.lowQuotes} ${t.quotesNote}` };
        return { text: t.quotesNote };
      case 'crm':
        if (branch.crmHasList === 'no') return { text: t.noList, switchBtn: true };
        if (i.crmOld <= 0) return { text: t.noOld };
        return { text: t.crmNote };
      case 'speed':
        if (branch.speedHasLeads === 'no') return { text: t.noOnline, switchBtn: true };
        if (i.webLeads <= 0) return { text: t.noLeads };
        return { text: i.webHours > 0 && i.webHours < 4 ? `${t.fastReply} ${t.speedNote}` : t.speedNote };
    }
  }

  function trackRows(track: Track): Array<[string, string]> {
    const d = result.detail[track];
    const r = t.rows;
    switch (track) {
      case 'missed':
      case 'voice':
        return [
          [r.callsMonth, `${count(d.extra.callsPerMonth)} ${t.perMo}`],
          [r.gross, `${money(d.gross)} ${t.perMo}`],
          [r.jobsLost, `${count(d.extra.jobsLost)} ${t.perMo}`],
          [r.leak, `${money(d.leak)} ${t.perMo}`],
          [r.recovers, `${money(d.recovered)} ${t.perMo}`],
        ];
      case 'reviews':
        return [
          [r.reviewsNow, `${count(d.extra.reviewsNow)} ${t.perMo}`],
          [r.reviewsTarget, `${count(d.extra.reviewsTarget)} ${t.perMo} (+${count(Math.max(d.extra.reviewsTarget - d.extra.reviewsNow, 0))})`],
          [r.extraJobs, `${count(d.extraJobs)} ${t.perMo}`],
          [r.extraRevenue, `${money(d.recovered)} ${t.perMo}`],
        ];
      case 'quotes':
      case 'speed':
        return [
          [r.wonNow, `${count(d.extra.wonNow)} ${t.perMo}`],
          [r.extraJobs, `${count(d.extraJobs)} ${t.perMo}`],
          [r.extraRevenue, `${money(d.recovered)} ${t.perMo}`],
        ];
      case 'crm':
        return [
          [r.bookings, count(d.extra.bookings)],
          [r.oneTime, money(d.extra.oneTime)],
          [r.monthlyRepeat, `${money(d.extra.monthlyRepeat)} ${t.perMo}`],
          [r.counted, `${money(d.recovered)} ${t.perMo}`],
        ];
    }
  }

  function setAdsField(key: 'spend' | 'leads' | 'missed', value: string) {
    setAds((prev) => {
      const next = { ...prev, [key]: value };
      // Missed leads are a subset of leads: clamp whichever was edited.
      // An empty leads total rises to at least the missed count instead
      // of wiping the missed answer.
      const leads = parseAmount(next.leads);
      const missed = parseAmount(next.missed);
      if (missed !== null && missed > 0) {
        if (leads === null) next.leads = String(missed);
        else if (missed > leads) next.missed = String(clampAdsMissed(leads, missed));
      }
      return next;
    });
    // Live: ad leads prefill speed-to-lead leads until edited by hand.
    const leadsText = key === 'leads'
      ? value
      : key === 'missed' && parseAmount(ads.leads) === null ? value : null;
    if (leadsText !== null && selected.includes('speed') && !touched.current.has('webLeads')) {
      const n = parseAmount(leadsText);
      if (n !== null && n > 0) {
        setInputs((prev) => clampInputs({ ...prev, webLeads: n }));
      }
    }
  }

  /* Demo (/calc) only: all ads fields in one card. Public flow asks
     one ads question per screen via renderAdsItem. */
  function renderAdsFields() {
    return (
      <fieldset>
        <legend>{t.adsTitle}</legend>
        <div className="calc-ads-grid">
          <label>
            {t.adsSpend}
            <CurrencyInput allowEmpty placeholder="$1,000.00"
              value={ads.spend} onValueChange={(_n, text) => setAdsField('spend', text)} />
          </label>
          <label>
            {t.adsLeads}
            <NumberInput allowEmpty integer placeholder="40"
              value={ads.leads} onValueChange={(_n, text) => setAdsField('leads', text)} />
          </label>
          {branch.adsCapture !== 'none' && (
            <label>
              {t.adsMissed}
              <NumberInput allowEmpty integer placeholder="10" min={0}
                max={parseAmount(ads.leads) ?? undefined}
                value={ads.missed} onValueChange={(_n, text) => setAdsField('missed', text)} />
            </label>
          )}
          <label>
            {t.adsCapture}
            <select
              value={branch.adsCapture}
              onChange={(e) => setBranch((b) => ({ ...b, adsCapture: e.target.value as BranchState['adsCapture'] }))}
            >
              <option value="">{t.adsPick}</option>
              <option value="well">{t.adsWell}</option>
              <option value="some">{t.adsSome}</option>
              <option value="many">{t.adsMany}</option>
              <option value="none">{t.adsNone}</option>
            </select>
          </label>
        </div>
        {parseAmount(ads.leads) !== null && (
          <p className="calc-small">{t.adsMissedMax(count(parseAmount(ads.leads) ?? 0))}</p>
        )}
        {showResult && adsLine() && <p className="calc-note" role="note">{adsLine()}</p>}
      </fieldset>
    );
  }

  function renderAdsItem(key: 'capture' | 'spend' | 'leads' | 'missed') {
    const stepId = `ads:${key}`;
    if (key === 'capture') {
      return (
        <section className="calc-card" aria-labelledby="calc-ads-capture-title">
          <h2 id="calc-ads-capture-title" ref={step === stepId && !demo ? headingRef : undefined} tabIndex={-1}>
            {t.adsCapture}
          </h2>
          {radioOpts('calc-adsCapture', branch.adsCapture,
            (v) => setBranch((b) => ({ ...b, adsCapture: v as BranchState['adsCapture'] })),
            [['well', t.adsWell], ['some', t.adsSome], ['many', t.adsMany], ['none', t.adsNone]],
            'calc-ads-capture-title', true)}
        </section>
      );
    }
    const label = key === 'spend' ? t.adsSpend : key === 'leads' ? t.adsLeads : t.adsMissed;
    return (
      <section className="calc-card" aria-labelledby={`calc-ads-${key}-title`}>
        <h2 id={`calc-ads-${key}-title`} ref={step === stepId && !demo ? headingRef : undefined} tabIndex={-1}>
          {label}
        </h2>
        <div className="calc-ads-grid">
          <label>
            {label}
            {key === 'spend' ? (
              <CurrencyInput allowEmpty placeholder="$1,000.00"
                value={ads.spend} onValueChange={(_n, text) => setAdsField('spend', text)} />
            ) : (
              <NumberInput allowEmpty integer placeholder={key === 'leads' ? '40' : '10'} min={0}
                max={key === 'missed' ? parseAmount(ads.leads) ?? undefined : undefined}
                value={ads[key]} onValueChange={(_n, text) => setAdsField(key, text)} />
            )}
          </label>
        </div>
        {key === 'missed' && parseAmount(ads.leads) !== null && (
          <p className="calc-small">{t.adsMissedMax(count(parseAmount(ads.leads) ?? 0))}</p>
        )}
      </section>
    );
  }

  /* Same missed-calls question in monthly units (30-day month), shown
     under the per-day field. Changing one updates the other, capped
     at calls per day x 30. */
  function renderMissedMonth() {
    return (
      <div className="calc-field">
        <label htmlFor="calc-missed-month">
          <span>{t.missedMonth}</span>
          <span className="calc-num">
            <NumberInput
              id="calc-missed-month"
              integer
              min={0}
              max={Math.round(inputs.calls * DAYS_PER_MONTH)}
              value={Math.round(inputs.missed * DAYS_PER_MONTH)}
              onValueChange={(m) => {
                if (m !== null) {
                  touched.current.add('missed');
                  setInputs((prev) => clampInputs({
                    ...prev,
                    missed: Math.round((Math.max(0, m) / DAYS_PER_MONTH) * 100) / 100,
                  }));
                }
              }}
            />
          </span>
        </label>
        <p className="calc-small">{t.missedMonthHelp}</p>
        <p className="calc-small">{t.missedClamp}</p>
      </div>
    );
  }

  function renderBranchGate(track: Track) {
    const note = trackNote(track);
    const excluded =
      (track === 'crm' && branch.crmHasList === 'no') ||
      (track === 'speed' && branch.speedHasLeads === 'no');
    return (
      <section className="calc-card" aria-labelledby={`calc-gate-${track}-title`}>
        <p className="calc-small">{TRACK_INFO[track].label[lang]}</p>
        <h2 id={`calc-gate-${track}-title`} ref={step === `gate:${track}` && !demo ? headingRef : undefined} tabIndex={-1}>
          {track === 'crm' ? t.crmGate : t.speedGate}
        </h2>
        {track === 'speed' && radioOpts('calc-speedHasLeads', branch.speedHasLeads,
          (v) => setBranch((b) => ({ ...b, speedHasLeads: v as BranchState['speedHasLeads'] })),
          [['yes', t.yes], ['no', t.noPhone]], `calc-gate-${track}-title`, true)}
        {track === 'crm' && radioOpts('calc-crmHasList', branch.crmHasList,
          (v) => setBranch((b) => ({ ...b, crmHasList: v as BranchState['crmHasList'] })),
          [['yes', t.yes], ['no', t.noListYet], ['unsure', t.notSure]], `calc-gate-${track}-title`, true)}
        {excluded && note && (
          <div className="calc-note" role="note">
            {note.text}
            {note.switchBtn && (
              <>
                <br />
                <button type="button" onClick={switchToMissed}>{t.switchMissed}</button>
              </>
            )}
          </div>
        )}
      </section>
    );
  }

  /* One numeric field per screen. Track note + teaser/rows only on the
     track's last field, and rows only after the gate (or in demo). */
  function renderFieldStep(track: Track, def: FieldDef) {
    const stepId = `field:${track}:${def.id}`;
    const laterField = steps
      .slice(Math.min(stepIdx, steps.length - 1) + 1)
      .some((st) => st.startsWith(`field:${track}:`));
    const note = trackNote(track);
    return (
      <section className="calc-card" aria-labelledby={`calc-${track}-${def.id}-title`}>
        <p className="calc-small">
          {TRACK_INFO[track].label[lang]}
          {quiz[track] === 'covered' && <span className="calc-covered-badge">{t.coveredBadge}</span>}
        </p>
        <h2 id={`calc-${track}-${def.id}-title`} ref={step === stepId && !demo ? headingRef : undefined} tabIndex={-1} className="calc-sr-only">
          {fieldLabel(niche, lang, def.id, def.label[lang])}
        </h2>
        {renderField(def)}
        {def.id === 'missed' && renderMissedMonth()}
        {def.id === 'calls' && <p className="calc-small">{t.missedClamp}</p>}
        {def.id === 'ahCalls' && callsKnown() && <p className="calc-small">{t.ahClamp}</p>}
        {!laterField && note && (
          <div className="calc-note" role="note">
            {note.text}
            {note.switchBtn && (
              <>
                <br />
                <button type="button" onClick={switchToMissed}>{t.switchMissed}</button>
              </>
            )}
          </div>
        )}
        {!laterField && (showResult ? (
          <div className="calc-rows" aria-live="polite">
            {trackRows(track).map(([label, value]) => (
              <div className="calc-row" key={label}><span>{label}</span><b>{value}</b></div>
            ))}
          </div>
        ) : (
          <p className="calc-note" role="note">{t.trackTeaser}</p>
        ))}
        {!laterField && showResult && track === 'missed' && breakEvenText() && (
          <p className="calc-note" role="note">{breakEvenText()}</p>
        )}
      </section>
    );
  }

  /* Demo (/calc) only: a whole track in one card. */
  function renderTrack(track: Track) {
    const hidden = hiddenFields(track);
    const note = trackNote(track);
    const fields = FIELDS[track].filter((f) => !hidden.includes(f.id));
    return (
      <section className="calc-card" key={track} aria-labelledby={`calc-${track}-title`}>
        <h2 id={`calc-${track}-title`} tabIndex={-1}>
          {TRACK_INFO[track].label[lang]}
          {quiz[track] === 'covered' && <span className="calc-covered-badge">{t.coveredBadge}</span>}
        </h2>
        {track === 'speed' && (
          <div className="calc-branch">
            <p id="calc-speed-gate-label">{t.speedGate}</p>
            <div className="calc-opts" role="radiogroup" aria-labelledby="calc-speed-gate-label">
              {([['yes', t.yes], ['no', t.noPhone]] as const).map(([val, label]) => (
                <label key={val}>
                  <input type="radio" name="calc-speedHasLeads" value={val}
                    checked={branch.speedHasLeads === val}
                    onChange={() => setBranch((b) => ({ ...b, speedHasLeads: val }))} />
                  {label}
                </label>
              ))}
            </div>
          </div>
        )}
        {track === 'crm' && (
          <div className="calc-branch">
            <p id="calc-crm-gate-label">{t.crmGate}</p>
            <div className="calc-opts" role="radiogroup" aria-labelledby="calc-crm-gate-label">
              {([['yes', t.yes], ['no', t.noListYet], ['unsure', t.notSure]] as const).map(([val, label]) => (
                <label key={val}>
                  <input type="radio" name="calc-crmHasList" value={val}
                    checked={branch.crmHasList === val}
                    onChange={() => setBranch((b) => ({ ...b, crmHasList: val }))} />
                  {label}
                </label>
              ))}
            </div>
          </div>
        )}
        {note && (
          <div className="calc-note" role="note">
            {note.text}
            {note.switchBtn && (
              <>
                <br />
                <button type="button" onClick={switchToMissed}>{t.switchMissed}</button>
              </>
            )}
          </div>
        )}
        {fields.map((def) => (
          <div key={def.id}>
            {renderField(def)}
            {def.id === 'missed' && renderMissedMonth()}
          </div>
        ))}
        {showResult ? (
          <div className="calc-rows" aria-live="polite">
            {trackRows(track).map(([label, value]) => (
              <div className="calc-row" key={label}><span>{label}</span><b>{value}</b></div>
            ))}
          </div>
        ) : (
          <p className="calc-note" role="note">{t.trackTeaser}</p>
        )}
        {showResult && track === 'missed' && breakEvenText() && (
          <p className="calc-note" role="note">{breakEvenText()}</p>
        )}
      </section>
    );
  }

  function radioOpts(
    name: string,
    value: string,
    onChange: (v: string) => void,
    opts: Array<[string, string]>,
    labelledBy: string,
    auto = false,
  ) {
    return (
      <div className="calc-opts" role="radiogroup" aria-labelledby={labelledBy}>
        {opts.map(([val, label]) => (
          <label key={val}>
            <input type="radio" name={name} value={val} checked={value === val}
              onChange={() => onChange(val)}
              onClick={auto ? () => { onChange(val); autoAdvance(); } : undefined} />
            {label}
          </label>
        ))}
      </div>
    );
  }

  function renderPicker() {
    return (
      <section className="calc-card" aria-labelledby="calc-picker-title">
        <h2 id="calc-picker-title" ref={step === 'picker' && !demo ? headingRef : undefined} tabIndex={-1}>
          {t.pickTitle}
        </h2>
        <p className="calc-small">{t.pickHelp}</p>
        <div className="calc-picker" role="group" aria-label={t.pickTitle}>
          {TRACKS.map((track) => (
            <label key={track}>
              <input
                id={`calc-track-${track}`}
                type="checkbox"
                checked={selected.includes(track)}
                onChange={(e) => toggleTrack(track, e.target.checked)}
              />
              <span>
                <b>{TRACK_INFO[track].label[lang]}</b>
                <span>{trackText(niche, lang, track, 'desc', TRACK_INFO[track].desc[lang])}</span>
              </span>
            </label>
          ))}
        </div>
        {pickerError && <p className="calc-error" role="alert">{pickerError}</p>}
      </section>
    );
  }

  function renderCrew() {
    return (
      <section className="calc-card" aria-labelledby="calc-crew-title">
        <h2 id="calc-crew-title" ref={step === 'crew' && !demo ? headingRef : undefined} tabIndex={-1}>
          {t.crewTitle}
        </h2>
        <p className="calc-small">{t.sizeHelp}</p>
        <p className="calc-small">{t.optionalSkip}</p>
        {radioOpts('calc-sizeCrew', crew, (v) => applySize(v, revenue),
          [['solo', t.justMe], ['2-3', '2-3'], ['4-9', '4-9'], ['10+', '10+']], 'calc-crew-title', true)}
      </section>
    );
  }

  function renderRevenue() {
    return (
      <section className="calc-card" aria-labelledby="calc-revenue-title">
        <h2 id="calc-revenue-title" ref={step === 'revenue' && !demo ? headingRef : undefined} tabIndex={-1}>
          {t.revenueTitle}
        </h2>
        <p className="calc-small">{t.optionalSkip}</p>
        {radioOpts('calc-sizeRevenue', revenue, (v) => applySize(crew, v),
          [['under10k', t.under10k], ['10-50k', '$10k-$50k'], ['over50k', t.over50k], ['skip', t.preferNot]],
          'calc-revenue-title', true)}
      </section>
    );
  }

  function renderWho() {
    const large = segment === 'growing' || segment === 'large';
    return (
      <section className="calc-card" aria-labelledby="calc-who-title">
        <h2 id="calc-who-title" ref={step === 'who' && !demo ? headingRef : undefined} tabIndex={-1}>
          {large ? t.whoLarge : t.whoSmall}
        </h2>
        <p className="calc-small">{t.optionalSkip}</p>
        {large
          ? radioOpts('calc-whoAnswersLarge', whoLarge, setWhoLarge,
              [['office', t.whoOffice], ['overflow', t.whoOverflow], ['software', t.whoSoftwareLarge], ['none', t.whoNone]],
              'calc-who-title', true)
          : radioOpts('calc-whoAnswers', who, setWho,
              [['nobody', t.whoNobody], ['me', t.whoMe], ['software', t.whoSoftware], ['helper', t.whoHelper]],
              'calc-who-title', true)}
      </section>
    );
  }

  function renderLocations() {
    return (
      <section className="calc-card" aria-labelledby="calc-locations-title">
        <h2 id="calc-locations-title" ref={step === 'locations' && !demo ? headingRef : undefined} tabIndex={-1}>
          {t.locations}
        </h2>
        <p className="calc-small">{t.optionalSkip}</p>
        {radioOpts('calc-locations', locations, setLocations,
          [['1', '1'], ['2-3', '2-3'], ['4+', '4+']], 'calc-locations-title', true)}
      </section>
    );
  }

  function renderNiche() {
    /* Searchable business-type picker: every major home service plus
       health, beauty and other local businesses, grouped, one tap
       auto-advances. A query equal to the current selection shows the
       full list again, so Back lands on the highlighted pick. */
    const shownQuery = displayBizQuery();
    const showingSelection = bizType !== null
      && (bizQuery === bizType.en || bizQuery === bizType.es);
    const matches = searchBusinessTypes(showingSelection ? '' : shownQuery);
    const typed = shownQuery.trim();
    return (
      <section className="calc-card" aria-labelledby="calc-niche-title">
        <h2 id="calc-niche-title" ref={step === 'niche' && !demo ? headingRef : undefined} tabIndex={-1}>
          {t.nicheTitle}
        </h2>
        <p className="calc-small">{t.bizSearchHelp}</p>
        <div className="calc-bizsearch">
          <label className="calc-sr-only" htmlFor="calc-biz-search">{t.bizSearchLabel}</label>
          <input
            id="calc-biz-search"
            type="search"
            autoComplete="off"
            placeholder={t.bizSearchPlaceholder}
            aria-controls="calc-biz-list"
            value={shownQuery}
            onChange={(e) => setBizQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== 'Enter') return;
              e.preventDefault();
              const current = showingSelection && bizType
                ? businessTypeBySlug(bizType.slug)
                : null;
              if (current) chooseBizType(current);
              else if (matches.length > 0) chooseBizType(matches[0]);
              else chooseCustomBizType();
            }}
          />
          <p className="calc-sr-only" role="status" aria-live="polite">
            {t.bizResults(matches.length)}
          </p>
          <div className="calc-biz-list" id="calc-biz-list" role="group" aria-label={t.nicheTitle}>
            {BUSINESS_TYPE_GROUPS.map((group) => {
              const inGroup = matches.filter((type) => type.group === group.id);
              if (inGroup.length === 0) return null;
              return (
                <div className="calc-biz-group" key={group.id}>
                  <h3 className="calc-biz-group-title">{lang === 'es' ? group.es : group.en}</h3>
                  {inGroup.map((type) => {
                    const selectedType = bizType?.slug === type.slug;
                    return (
                      <button
                        key={type.slug}
                        type="button"
                        className={`calc-biz-option${selectedType ? ' is-selected' : ''}`}
                        aria-pressed={selectedType}
                        onClick={() => chooseBizType(type)}
                      >
                        <span>{lang === 'es' ? type.es : type.en}</span>
                        {selectedType && <span aria-hidden="true">✓</span>}
                      </button>
                    );
                  })}
                </div>
              );
            })}
            {matches.length === 0 && typed && (
              <button
                type="button"
                className="calc-biz-option calc-biz-custom"
                onClick={chooseCustomBizType}
              >
                <span>{t.bizUseCustom(typed)}</span>
              </button>
            )}
          </div>
        </div>
        <p className="calc-small">{t.nicheDefaultsNote}</p>
      </section>
    );
  }

  function renderQuizItem(track: Track) {
    return (
      <section className="calc-card" aria-labelledby={`calc-quiz-${track}-title`}>
        <p className="calc-small">{t.quizTitle}</p>
        <h2 id={`calc-quiz-${track}-title`} ref={step === `quiz:${track}` && !demo ? headingRef : undefined} tabIndex={-1}>
          {TRACK_INFO[track].quiz[lang]}
        </h2>
        <p className="calc-small">{t.quizHelp}</p>
        <div className="calc-opts" role="radiogroup" aria-labelledby={`calc-quiz-${track}-title`}>
          {([['no', t.qNo], ['weak', t.qWeak], ['covered', t.qCovered]] as Array<[QuizAnswer, string]>).map(
            ([val, label]) => (
              <label key={val}>
                <input
                  type="radio"
                  name={`calc-q-${track}`}
                  value={val}
                  checked={quiz[track] === val}
                  onChange={() => setQuiz((q) => ({ ...q, [track]: val }))}
                  onClick={() => { setQuiz((q) => ({ ...q, [track]: val })); autoAdvance(); }}
                />
                {label}
              </label>
            ),
          )}
        </div>
      </section>
    );
  }

  function renderGate() {
    const field = (
      key: 'name' | 'business' | 'email' | 'phone',
      label: string,
      type: string,
      autoComplete: string,
      required: boolean,
    ) => (
      <label htmlFor={`calc-gate-${key}`}>
        {label}
        {key === 'phone' ? (
          <PhoneInput
            id={`calc-gate-${key}`}
            ref={(el) => { gateRefs.current[key] = el; }}
            autoComplete={autoComplete}
            required={required}
            aria-invalid={gateInvalid[key] ? true : undefined}
            aria-describedby={gateError && gateInvalid[key] ? 'calc-gate-error' : undefined}
            value={gate.phone}
            onValueChange={(phone) => setGate((g) => ({ ...g, phone }))}
          />
        ) : (
          <input
            id={`calc-gate-${key}`}
            ref={(el) => { gateRefs.current[key] = el; }}
            type={type}
            autoComplete={autoComplete}
            required={required}
            aria-invalid={gateInvalid[key] ? true : undefined}
            aria-describedby={gateError && gateInvalid[key] ? 'calc-gate-error' : undefined}
            value={gate[key]}
            onChange={(e) => setGate((g) => ({ ...g, [key]: e.target.value }))}
          />
        )}
      </label>
    );
    return (
      <section className="calc-card" aria-labelledby="calc-gate-title">
        <h2 id="calc-gate-title" ref={step === 'result' && !demo ? headingRef : undefined} tabIndex={-1}>
          {t.gateTitle}
        </h2>
        <p><b>{t.gateTeaser}</b></p>
        <ul>
          {t.gateUnlocks.map((item) => <li key={item}>{item}</li>)}
        </ul>
        <p>{t.gateIntro}</p>
        <div className="calc-gate-grid">
          {field('name', t.gateName, 'text', 'name', true)}
          {field('business', t.gateBusiness, 'text', 'organization', true)}
          {field('email', t.gateEmail, 'email', 'email', true)}
          {field('phone', t.gatePhone, 'tel', 'tel', false)}
        </div>
        {gateError && <p className="calc-error" id="calc-gate-error" role="alert">{gateError}</p>}
        {gateNote && <p className="calc-small" role="status" aria-live="polite">{gateNote}</p>}
        {gateStage === 'form' ? (
          <button type="button" className="calc-primary" onClick={submitGate} disabled={gateBusy}>{t.gateBtn}</button>
        ) : (
          <>
            <label htmlFor="calc-gate-code">
              {t.gateCode}
              <input
                id="calc-gate-code"
                ref={codeRef}
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]{6}"
                maxLength={6}
                aria-invalid={gateError ? true : undefined}
                aria-describedby={gateError ? 'calc-gate-error' : undefined}
                value={gateCode}
                onChange={(e) => setGateCode(e.target.value.replace(/[^0-9]/g, ''))}
                onKeyDown={(e) => { if (e.key === 'Enter') verifyGate(); }}
              />
            </label>
            <button type="button" className="calc-primary" onClick={verifyGate} disabled={gateBusy}>{t.gateVerifyBtn}</button>
            <p className="calc-resend-wrap"><button type="button" className="calc-resend-link" onClick={submitGate} disabled={gateBusy}>{t.gateResend}</button></p>
          </>
        )}
        <p className="calc-small">{t.gateHonest}</p>
      </section>
    );
  }

  function renderResult() {
    const maxBar = ranking.rows.length ? ranking.rows[0].amount : 0;
    return (
      <>
        <section className="calc-card calc-result calc-report" aria-labelledby="calc-result-title">
          <p className="calc-report-eyebrow">{t.reportEyebrow}</p>
          <h2 id="calc-result-title" ref={step === 'result' && !demo ? headingRef : undefined} tabIndex={-1}>
            {t.resultTitle}
          </h2>
          {demo && <p className="calc-small">{t.demoNote}</p>}
          <div className="calc-big" aria-live="polite">{money(result.gainingYear)}</div>
          <p className="calc-big-label">{t.yearLabel}</p>

          <div className="calc-kpis">
            <div className="calc-kpi calc-kpi-losing">
              <span className="calc-kpi-label">{t.losing}</span>
              <b>{money(result.losing)}<small> {t.perMo}</small></b>
            </div>
            <div className="calc-kpi calc-kpi-gaining">
              <span className="calc-kpi-label">{t.couldWinBack}</span>
              <b>{money(result.gaining)}<small> {t.perMo}</small></b>
            </div>
            <div className="calc-kpi calc-kpi-net">
              <span className="calc-kpi-label">{t.netGain}</span>
              <b>{money(result.net)}<small> {t.perMo}</small></b>
              <span className="calc-kpi-hint">{t.netHint}</span>
            </div>
          </div>

          {ranking.rows.length > 0 && (
            <div className="calc-breakdown">
              <h3>{t.breakdownTitle}</h3>
              {ranking.rows.map((row, idx) => (
                <div className={`calc-bar${idx === 0 ? ' calc-bar-top' : ''}`} key={row.track}>
                  <div className="calc-bar-label">
                    <span className="calc-bar-name">{idx + 1}. {TRACK_INFO[row.track].label[lang]}</span>
                    {idx === 0 && <span className="calc-start-badge">{t.startHere}</span>}
                    <span className="calc-bar-amt">{money(row.amount)} {t.perMo} · {Math.round(row.pct)}%</span>
                  </div>
                  <div className="calc-bar-track" role="img" aria-label={`${TRACK_INFO[row.track].label[lang]}: ${money(row.amount)} ${t.perMo}, ${Math.round(row.pct)}% ${t.ofTotal}`}>
                    <div className="calc-bar-fill" style={{ width: `${Math.max(3, maxBar ? (row.amount / maxBar) * 100 : 0)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="calc-cta">
            <p className="calc-cta-title">{t.pilotBox}</p>
            <p className="calc-cta-text">{t.pilotBoxText}</p>
            {/* Two clear options: Get started opens the self-serve
                pilot signup form prefilled from the calculator;
                Book free setup books a call instead. No email compose. */}
            <div className="calc-cta-row">
              <a className="calc-book" href={`/pilot-signup?${new URLSearchParams({
                    ...(lang === 'es' ? { lang: 'es' } : {}),
                    ...(gate.name.trim() ? { name: gate.name.trim() } : {}),
                    ...(gate.business.trim() ? { business: gate.business.trim() } : {}),
                    ...(gate.email.trim() ? { email: gate.email.trim() } : {}),
                    ...(gate.phone.trim() ? { phone: gate.phone.trim() } : {}),
                    monthlyLeak: String(Math.round(result.gaining)),
                    ...(ranking.rows[0] ? { biggestLeak: ranking.rows[0].track } : {}),
                    ...(selected.length ? { tracks: selected.join(',') } : {}),
                    niche: businessLabelEn(),
                    ...(inputs.value ? { jobValue: String(inputs.value) } : {}),
                    calculatorAnswers: [
                      `Business type: ${businessLabelEn()}`,
                      ...(selected.length ? [`Checked: ${selected.join(', ')}`] : []),
                      ...(crew ? [`Crew size: ${crew}`] : []),
                      ...(revenue ? [`Revenue: ${revenue}`] : []),
                      ...(who ? [`Who answers: ${who}`] : []),
                      ...(locations ? [`Locations: ${locations}`] : []),
                      ...Object.entries(inputs).map(([k, v]) => `${k}: ${v}`),
                      ...Object.entries(quiz).map(([k, v]) => `Quiz ${k}: ${JSON.stringify(v)}`),
                      `Could win back: $${Math.round(result.gaining)}/mo`,
                    ].join('\n'),
                  }).toString()}`}>{t.startPilot}</a>
              <a className="calc-book calc-book-alt" href={BOOKING_URL}>{t.book}</a>
            </div>
            <p className="calc-small">{t.startPilotNote}</p>
          </div>

          <div className="calc-icon-row" role="group" aria-label={t.shareToggle}>
            <button type="button" className="calc-icon-btn" aria-label={t.copySummary} title={t.copySummary}
              onClick={async () => {
                const clean = [
                  `${t.reportEyebrow}: ${money(result.gainingYear)} ${t.yearLabel}`,
                  `${t.losing}: ${money(result.losing)} ${t.perMo}`,
                  ...ranking.rows.map((r) => `${TRACK_INFO[r.track].label[lang]}: ${money(r.amount)} ${t.perMo} (${Math.round(r.pct)}%)`),
                  `${t.couldWinBack}: ${money(result.gaining)} ${t.perMo}`,
                  `${t.netGain}: ${money(result.net)} ${t.perMo}`,
                  `${t.pilotBox} ${t.book}: ${BOOKING_URL}`,
                ].join('\n');
                try { await navigator.clipboard.writeText(clean); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* clipboard unavailable */ }
              }}>
              {copied
                ? <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>
                : <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>}
            </button>
            <a className="calc-icon-btn" aria-label={t.shareEmail} title={t.shareEmail}
              href={`mailto:?subject=${encodeURIComponent(t.summaryTitle)}&body=${encodeURIComponent(`${t.losing}: ${money(result.losing)} ${t.perMo}\n${t.couldWinBack}: ${money(result.gaining)} ${t.perMo}\n${t.book}: ${BOOKING_URL}`)}`}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/></svg>
            </a>
            <a className="calc-icon-btn" aria-label={t.shareText} title={t.shareText}
              href={`sms:?&body=${encodeURIComponent(`${t.losing}: ${money(result.losing)} ${t.perMo}. ${t.couldWinBack}: ${money(result.gaining)} ${t.perMo}. ${t.book}: ${BOOKING_URL}`)}`}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
            </a>
            <button type="button" className="calc-icon-btn" aria-label={t.pdf} title={t.pdf} onClick={() => window.print()}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/></svg>
            </button>
          </div>
        </section>

        <p className="calc-small">{t.note}</p>

      </>
    );
  }

  function renderPrintSheet() {
    if (!showResult) return null;
    const today = new Date().toLocaleDateString(lang === 'es' ? 'es-US' : 'en-US', {
      month: 'long', day: 'numeric', year: 'numeric',
    });
    return (
      <div className="calc-print-sheet" aria-hidden="true">
        <div className="calc-print-head">
          <h2>
            {t.summaryTitle}
            {gate.business.trim() ? ` ${t.summaryFor} ${gate.business.trim()}` : ''}
          </h2>
          <p>{businessLabel()} · {today}</p>
        </div>
        <div className="calc-print-big">{money(result.gainingYear)}</div>
        <p>{t.yearLabel}</p>
        <table>
          <tbody>
            {included.map((k) => (
              <tr key={k}>
                <td>{TRACK_INFO[k].label[lang]}</td>
                <td>{money(result.detail[k].recovered)} {t.perMo}</td>
              </tr>
            ))}
            <tr><td><b>{t.losing}</b></td><td>{money(result.losing)} {t.perMo}</td></tr>
            <tr><td><b>{t.couldWinBack}</b></td><td>{money(result.gaining)} {t.perMo}</td></tr>
            <tr><td>{t.assistant} ({t.pilotHint})</td><td>{money(PRICE)} {t.perMo}</td></tr>
            <tr><td><b>{t.netGain}</b></td><td>{money(result.net)} {t.perMo}</td></tr>
            <tr><td><b>{t.netYear}</b> ({t.netYearHint})</td><td>{money(result.netYear)}</td></tr>
          </tbody>
        </table>
        <div className="calc-print-offer">
          <b>{t.segment}: {segmentLabel()}</b><br />
          <b>{t.nextStep}:</b> {recommendation()}
          {ranking.rows.length > 0 && (
            <>
              <br />
              <b>{t.startHere}: {TRACK_INFO[ranking.rows[0].track].label[lang]}</b>,{' '}
              {money(ranking.rows[0].amount)} {t.perMo}, {Math.round(ranking.rows[0].pct)}% {t.ofTotal}.{' '}
              {trackText(niche, lang, ranking.rows[0].track, 'why', TRACK_INFO[ranking.rows[0].track].why[lang])}
            </>
          )}
          {breakEvenText() && <><br />{breakEvenText()}</>}
        </div>
        <div className="calc-print-offer">
          <b>{t.pilotBox}</b> {t.pilotBoxText}
        </div>
        <p>{t.book}: {BOOKING_URL}</p>
        <p className="calc-print-foot">{t.printFoot}</p>
      </div>
    );
  }

  const progressText =
    step === 'picker' && selected.length === 0
      ? t.pickStep
      : `${t.stepOf(Math.min(stepIdx, steps.length - 1) + 1, steps.length)}${step === 'result' ? ` - ${t.resultTitle.toLowerCase()}` : ''}`;

  const onResult = !demo && step === 'result' && showResult;
  return (
    <div className="calc-page" lang={lang}>
      {!onResult && (
        <>
          <h1>{t.title}</h1>
          <p className="calc-lede">{t.lede}</p>
          <p className="calc-small">{t.savedNote}</p>
          <div className="calc-presets">
            <button type="button" onClick={resetCalc}>{t.startOver}</button>
          </div>
        </>
      )}

      {!demo && !onResult && (
        <div className="calc-progress">
          <p className="calc-progress-text" aria-live="polite">{progressText}</p>
          <div
            className="calc-progress-bar"
            role="progressbar"
            aria-label={lang === 'es' ? 'Progreso de la calculadora' : 'Calculator progress'}
            aria-valuemin={1}
            aria-valuemax={steps.length}
            aria-valuenow={Math.min(stepIdx, steps.length - 1) + 1}
            aria-valuetext={progressText}
          >
            <div
              className="calc-progress-fill"
              style={{ width: `${((Math.min(stepIdx, steps.length - 1) + 1) / steps.length) * 100}%` }}
            />
          </div>
        </div>
      )}

      {demo ? (
        <>
          {renderPicker()}
          {renderCrew()}
          {renderRevenue()}
          {segment !== 'unknown' && renderWho()}
          {(segment === 'growing' || segment === 'large') && renderLocations()}
          {renderNiche()}
          {selected.length > 1 &&
            TRACKS.filter((k) => selected.includes(k)).map((track) => (
              <div key={track}>{renderQuizItem(track)}</div>
            ))}
          {selected.includes('speed') && (
            <section className="calc-card">{renderAdsFields()}</section>
          )}
          {effective.map((track) => renderTrack(track))}
          {renderResult()}
        </>
      ) : (
        <>
          {step === 'picker' && renderPicker()}
          {step === 'crew' && renderCrew()}
          {step === 'revenue' && renderRevenue()}
          {step === 'who' && renderWho()}
          {step === 'locations' && renderLocations()}
          {step === 'niche' && renderNiche()}
          {step.startsWith('quiz:') && renderQuizItem(step.slice(5) as Track)}
          {step.startsWith('ads:') &&
            renderAdsItem(step.slice(4) as 'capture' | 'spend' | 'leads' | 'missed')}
          {step.startsWith('gate:') && renderBranchGate(step.slice(5) as Track)}
          {step.startsWith('field:') &&
            (() => {
              const [, track, fieldId] = step.split(':') as [string, Track, InputId];
              const def = FIELDS[track].find((f) => f.id === fieldId);
              return def ? renderFieldStep(track, def) : null;
            })()}
          {step === 'result' && (showResult ? renderResult() : renderGate())}
          <nav className="calc-nav" aria-label={lang === 'es' ? 'Pasos de la calculadora' : 'Calculator steps'}>
            <button
              type="button"
              disabled={stepIdx === 0}
              aria-disabled={stepIdx === 0}
              onClick={goBack}
            >
              {t.back}
            </button>
            {['crew', 'revenue', 'who', 'locations'].includes(step) && (
              <button type="button" className="calc-skip" onClick={skipStep}>
                {t.skip}
              </button>
            )}
            {step !== 'result' && !isSingleSelectStep(step) && (
              <button type="button" className="calc-continue" onClick={goContinue}>
                {t.continueLabel}
              </button>
            )}
          </nav>
        </>
      )}

      {renderPrintSheet()}
    </div>
  );
}
