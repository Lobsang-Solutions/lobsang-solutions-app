import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
} from 'react';

/**
 * EN/ES i18n layer, mirroring the live static site exactly:
 *   1. ?lang=es|en in the URL wins,
 *   2. then the remembered choice in localStorage ("lobsang-lang"),
 *   3. then the browser language (Spanish browsers get Spanish),
 *   4. otherwise English.
 * Toggling persists to localStorage and updates ?lang in place
 * (the live site reloads; React does not need to).
 *
 * Whole pages translate, including automation, enterprise and
 * staffing bodies, headings, FAQ and alt text. Careers role
 * descriptions stay in English with a Spanish note (see
 * careers.bodyNote); headings and the application form translate.
 *
 * Integration (parent-owned files): wrap the app in <LangProvider>
 * (App.tsx) and drop <LangToggle /> into the header. Until then,
 * useLang() still works without a provider: every consumer shares
 * one module-level store, so toggles and labels stay in sync.
 */

export type Lang = 'en' | 'es';
export const LANG_STORAGE_KEY = 'lobsang-lang';
export const SUPPORTED_LANGS: readonly Lang[] = ['en', 'es'];

export function isLang(value: string | null | undefined): value is Lang {
  return value === 'en' || value === 'es';
}

/** Pure detection, exported for tests. Safe to call during prerender. */
export function detectInitialLang(
  search?: string,
  saved?: string | null,
  browserLanguages?: readonly string[],
): Lang {
  const fromUrl =
    search !== undefined
      ? new URLSearchParams(search).get('lang')?.toLowerCase()
      : typeof window !== 'undefined'
        ? new URLSearchParams(window.location.search)
            .get('lang')
            ?.toLowerCase()
        : undefined;
  if (isLang(fromUrl)) return fromUrl;

  let stored = saved;
  if (stored === undefined && typeof window !== 'undefined') {
    try {
      stored = window.localStorage.getItem(LANG_STORAGE_KEY);
    } catch {
      stored = null;
    }
  }
  const storedNorm = stored?.toLowerCase();
  if (isLang(storedNorm)) return storedNorm;

  const langs =
    browserLanguages ??
    (typeof navigator !== 'undefined'
      ? (navigator.languages?.length
          ? navigator.languages
          : [navigator.language ?? 'en'])
      : ['en']);
  return langs.some((l) => l.toLowerCase().startsWith('es')) ? 'es' : 'en';
}

/* ------------------------------------------------------------------ */
/* Dictionary. English is the source of truth; Spanish must cover     */
/* every key (enforced by the Record type below). Strings that exist  */
/* on the live site reuse its reviewed Spanish wording.               */
/* ------------------------------------------------------------------ */

const en = {
  /* nav / header */
  'nav.home': 'Home',
  'nav.automation': 'Automation',
  'nav.enterprise': 'Enterprise',
  'nav.careers': 'Careers',
  'nav.staffing': 'Staffing',
  'nav.about': 'About',
  'nav.contact': 'Contact',
  'nav.bookCall': 'Book a call',
  'nav.bookCallShort': 'Book',
  'nav.signUp': 'Sign up',
  'nav.call': 'Call {phone}',
  'nav.openMenu': 'Open menu',
  'nav.closeMenu': 'Close menu',
  'nav.main': 'Main',
  'nav.homeAria': 'Lobsang Solutions home',
  'header.language': 'Language / Idioma',
  'header.bookStaffingCall': 'Book a talent planning call',

  /* footer */
  'footer.privacy': 'Privacy Policy',
  'footer.terms': 'Terms of Service',
  'footer.blurb':
    'Our team brings together architects and engineers across cloud, AI, forward-deployed and production roles, at senior, manager and executive levels, people who have worked with multinational companies and organizations of various sizes. We staff government and enterprise teams across Texas and nationwide, and help local shops across the Austin area never miss a call.',
  'footer.serviceArea':
    'Local: Austin, Travis County and beyond · Staffing: Texas & nationwide',
  'shared.backHome': 'Back to homepage',
  'shared.orCall': 'or call',
  'about.kicker': 'About',
  'about.title': 'About Lobsang Solutions',
  'about.p1': 'We are based in Austin, Texas, in the Capital Area, at 1005 Congress Avenue, Suite 925. We serve two distinct groups of clients, based on their needs.',
  'about.p2': 'For our local businesses in Austin, Travis County and beyond, we provide a tried and tested revenue generation system. Your assistant answers in the business name, texts callers back in under a minute, and books jobs on the calendar, and handles everything in between, with your permission.',
  'about.p3': 'For government and enterprise teams, we provide IT staffing across Texas and nationwide: architects and engineers across cloud, AI, forward-deployed and production roles, at senior, manager and executive levels, along with web developers and front-end developers.',
  'contact.kicker': 'Contact',
  'contact.title': 'Get in touch',
  'contact.sub': 'Call, email, or book a time. You will reach us directly.',
  'contact.subNoPhone': 'Email us or book a time online. You will reach us directly.',
  'contact.phone': 'Phone',
  'contact.email': 'Email',
  'contact.office': 'Office',
  'contact.serviceArea': 'Service area',
  'chat.button': 'Chat with Jackie',
  'chat.title': 'Hi, I’m Jackie. How can we help?',
  'chat.sub': 'Pick the way that suits you. You will reach us directly.',
  'chat.textUs': 'Text us',
  'chat.emailUs': 'Email us',
  'chat.close': 'Close chat options',
  'chat.aria': 'Ways to reach Lobsang Solutions',
  'call.label': 'Call us',
  'call.note': 'If your dialer did not open, tap Call now to try again, or copy the number and dial it from your phone app.',
  'call.now': 'Call now',
  'call.copy': 'Copy number',
  'call.close': 'Close',
  'call.aria': 'Call Lobsang Solutions',
  'call.copied': 'Number copied.',
  'call.copyFailed': 'Copy failed. Please dial the number above.',

  /* home: hero + two paths (live chooser wording) */
  'home.answerLead': 'Answer in seconds.',
  'home.answer':
    'We help local businesses and staffing clients get found, get called, and get served.',
  'home.title': 'Never miss a call. Never miss the right person for the job.',
  'home.subLocal':
    'Lobsang Solutions LLC helps local businesses answer every call and book every job, and helps government and enterprise teams find the people they need.',
  'home.subStaffing':
    'Lobsang Solutions LLC helps local businesses answer every call and book every job. Government and enterprise teams get architects and engineers across cloud, AI, forward-deployed and production roles, at senior, manager and executive levels.',
  'home.bookAudit': 'Book a missed call audit',
  'home.bookStaffingCall': 'Book a talent planning call',
  'home.learnMore': 'Learn more',
  'home.choosePath': 'Choose your path',
  'home.services': 'Our services',
  'home.pathsTitle': 'Two problems. Two clear paths.',
  'home.pathsSub':
    'Local businesses losing jobs to missed calls, or government and enterprise teams needing engineers. Pick your path.',
  'home.localBadge': 'Local Businesses',
  'home.localTitle': 'Automation',
  'home.localHeading': 'Every call answered, even when you cannot pick up',
  'home.localBody':
    'Your missed-call assistant answers in your business name, texts back in under a minute, and books the job. Never miss a call.',
  'home.localLede':
    'For shops and crews who lose jobs when the phone rings on a job. Your assistant answers in your business name, texts the caller back, and books the job.',
  'home.localServing': 'Serving Austin, Travis County and beyond.',
  'home.localLink': 'Get your free missed-call audit',
  'home.localSeePage': 'See the local business page',
  'home.enterpriseBadge': 'Government & Enterprise',
  'home.enterpriseTitle': 'Enterprise',
  'home.enterpriseHeading': 'Engineers for the roles you need filled',
  'home.enterpriseBody':
    'IT staffing for government and enterprise teams across Texas and nationwide: architects, engineers and developers for every need.',
  'home.enterpriseLink': 'Find the right people',
  'home.enterpriseSeePage': 'See the government & enterprise page',
  'home.staffingBadge': 'IT Staffing Service',
  'home.staffingTitle': 'Staffing',
  'home.staffingBody':
    'The roles you need, sourced and vetted fast: senior architects, engineers, cloud, forward-deployed and AI engineers, and web and front-end developers.',
  'home.staffingLink': 'See the roles we staff',
  'home.notSure': 'Not sure where you fit? Call',
  'home.notSureEnd': 'and we will point you the right way.',
  'home.whyKicker': 'Why Lobsang Solutions',
  'home.whyTitle': 'Built for the teams who keep things running',
  'home.whySub':
    'Local businesses and large teams both face the same problem: the right call, or the right person, slips away while you are busy doing the work. We close that gap.',
  'home.calcCta': 'See what missed calls cost you',
  'home.localAlt': 'Plumber fixing copper pipes in a home',
  'home.enterpriseAlt': 'Team of engineers collaborating around monitors',
  'home.governmentAlt': 'Government and enterprise leaders in a formal meeting room',
  'home.staffingAlt': 'Engineers collaborating at computer screens',
  'home.card1Title': 'Every call answered',
  'home.card1Body':
    'Your assistant answers in your business name, texts callers back in under a minute, and books jobs on your calendar.',
  'home.card2Title': 'Right people, vetted by people who did the work',
  'home.card2Body':
    'Our team brings decades of software contracting experience, so candidates are checked against the actual role, not a keyword list.',
  'home.card3Title': 'Fast, with a straight answer',
  'home.card3Body':
    'Book a call and tell us what you need. We say plainly whether we are the right fit, and what happens next.',
  'home.faqKicker': 'Questions',
  'home.faqTitle': 'Frequently asked questions',
  'home.ctaTitle': 'Ready to talk?',
  'home.ctaText':
    'Book a short call and tell us what you need. Local shops can start with a free missed-call audit. Staffing teams can start with a conversation about the role.',

  /* careers */
  'careers.seoTitle': 'Careers & Contract Roles | Lobsang Solutions LLC',
  'careers.seoDescription':
    'Open contract requirements and talent pool roles in IT staffing: data engineering, forward-deployed and AI engineers, Epic analysts, React, TypeScript and Node engineers. Apply to Lobsang Solutions LLC.',
  'careers.tag': 'We are hiring, contract roles',
  'careers.title': 'Careers at Lobsang Solutions',
  'careers.intro':
    'Open contract requirements and talent pool roles for government and enterprise teams in Texas and nationwide. Browse the roles, apply once, and we reach out when a role matches. We always ask before submitting you to a client or partner.',
  'careers.spanishHelp':
    '¿Prefiere español? Escríbanos a {email} y le ayudamos en español.',
  'careers.bodyNote':
    'Note: role descriptions below are in English. Headings and the application form are in Spanish, and we are glad to help you in Spanish by email.',
  'careers.bookStaffingCall': 'Book a talent planning call',
  'careers.rolesHeading': 'Open roles and talent pool',
  'careers.searchLabel': 'Search roles or skills',
  'careers.searchPlaceholder': 'e.g. Fabric, Epic, React',
  'careers.categoryLabel': 'Category',
  'careers.categoryAll': 'All categories',
  'careers.statusLabel': 'Type',
  'careers.statusAll': 'Open + talent pool',
  'careers.statusOpenFilter': 'Open requirements',
  'careers.statusTalentPoolFilter': 'Talent pool',
  'careers.locationLabel': 'Location',
  'careers.locationAll': 'All locations',
  'careers.rolesShownOne': '1 role shown',
  'careers.rolesShown': '{count} roles shown',
  'careers.empty':
    'No roles match that search. Try clearing a filter, or apply to the talent pool below and tell us what you do.',
  'careers.clearFilters': 'Clear filters',
  'careers.statusOpen': 'Open requirement',
  'careers.statusTalentPool': 'Talent pool, future roles',
  'careers.start': 'Start: {start}',
  'careers.viewDetails': 'Role details',
  'careers.hideDetails': 'Hide details',
  'careers.applyForRole': 'Apply for this role',
  'careers.joinPool': 'Join the talent pool',
  'careers.applyHeading': 'Apply or join the talent pool',
  'careers.applyIntro':
    'One application covers the role you pick and future matching roles. Do not send your Social Security number, date of birth, or bank details. We never ask for those at application stage.',
  'careers.fieldRole': 'Role you are applying for',
  'careers.generalPool': 'General talent pool, future roles',
  'careers.fieldName': 'Full name',
  'careers.fieldEmail': 'Email',
  'careers.fieldPhone': 'Phone',
  'careers.fieldLocation': 'City and state',
  'careers.fieldLocationPlaceholder': 'e.g. Austin, TX',
  'careers.fieldAuth': 'Work authorization',
  'careers.authSelect': 'Select one',
  'careers.authCitizen': 'U.S. citizen',
  'careers.authGreenCard': 'Green card holder',
  'careers.authNoSponsorship': 'Authorized to work, no sponsorship needed',
  'careers.authSponsorship': 'Needs sponsorship',
  'careers.authC2c': 'Corp-to-corp through my company',
  'careers.fieldYears': 'Years of experience in this role',
  'careers.fieldSkills': 'Key skills and certifications',
  'careers.fieldSkillsPlaceholder':
    'e.g. Microsoft Fabric, Azure, SQL, 12 years',
  'careers.fieldResumeLink': 'Resume link (Drive, Dropbox, or portfolio)',
  'careers.fieldLinkedin': 'LinkedIn URL',
  'careers.fieldAvailability': 'Availability / start date',
  'careers.fieldAvailabilityPlaceholder':
    'e.g. January 2027, 2 weeks notice',
  'careers.fieldRate': 'Rate expectation (optional)',
  'careers.fieldRatePlaceholder': 'e.g. $95/hr C2C',
  'careers.fieldNotes': 'Anything we should know',
  'careers.fieldNotesPlaceholder':
    'Recent projects, clearances you hold, preferred work type (remote, hybrid, onsite)',
  'careers.optional': 'optional',
  'careers.consent':
    'I agree that Lobsang Solutions LLC may contact me about roles and, after asking me first, submit my resume to clients or staffing partners for roles that match.',
  'careers.howApplyingWorks': 'How applying works:',
  'careers.mailtoNotice':
    'this page cannot securely store resume files, so the button below opens your email app with your application filled in, addressed to {email}.',
  'careers.attachResume': 'Attach your resume file in the email app, then press send.',
  'careers.nothingSubmitted':
    'Nothing is submitted until you send that email. Prefer not to use email? Send your resume directly to {email} with the role title in the subject line.',
  'careers.submit': 'Open email app to apply',
  'careers.copy': 'Copy application text',
  'careers.copied':
    'Copied. Paste it into an email to {email} and attach your resume.',
  'careers.copyFailed':
    'Copy failed in this browser. Use the email button instead.',
  'careers.mailtoOpened':
    'Your email app should open with your application filled in. Attach your resume file there, then press send. Nothing is submitted until you send that email.',
  'careers.errorName': 'Please add your full name.',
  'careers.errorEmail': 'Please add a valid email address.',
  'careers.errorAuth': 'Please select your work authorization.',
  'careers.errorConsent':
    'Please tick the consent box so we may contact you and submit you, after asking first.',
  'careers.errorYears': 'Years of experience must be a number from 0 to 60.',
  'careers.errorUrl': 'Please enter a full link starting with https://',
  'careers.howHeading': 'How our staffing works',
  'careers.howBody':
    'We recruit for a role once a client or partner commits to it. We do not keep a bench and we do not promise a job that does not exist yet. Talent pool roles mean we collect strong candidates now so we can move fast when the requirement lands.',
  'careers.privacyNote': 'See our {privacy} for how we handle your information.',

  /* automation page */
  'automation.heroKicker': 'For Local Businesses',
  'automation.heroTitle': 'Your phone rang while you were on a job. You missed a $5,000 job.',
  'automation.heroSub1': 'A missed call is a customer calling your competitor next.',
  'automation.heroSub2': 'Your personal assistant answers every call in your business name, texts the caller back in under a minute, and books the job on your calendar.',
  'automation.heroSub3': 'Plumbers, HVAC, electricians, roofers, and every local shop that loses jobs while the phone rings.',
  'automation.heroCta': 'Get your free missed-call audit',
  'automation.heroHow': 'See how it works',
  'automation.proof1Strong': '<1 min',
  'automation.proof1': 'Text back after a missed call',
  'automation.proof2Strong': 'Your name',
  'automation.proof2': 'Answers in your business name',
  'automation.proof3Strong': 'On your calendar',
  'automation.proof3': 'Jobs booked straight away',
  'automation.heroAlt': 'Tradesperson holding ductwork and talking on the phone',
  'automation.heroCardTitle': 'Missed call at 2:14 PM',
  'automation.heroCardStrong': 'Text sent in under a minute',
  'automation.heroCardBody': 'Customer booked for Thursday, 9 AM',
  'automation.problemKicker': 'The problem',
  'automation.problemTitle': 'You are on a job. The phone rings. The job goes to the next shop.',
  'automation.problemSub': 'Your customers call once. If nobody picks up, they call the next name on the list. Every missed call is money walking away.',
  'automation.problem1Title': 'The phone rings on a job',
  'automation.problem1Body': 'You are under a sink, up a ladder, or driving between calls. You cannot pick up.',
  'automation.problem2Title': 'The caller tries the next shop',
  'automation.problem2Body': 'Most callers do not leave a message. They call the next name they find.',
  'automation.problem3Title': 'The job is gone before you check voicemail',
  'automation.problem3Body': 'By the time you call back, the job is booked. The customer is gone.',
  'automation.problemNote': 'The phone is your front door. When it rings and nobody answers, the door is closed.',
  'automation.howKicker': 'How it works',
  'automation.howTitle': 'Every call answered, every job booked',
  'automation.howSub': 'Three steps. No new phone number. No app to learn. It works with the number you already use.',
  'automation.step1Title': 'Your assistant answers',
  'automation.step1Body': 'When you miss a call, your assistant answers in your business name, the way you would. You name your assistant, and your customers hear your shop, not a call center.',
  'automation.step2Title': 'Texts back in under a minute',
  'automation.step2Body': 'The caller gets a text right away, while they are still looking for help. No waiting. No second call to the next shop.',
  'automation.step3Title': 'Books the job on your calendar',
  'automation.step3Body': 'Your assistant finds out what the caller needs, books the appointment, and puts it on your calendar. You see the job, the name, and the number.',
  'automation.getKicker': 'What you get',
  'automation.getTitle': 'Everything you need to stop losing jobs to missed calls',
  'automation.getSub': 'One setup. One monthly price. No surprises.',
  'automation.feat1Title': 'Missed-call text back',
  'automation.feat1Body': 'Every missed call gets a text in under a minute, in your business name.',
  'automation.feat2Title': 'Booking on your calendar',
  'automation.feat2Body': 'Jobs go straight onto your calendar, with the customer name and number.',
  'automation.feat3Title': 'Follow-up texts',
  'automation.feat3Body': 'Callers who do not book right away get a polite follow-up, so the job does not slip away.',
  'automation.feat4Title': 'Review requests',
  'automation.feat4Body': 'Happy customers get a short text asking for a review, so your Google rating grows.',
  'automation.feat5Title': 'One place for calls, texts, and bookings',
  'automation.feat5Body': 'Every call, text, and booking is kept in one place, so nothing is lost in a notebook or a phone.',
  'automation.feat6Title': 'Set up for you',
  'automation.feat6Body': 'We set it up with you, in your business name, with your hours and your services. You do not touch a thing.',
  'automation.auditKicker': 'Free missed-call audit',
  'automation.auditTitle': 'Find out what missed calls cost you',
  'automation.auditSub': 'A free 30-minute call. We look at how your calls are handled today and show you where jobs are slipping away. No pressure, no obligation.',
  'automation.auditCallTitle': 'What happens on the audit call',
  'automation.auditCheck1': 'We ask how your calls are handled today',
  'automation.auditCheck2': 'We show you where jobs slip away',
  'automation.auditCheck3': 'We tell you what your assistant would do differently',
  'automation.auditCheck4': 'You decide if you want to try it',
  'automation.auditCta': 'Book your free audit',
  'automation.costLabel': 'What it costs',
  'automation.pricePerMonth': '/month',
  'automation.priceNote': 'after a free 30-day pilot',
  'automation.tick1': 'Free 30-day pilot, no card needed',
  'automation.tick2': 'Missed-call text back in under a minute',
  'automation.tick3': 'Booking straight onto your calendar',
  'automation.tick4': 'Follow-up texts and review requests',
  'automation.tick5': 'Set up for you, in your business name',
  'automation.costFoot': 'One missed job can cost more than a month. The audit is free.',
  'automation.whoKicker': 'Who it is for',
  'automation.whoTitle': 'Built for shops and crews who work with their hands',
  'automation.whoSub': 'If the phone rings while you are on a job, this is for you.',
  'automation.chip1': 'Plumbers',
  'automation.chip2': 'HVAC',
  'automation.chip3': 'Electricians',
  'automation.chip4': 'Roofers',
  'automation.chip5': 'Garage door',
  'automation.chip6': 'Locksmiths',
  'automation.chip7': 'Tree removal',
  'automation.chip8': 'Towing',
  'automation.chip9': 'Auto detailing',
  'automation.chip10': 'General contractors',
  'automation.whoNote': 'If your trade is not listed, ask us. If you lose jobs to missed calls, it fits.',
  'automation.faqKicker': 'Questions',
  'automation.faqTitle': 'Questions local owners ask',
  'automation.faq1q': 'Do I need to change my phone number?',
  'automation.faq1a': 'No. The assistant works with the business number you already use.',
  'automation.faq2q': 'Will callers know it is not me?',
  'automation.faq2a': 'Your assistant answers in your business name, the way you would. You name your assistant, and your customers hear your shop, not a call center.',
  'automation.faq3q': 'What happens after the free 30-day pilot?',
  'automation.faq3a': 'After the pilot, the price is $495 a month. We state the price in plain terms before any work starts, and the audit itself is free.',
  'automation.faq4q': 'How fast does it text a caller back?',
  'automation.faq4a': 'In under a minute. A missed call turns into a text conversation right away.',
  'automation.faq5q': 'Can it book jobs on my calendar?',
  'automation.faq5a': 'Yes. Your assistant finds out what the caller needs, books the appointment, and puts it on your calendar.',
  'automation.faq6q': 'What if a caller just wants a price?',
  'automation.faq6a': 'Your assistant asks what they need and books the visit, or takes a message for you, the way you tell us to handle it.',
  'automation.faq7q': 'Do you build websites too?',
  'automation.faq7a': 'Yes. We build clean, professional websites for local businesses. The site says what you do, where you work, and how to reach you, with tap-to-call and online booking built in.',
  'automation.faq8q': 'Where do you work?',
  'automation.faq8a': 'Austin, Travis County and beyond.',
  'automation.ctaTitle': 'Ready to talk?',
  'automation.ctaText': 'Book a free missed-call audit. Thirty minutes. We show you where jobs slip away, and what your assistant would do differently.',
  'automation.ctaButton': 'Book a missed call audit',

  /* enterprise page */
  'enterprise.heroKicker': 'For Government & Enterprise',
  'enterprise.heroTitle': 'The right people for the job, on your team, fast.',
  'enterprise.heroSub1': 'IT staffing for government and enterprise teams across Texas and nationwide.',
  'enterprise.heroSub2': 'Architects and engineers across cloud, AI, forward-deployed and production roles, at senior, manager and executive levels, along with web developers and front-end developers.',
  'enterprise.bookCall': 'Book a project scoping call',
  'enterprise.seeRoles': 'See the roles we staff',
  'enterprise.proof1Strong': 'Texas & nationwide',
  'enterprise.proof1': 'Staffing across the whole state and the country',
  'enterprise.proof2Strong': 'Decades of experience',
  'enterprise.proof2': 'Software contracting, at every level',
  'enterprise.proof3Strong': 'Vetted by people who did the work',
  'enterprise.proof3': 'Checked against the actual role',
  'enterprise.heroAlt': 'Government and enterprise leaders in a formal meeting room',
  'enterprise.heroCardTitle': 'A role to fill?',
  'enterprise.heroCardStrong': 'Tell us the role and the timeline',
  'enterprise.heroCardBody': 'We give you a straight answer on the first call',
  'enterprise.problemKicker': 'The problem',
  'enterprise.problemTitle': 'Hiring takes months. The work cannot wait.',
  'enterprise.problemSub': 'A role sits open. The team is stretched. The project moves slower every week it stays empty.',
  'enterprise.problem1Title': 'The role stays open',
  'enterprise.problem1Body': 'Requisitions, approvals, and interviews stretch for weeks. The work piles up.',
  'enterprise.problem2Title': 'The team stretches thin',
  'enterprise.problem2Body': 'The people you have cover the gap. They burn out, and the quality slips.',
  'enterprise.problem3Title': 'The wrong hire costs more',
  'enterprise.problem3Body': 'A hire who does not fit the role costs months to undo. The team pays for it twice.',
  'enterprise.problemNote': 'You do not need more resumes. You need the right person, checked against the actual work.',
  'enterprise.howKicker': 'How it works',
  'enterprise.howTitle': 'From a short call to a person on your team',
  'enterprise.howSub': 'Three steps. No long process. No surprises.',
  'enterprise.step1Title': 'Tell us the role',
  'enterprise.step1Body': 'On a short call, tell us the role, the team it joins, and the timeline. We say plainly whether we are the right fit.',
  'enterprise.step2Title': 'We put forward people who match',
  'enterprise.step2Body': 'We source and vet candidates against the actual role: the skills it needs, the level it needs, and the work the team is doing.',
  'enterprise.step3Title': 'They join your team',
  'enterprise.step3Body': 'The person joins your team and works under your direction, for the length of the engagement you need.',
  'enterprise.whoKicker': 'Who we staff',
  'enterprise.whoTitle': 'Architects and engineers, at every level',
  'enterprise.whoSub': 'Senior, manager and executive levels, across the roles your teams actually need.',
  'enterprise.role1Title': 'Architects',
  'enterprise.role1Body': 'Senior architects who design the systems your teams build on.',
  'enterprise.role2Title': 'Engineers',
  'enterprise.role2Body': 'Engineers across cloud, AI, forward-deployed and production roles.',
  'enterprise.role3Title': 'Web & front-end developers',
  'enterprise.role3Body': 'Web developers and front-end developers who ship the interfaces your users touch.',
  'enterprise.role4Title': 'Product engineers',
  'enterprise.role4Body': 'Product engineers who own the work end to end, from the problem to the shipped fix.',
  'enterprise.role5Title': 'AI engineers',
  'enterprise.role5Body': 'AI engineers who build and ship systems that use machine learning in production.',
  'enterprise.role6Title': 'Forward-deployed engineers',
  'enterprise.role6Body': 'Forward-deployed engineers who work inside your team, on your hardest problems, on site with the people who use the system.',
  'enterprise.whoNote': 'If the role you need is not listed, ask us. If it is software, we can likely help.',
  'enterprise.whyKicker': 'Why Lobsang Solutions',
  'enterprise.whyTitle': 'Decades of contracting experience, inside the teams you know',
  'enterprise.whySub': 'Our team has delivered work inside teams at some of the largest organizations in the country. That experience is what our vetting is built on.',
  'enterprise.logoAria': 'Organizations our team has worked with',
  'enterprise.why1Title': 'Vetted by people who did the work',
  'enterprise.why1Body': 'Candidates are checked by people with decades of software contracting experience, against the actual role.',
  'enterprise.why2Title': 'A straight answer on the first call',
  'enterprise.why2Body': 'We tell you plainly whether we are the right fit, and what the timeline looks like, before any work starts.',
  'enterprise.why3Title': 'Texas and nationwide',
  'enterprise.why3Body': 'We staff government and enterprise teams across the entire state of Texas and nationwide in the United States.',
  'enterprise.startKicker': 'Get started',
  'enterprise.startTitle': 'Start with a short conversation',
  'enterprise.startSub': 'Book a call and tell us the role you need filled. The first step is a short conversation about the role, the team, and the timeline.',
  'enterprise.callTitle': 'What happens on the first call',
  'enterprise.check1': 'You describe the role and the team it joins',
  'enterprise.check2': 'We say plainly whether we are the right fit',
  'enterprise.check3': 'We discuss the rate for the role',
  'enterprise.check4': 'We give you a straight timeline',
  'enterprise.costLabel': 'What it costs',
  'enterprise.costPrice': 'Discussed on the first call',
  'enterprise.costNote': 'before any placement work starts',
  'enterprise.tick1': 'Pricing depends on the role and the level needed',
  'enterprise.tick2': 'Staff augmentation: people join your team',
  'enterprise.tick3': 'They work under your direction',
  'enterprise.tick4': 'For the length of the engagement you need',
  'enterprise.tick5': 'Texas and nationwide',
  'enterprise.costFoot': 'The rate for a role is discussed on the first call, before any placement work starts.',
  'enterprise.faqKicker': 'Questions',
  'enterprise.faqTitle': 'Questions government and enterprise teams ask',
  'enterprise.faq1q': 'What IT roles do you staff?',
  'enterprise.faq1a': 'Architects and engineers across cloud, AI, forward-deployed and production roles, at senior, manager and executive levels, along with web developers and front-end developers.',
  'enterprise.faq2q': 'Where do you provide IT staffing?',
  'enterprise.faq2a': 'Across the entire state of Texas and nationwide in the United States. We are based in Austin, Texas, and out-of-state clients are welcome.',
  'enterprise.faq3q': 'How does the staffing process work?',
  'enterprise.faq3a': 'You tell us the role, the team it joins, and the timeline on a short call. We say plainly whether we are the right fit. If we are, we put forward people who match the role.',
  'enterprise.faq4q': 'How are candidates vetted?',
  'enterprise.faq4a': 'People who have done the work do the vetting. Our team has decades of software contracting experience, so candidates are checked against the actual role: the skills it needs, the level it needs, and the work the team is doing.',
  'enterprise.faq5q': 'How fast can you present candidates?',
  'enterprise.faq5a': 'It depends on the role and how specialized it is. Common roles move faster than rare ones. We give you a straight timeline on the first call, based on the role in front of us.',
  'enterprise.faq6q': 'What types of staffing do you offer?',
  'enterprise.faq6a': 'Staff augmentation. The people we supply join your team and work under your direction, for the length of the engagement you need. The shape of the engagement is agreed on the first call, before any work starts.',
  'enterprise.faq7q': 'How does pricing work for IT staffing?',
  'enterprise.faq7a': 'Pricing depends on the role, the level of experience needed, and how long you need the person. We discuss the rate for a role on the first call, before any placement work starts.',
  'enterprise.faq8q': 'How do we get started?',
  'enterprise.faq8a': 'Book a project scoping call or email contact@lobsangsolutions.com. The first step is a short conversation about the role you need filled.',
  'enterprise.ctaTitle': 'Ready to talk?',
  'enterprise.ctaText': 'Book a call and describe the role, the team, and the timeline. We say plainly whether we are the right fit.',
  'enterprise.ctaButton': 'Book a project scoping call',
  'enterprise.capabilityBriefing': 'Schedule a capability briefing',

  /* staffing page */
  'staffing.heroKicker': 'IT Staffing Service',
  'staffing.heroTitle': 'The roles you need, sourced and vetted fast.',
  'staffing.heroSub1': 'IT staffing for government and enterprise teams across Texas and nationwide.',
  'staffing.heroSub2': 'Senior architects, engineers, cloud, forward-deployed and AI engineers, product engineers, and web and front-end developers. On 1099 or W2.',
  'staffing.heroSub3': 'Tell us the role. We source and vet candidates for it, fast, once you describe it. No bench, no promises we cannot keep.',
  'staffing.bookCall': 'Book a talent planning call',
  'staffing.seeRoles': 'See the roles',
  'staffing.proof1Strong': 'Texas & nationwide',
  'staffing.proof1': 'Staffing across the whole state and the country',
  'staffing.proof2Strong': '1099 or W2',
  'staffing.proof2': 'The engagement shape you need',
  'staffing.proof3Strong': 'Fast sourcing',
  'staffing.proof3': 'Sourced and vetted after you describe the role',
  'staffing.heroAlt': 'Engineers collaborating at computer screens',
  'staffing.heroCardTitle': 'A role to fill?',
  'staffing.heroCardStrong': 'Tell us the role and the timeline',
  'staffing.heroCardBody': 'We give you a straight answer on the first call',
  'staffing.rolesKicker': 'Roles we staff',
  'staffing.rolesTitle': 'Architects and engineers, at every level',
  'staffing.rolesSub': 'Senior, manager and executive levels, across the roles your teams actually need.',
  'staffing.role1Title': 'Senior architects',
  'staffing.role1Body': 'Senior architects who design the systems your teams build on.',
  'staffing.role2Title': 'Engineers',
  'staffing.role2Body': 'Engineers across cloud, AI, forward-deployed and production roles.',
  'staffing.role3Title': 'Cloud engineers',
  'staffing.role3Body': 'Cloud engineers who build and run the systems your teams depend on.',
  'staffing.role4Title': 'Forward-deployed engineers',
  'staffing.role4Body': 'Forward-deployed engineers who work inside your team, on your hardest problems, on site with the people who use the system.',
  'staffing.role5Title': 'AI engineers',
  'staffing.role5Body': 'AI engineers who build and ship systems that use machine learning in production.',
  'staffing.role6Title': 'Product engineers',
  'staffing.role6Body': 'Product engineers who own the work end to end, from the problem to the shipped fix.',
  'staffing.role7Title': 'Web developers',
  'staffing.role7Body': 'Web developers who build the applications and services your teams run on.',
  'staffing.role8Title': 'Front-end developers',
  'staffing.role8Body': 'Front-end developers who ship the interfaces your users touch.',
  'staffing.rolesNote': 'If the role you need is not listed, ask us. If it is software, we can likely help.',
  'staffing.howKicker': 'How it works',
  'staffing.howTitle': 'Fast sourcing, after you describe the role',
  'staffing.howSub': 'We do not keep a bench of candidates waiting. When you tell us the role, we source and vet people for it, fast.',
  'staffing.step1Title': 'Tell us the role',
  'staffing.step1Body': 'On a short call, tell us the role, the team it joins, and the timeline. We say plainly whether we are the right fit.',
  'staffing.step2Title': 'We source and vet',
  'staffing.step2Body': 'We source candidates for the role and vet them against the actual work: the skills it needs, the level it needs, and what the team is doing.',
  'staffing.step3Title': 'They join your team',
  'staffing.step3Body': 'The person joins your team and works under your direction, on 1099 or W2, for the length of the engagement you need.',
  'staffing.howNote': 'We source after you commit to the role, so the people we put forward are the right match for the work in front of you, not whoever happened to be available.',
  'staffing.engageKicker': 'Engagement',
  'staffing.engageTitle': 'Staff augmentation, your way',
  'staffing.engageSub': 'The people we supply join your team and work under your direction, for the length of the engagement you need.',
  'staffing.engage1Title': '1099 or W2',
  'staffing.engage1Body': 'Contract or W2, whichever fits how your team engages people. The shape of the engagement is agreed on the first call, before any work starts.',
  'staffing.engage2Title': 'Texas and nationwide',
  'staffing.engage2Body': 'We staff government and enterprise teams across the entire state of Texas and nationwide in the United States.',
  'staffing.engage3Title': 'Vetted by people who did the work',
  'staffing.engage3Body': 'Our team brings decades of software contracting experience, so candidates are checked against the actual role, not a keyword list.',
  'staffing.startKicker': 'Get started',
  'staffing.startTitle': 'Start with a short conversation',
  'staffing.startSub': 'Book a call and tell us the role you need filled. The first step is a short conversation about the role, the team, and the timeline.',
  'staffing.callTitle': 'What happens on the first call',
  'staffing.check1': 'You describe the role and the team it joins',
  'staffing.check2': 'We say plainly whether we are the right fit',
  'staffing.check3': 'We discuss the rate for the role',
  'staffing.check4': 'We give you a straight timeline',
  'staffing.costLabel': 'What it costs',
  'staffing.costPrice': 'Discussed on the first call',
  'staffing.costNote': 'before any placement work starts',
  'staffing.tick1': 'Pricing depends on the role and the level needed',
  'staffing.tick2': 'Staff augmentation: people join your team',
  'staffing.tick3': 'They work under your direction',
  'staffing.tick4': '1099 or W2, for the length you need',
  'staffing.tick5': 'Texas and nationwide',
  'staffing.costFoot': 'The rate for a role is discussed on the first call, before any placement work starts.',
  'staffing.faqKicker': 'Questions',
  'staffing.faqTitle': 'Questions teams ask about staffing',
  'staffing.faq1q': 'What IT roles do you staff?',
  'staffing.faq1a': 'Senior architects, engineers, cloud, forward-deployed and AI engineers, product engineers, and web and front-end developers, at senior, manager and executive levels.',
  'staffing.faq2q': 'Do you keep a bench of candidates?',
  'staffing.faq2a': 'No. We source and vet candidates for the role once you describe it. That way the people we put forward are the right match for the work in front of you, not whoever happened to be available.',
  'staffing.faq3q': 'How does the staffing process work?',
  'staffing.faq3a': 'You tell us the role, the team it joins, and the timeline on a short call. We say plainly whether we are the right fit. If we are, we put forward people who match the role.',
  'staffing.faq4q': 'How are candidates vetted?',
  'staffing.faq4a': 'People who have done the work do the vetting. Our team has decades of software contracting experience, so candidates are checked against the actual role: the skills it needs, the level it needs, and the work the team is doing.',
  'staffing.faq5q': 'How fast can you present candidates?',
  'staffing.faq5a': 'It depends on the role and how specialized it is. Common roles move faster than rare ones. We give you a straight timeline on the first call, based on the role in front of us.',
  'staffing.faq6q': 'Do you staff on 1099 or W2?',
  'staffing.faq6a': 'Both. The shape of the engagement is agreed on the first call, before any work starts.',
  'staffing.faq7q': 'Where do you provide IT staffing?',
  'staffing.faq7a': 'Across the entire state of Texas and nationwide in the United States. We are based in Austin, Texas, and out-of-state clients are welcome.',
  'staffing.faq8q': 'How does pricing work for IT staffing?',
  'staffing.faq8a': 'Pricing depends on the role, the level of experience needed, and how long you need the person. We discuss the rate for a role on the first call, before any placement work starts.',
  'staffing.faq9q': 'How do we get started?',
  'staffing.faq9a': 'Book a talent planning call or email contact@lobsangsolutions.com. The first step is a short conversation about the role you need filled.',
  'staffing.ctaTitle': 'Ready to talk?',
  'staffing.ctaText': 'Book a call and describe the role, the team, and the timeline. We say plainly whether we are the right fit.',
  'staffing.ctaButton': 'Book a talent planning call',
} as const;

export type TranslationKey = keyof typeof en;

const es: Record<TranslationKey, string> = {
  'nav.home': 'Inicio',
  'nav.automation': 'Automatización',
  'nav.enterprise': 'Empresas',
  'nav.careers': 'Empleos',
  'nav.staffing': 'Personal',
  'nav.about': 'Nosotros',
  'nav.contact': 'Contacto',
  /* Short form so the header button fits beside logo + EN/ES on
     phones and beside the full Spanish nav on desktop. */
  'nav.bookCall': 'Reservar llamada',
  'nav.bookCallShort': 'Reservar',
  'nav.signUp': 'Registrarse',
  'nav.call': 'Llamar al {phone}',
  'nav.openMenu': 'Abrir menú',
  'nav.closeMenu': 'Cerrar menú',
  'nav.main': 'Principal',
  'nav.homeAria': 'Inicio de Lobsang Solutions',
  'header.language': 'Language / Idioma',
  'header.bookStaffingCall': 'Reserve una llamada para planificar personal',

  'footer.privacy': 'Política de privacidad',
  'footer.terms': 'Términos del servicio',
  'footer.blurb':
    'Nuestro equipo reúne arquitectos e ingenieros de nube, inteligencia artificial, roles integrados con el cliente y producción, en niveles senior, gerencial y ejecutivo, personas que han trabajado con empresas multinacionales y organizaciones de distintos tamaños. Proveemos personal a equipos de gobierno y empresas en Texas y todo el país, y ayudamos a negocios locales del área de Austin a no perder ninguna llamada.',
  'footer.serviceArea':
    'Local: Austin, el condado de Travis y más allá · Personal: Texas y todo el país',
  'shared.backHome': 'Volver a la página principal',
  'shared.orCall': 'o llame al',
  'about.kicker': 'Nosotros',
  'about.title': 'Sobre Lobsang Solutions',
  'about.p1': 'Estamos en Austin, Texas, en el área de la capital, en 1005 Congress Avenue, Suite 925. Servimos a dos grupos distintos de clientes, según sus necesidades.',
  'about.p2': 'Para nuestros negocios locales en Austin, el condado de Travis y más allá, ofrecemos un sistema probado para generar ingresos. Su asistente contesta con el nombre del negocio, responde por texto en menos de un minuto y reserva trabajos en el calendario, y se encarga de todo lo demás, con su permiso.',
  'about.p3': 'Para equipos de gobierno y empresas, proveemos personal de tecnología en Texas y todo el país: arquitectos e ingenieros de nube, inteligencia artificial, roles integrados con el cliente y producción, en niveles senior, gerencial y ejecutivo, además de desarrolladores web y front-end.',
  'contact.kicker': 'Contacto',
  'contact.title': 'Póngase en contacto',
  'contact.sub': 'Llame, escriba o reserve un horario. Le atenderemos directamente.',
  'contact.subNoPhone': 'Escríbanos o reserve un horario en línea. Le atenderemos directamente.',
  'contact.phone': 'Teléfono',
  'contact.email': 'Correo electrónico',
  'contact.office': 'Oficina',
  'contact.serviceArea': 'Área de servicio',
  'chat.button': 'Chatee con Jackie',
  'chat.title': 'Hola, soy Jackie. ¿Cómo podemos ayudarle?',
  'chat.sub': 'Elija la forma que prefiera. Le atenderemos directamente.',
  'chat.textUs': 'Envíenos un texto',
  'chat.emailUs': 'Envíenos un correo',
  'chat.close': 'Cerrar opciones de chat',
  'chat.aria': 'Formas de contactar a Lobsang Solutions',
  'call.label': 'Llámenos',
  'call.note': 'Si su marcador no se abrió, toque Llamar ahora para intentarlo de nuevo, o copie el número y márquelo desde su teléfono.',
  'call.now': 'Llamar ahora',
  'call.copy': 'Copiar número',
  'call.close': 'Cerrar',
  'call.aria': 'Llamar a Lobsang Solutions',
  'call.copied': 'Número copiado.',
  'call.copyFailed': 'No se pudo copiar. Marque el número de arriba.',

  'home.answerLead': 'Respuesta en segundos.',
  'home.answer':
    'Ayudamos a negocios locales y clientes de personal a que los encuentren, los llamen y los atiendan.',
  'home.title':
    'Nunca pierda una llamada. Nunca pierda a la persona indicada para el trabajo.',
  'home.subLocal':
    'Lobsang Solutions LLC ayuda a negocios locales a contestar cada llamada y reservar cada trabajo, y ayuda a equipos de gobierno y empresas a encontrar a las personas que necesitan.',
  'home.subStaffing':
    'Lobsang Solutions LLC ayuda a negocios locales a contestar cada llamada y reservar cada trabajo. Los equipos de gobierno y empresas reciben arquitectos e ingenieros de nube, inteligencia artificial, roles integrados con el cliente y producción, en niveles senior, gerencial y ejecutivo.',
  'home.bookAudit': 'Reserve su auditoría de llamadas perdidas',
  'home.bookStaffingCall': 'Reserve una llamada para planificar personal',
  'home.learnMore': 'Más información',
  'home.choosePath': 'Elija su camino',
  'home.services': 'Nuestros servicios',
  'home.pathsTitle': 'Dos problemas. Dos caminos claros.',
  'home.pathsSub':
    'Negocios locales que pierden trabajos por llamadas perdidas, o equipos de gobierno y empresas que necesitan ingenieros. Elija su camino.',
  'home.localBadge': 'Negocios locales',
  'home.localTitle': 'Automatización',
  'home.localHeading': 'Cada llamada contestada, aunque usted no pueda atender',
  'home.localBody':
    'Su asistente de llamadas perdidas contesta con el nombre de su negocio, responde por texto en menos de un minuto y reserva el trabajo. Nunca pierda una llamada.',
  'home.localLede':
    'Para negocios y equipos que pierden trabajos cuando el teléfono suena durante un trabajo. Su asistente contesta con el nombre de su negocio, responde por mensaje de texto y reserva el trabajo.',
  'home.localServing': 'Servimos Austin, el condado de Travis y más allá.',
  'home.localLink': 'Pida su revisión gratuita de llamadas perdidas',
  'home.localSeePage': 'Ver la página para negocios locales',
  'home.enterpriseBadge': 'Gobierno y empresas',
  'home.enterpriseTitle': 'Empresas',
  'home.enterpriseHeading': 'Ingenieros para los puestos que necesita cubrir',
  'home.enterpriseBody':
    'Personal de tecnología para equipos de gobierno y empresas en Texas y todo el país: arquitectos, ingenieros y desarrolladores para cada necesidad.',
  'home.enterpriseLink': 'Encuentre a las personas indicadas',
  'home.enterpriseSeePage': 'Ver la página de gobierno y empresas',
  'home.staffingBadge': 'Servicio de personal de tecnología',
  'home.staffingTitle': 'Personal',
  'home.staffingBody':
    'Los puestos que necesita, buscados y verificados rápido: arquitectos senior, ingenieros, nube, ingenieros integrados con el cliente y de inteligencia artificial, y desarrolladores web y front-end.',
  'home.staffingLink': 'Ver los puestos que cubrimos',
  'home.notSure': '¿No sabe qué opción es para usted? Llame al',
  'home.notSureEnd': 'y le indicaremos el camino correcto.',
  'home.whyKicker': 'Por qué Lobsang Solutions',
  'home.whyTitle': 'Hecho para los equipos que mantienen todo funcionando',
  'home.whySub':
    'Los negocios locales y los equipos grandes tienen el mismo problema: la llamada correcta, o la persona correcta, se escapa mientras usted está ocupado trabajando. Nosotros cerramos esa brecha.',
  'home.calcCta': 'Vea cuánto le cuestan las llamadas perdidas',
  'home.localAlt': 'Plomero reparando tuberías de cobre en una casa',
  'home.enterpriseAlt': 'Equipo de ingenieros colaborando frente a monitores',
  'home.governmentAlt': 'Líderes de gobierno y empresas en una sala de reuniones formal',
  'home.staffingAlt': 'Ingenieros colaborando frente a pantallas de computadora',
  'home.card1Title': 'Cada llamada contestada',
  'home.card1Body':
    'Su asistente contesta con el nombre de su negocio, responde por texto en menos de un minuto y reserva trabajos en su calendario.',
  'home.card2Title': 'Las personas indicadas, verificadas por quienes hicieron el trabajo',
  'home.card2Body':
    'Nuestro equipo trae décadas de experiencia en contratos de software, así que los candidatos se verifican contra el puesto real, no contra una lista de palabras clave.',
  'home.card3Title': 'Rápido, con una respuesta directa',
  'home.card3Body':
    'Reserve una llamada y cuéntenos qué necesita. Le decimos con claridad si somos la opción indicada y qué sigue.',
  'home.faqKicker': 'Preguntas',
  'home.faqTitle': 'Preguntas frecuentes',
  'home.ctaTitle': '¿Listo para hablar?',
  'home.ctaText':
    'Reserve una llamada corta y cuéntenos qué necesita. Los negocios locales pueden empezar con una revisión gratuita de llamadas perdidas. Los equipos que buscan personal pueden empezar con una conversación sobre el puesto.',

  'careers.seoTitle': 'Empleos y puestos por contrato | Lobsang Solutions LLC',
  'careers.seoDescription':
    'Requisitos abiertos por contrato y puestos de reserva de talento en personal de tecnología: ingeniería de datos, ingenieros integrados con el cliente y de inteligencia artificial, analistas Epic, ingenieros React, TypeScript y Node. Postúlese a Lobsang Solutions LLC.',
  'careers.tag': 'Estamos contratando, puestos por contrato',
  'careers.title': 'Empleos en Lobsang Solutions',
  'careers.intro':
    'Requisitos abiertos por contrato y puestos de reserva de talento para equipos de gobierno y empresas en Texas y todo el país. Vea los puestos, postúlese una vez y le contactamos cuando un puesto coincida. Siempre le preguntamos antes de presentarle a un cliente o socio.',
  'careers.spanishHelp':
    '¿Prefiere español? Escríbanos a {email} y le ayudamos en español.',
  'careers.bodyNote':
    'Nota: las descripciones de los puestos están en inglés. Los títulos y el formulario de postulación están en español, y con gusto le ayudamos en español por correo.',
  'careers.bookStaffingCall': 'Reserve una llamada para planificar personal',
  'careers.rolesHeading': 'Puestos abiertos y reserva de talento',
  'careers.searchLabel': 'Buscar puestos o habilidades',
  'careers.searchPlaceholder': 'ej. Fabric, Epic, React',
  'careers.categoryLabel': 'Categoría',
  'careers.categoryAll': 'Todas las categorías',
  'careers.statusLabel': 'Tipo',
  'careers.statusAll': 'Abiertos + reserva de talento',
  'careers.statusOpenFilter': 'Requisitos abiertos',
  'careers.statusTalentPoolFilter': 'Reserva de talento',
  'careers.locationLabel': 'Ubicación',
  'careers.locationAll': 'Todas las ubicaciones',
  'careers.rolesShownOne': '1 puesto mostrado',
  'careers.rolesShown': '{count} puestos mostrados',
  'careers.empty':
    'Ningún puesto coincide con esa búsqueda. Quite un filtro, o postúlese a la reserva de talento abajo y cuéntenos qué hace.',
  'careers.clearFilters': 'Quitar filtros',
  'careers.statusOpen': 'Requisito abierto',
  'careers.statusTalentPool': 'Reserva de talento, puestos futuros',
  'careers.start': 'Inicio: {start}',
  'careers.viewDetails': 'Detalles del puesto',
  'careers.hideDetails': 'Ocultar detalles',
  'careers.applyForRole': 'Postularme a este puesto',
  'careers.joinPool': 'Unirme a la reserva de talento',
  'careers.applyHeading': 'Postúlese o únase a la reserva de talento',
  'careers.applyIntro':
    'Una postulación cubre el puesto que elija y futuros puestos que coincidan. No envíe su número de Seguro Social, fecha de nacimiento ni datos bancarios. Nunca pedimos eso al postularse.',
  'careers.fieldRole': 'Puesto al que se postula',
  'careers.generalPool': 'Reserva general de talento, puestos futuros',
  'careers.fieldName': 'Nombre completo',
  'careers.fieldEmail': 'Correo electrónico',
  'careers.fieldPhone': 'Teléfono',
  'careers.fieldLocation': 'Ciudad y estado',
  'careers.fieldLocationPlaceholder': 'ej. Austin, TX',
  'careers.fieldAuth': 'Autorización de trabajo',
  'careers.authSelect': 'Seleccione una opción',
  'careers.authCitizen': 'Ciudadano de EE. UU.',
  'careers.authGreenCard': 'Residente permanente (green card)',
  'careers.authNoSponsorship': 'Autorizado para trabajar, sin patrocinio',
  'careers.authSponsorship': 'Necesita patrocinio',
  'careers.authC2c': 'Corp-to-corp por medio de mi empresa',
  'careers.fieldYears': 'Años de experiencia en este puesto',
  'careers.fieldSkills': 'Habilidades y certificaciones clave',
  'careers.fieldSkillsPlaceholder':
    'ej. Microsoft Fabric, Azure, SQL, 12 años',
  'careers.fieldResumeLink': 'Enlace a su currículum (Drive, Dropbox o portafolio)',
  'careers.fieldLinkedin': 'URL de LinkedIn',
  'careers.fieldAvailability': 'Disponibilidad / fecha de inicio',
  'careers.fieldAvailabilityPlaceholder':
    'ej. enero de 2027, aviso de 2 semanas',
  'careers.fieldRate': 'Tarifa esperada (opcional)',
  'careers.fieldRatePlaceholder': 'ej. $95/hr C2C',
  'careers.fieldNotes': 'Algo que debamos saber',
  'careers.fieldNotesPlaceholder':
    'Proyectos recientes, autorizaciones que tenga, tipo de trabajo preferido (remoto, híbrido, presencial)',
  'careers.optional': 'opcional',
  'careers.consent':
    'Acepto que Lobsang Solutions LLC me contacte sobre puestos y, después de preguntarme primero, presente mi currículum a clientes o socios de personal para puestos que coincidan.',
  'careers.howApplyingWorks': 'Cómo funciona la postulación:',
  'careers.mailtoNotice':
    'esta página no puede guardar archivos de currículum de forma segura, así que el botón de abajo abre su aplicación de correo con su postulación completada, dirigida a {email}.',
  'careers.attachResume':
    'Adjunte su archivo de currículum en la aplicación de correo y luego presione enviar.',
  'careers.nothingSubmitted':
    'Nada se envía hasta que usted envíe ese correo. ¿Prefiere no usar el correo? Envíe su currículum directamente a {email} con el título del puesto en el asunto.',
  'careers.submit': 'Abrir la aplicación de correo para postularme',
  'careers.copy': 'Copiar el texto de la postulación',
  'careers.copied':
    'Copiado. Péguelo en un correo a {email} y adjunte su currículum.',
  'careers.copyFailed':
    'No se pudo copiar en este navegador. Use el botón de correo.',
  'careers.mailtoOpened':
    'Su aplicación de correo debería abrirse con su postulación completada. Adjunte allí su archivo de currículum y presione enviar. Nada se envía hasta que usted envíe ese correo.',
  'careers.errorName': 'Agregue su nombre completo.',
  'careers.errorEmail': 'Agregue un correo electrónico válido.',
  'careers.errorAuth': 'Seleccione su autorización de trabajo.',
  'careers.errorConsent':
    'Marque la casilla de consentimiento para que podamos contactarle y presentarle, preguntándole primero.',
  'careers.errorYears': 'Los años de experiencia deben ser un número de 0 a 60.',
  'careers.errorUrl': 'Ingrese un enlace completo que empiece con https://',
  'careers.howHeading': 'Cómo funciona nuestro servicio de personal',
  'careers.howBody':
    'Reclutamos para un puesto cuando un cliente o socio se compromete con él. No mantenemos una banca de candidatos ni prometemos un trabajo que aún no existe. Los puestos de reserva de talento significan que reunimos buenos candidatos ahora para movernos rápido cuando llegue el requisito.',
  'careers.privacyNote':
    'Vea nuestra {privacy} para saber cómo manejamos su información.',

  /* automation page */
  'automation.heroKicker': 'Para negocios locales',
  'automation.heroTitle': 'Su teléfono sonó mientras estaba en un trabajo. Perdió un trabajo de $5,000.',
  'automation.heroSub1': 'Una llamada perdida es un cliente llamando enseguida a su competencia.',
  'automation.heroSub2': 'Su asistente personal contesta cada llamada con el nombre de su negocio, responde por texto en menos de un minuto y reserva el trabajo en su calendario.',
  'automation.heroSub3': 'Plomeros, aire acondicionado, electricistas, techadores y todo negocio local que pierde trabajos mientras suena el teléfono.',
  'automation.heroCta': 'Pida su revisión gratuita de llamadas perdidas',
  'automation.heroHow': 'Vea cómo funciona',
  'automation.proof1Strong': '<1 minuto',
  'automation.proof1': 'Respuesta por texto tras una llamada perdida',
  'automation.proof2Strong': 'Su nombre',
  'automation.proof2': 'Contesta con el nombre de su negocio',
  'automation.proof3Strong': 'En su calendario',
  'automation.proof3': 'Trabajos reservados de inmediato',
  'automation.heroAlt': 'Trabajador sosteniendo ductos y hablando por teléfono',
  'automation.heroCardTitle': 'Llamada perdida a las 2:14 p. m.',
  'automation.heroCardStrong': 'Texto enviado en menos de un minuto',
  'automation.heroCardBody': 'Cliente reservado para el jueves, 9 a. m.',
  'automation.problemKicker': 'El problema',
  'automation.problemTitle': 'Usted está en un trabajo. Suena el teléfono. El trabajo se va al siguiente negocio.',
  'automation.problemSub': 'Sus clientes llaman una vez. Si nadie contesta, llaman al siguiente nombre de la lista. Cada llamada perdida es dinero que se va.',
  'automation.problem1Title': 'El teléfono suena durante un trabajo',
  'automation.problem1Body': 'Está bajo un lavabo, en una escalera o manejando entre trabajos. No puede contestar.',
  'automation.problem2Title': 'El cliente prueba con el siguiente negocio',
  'automation.problem2Body': 'La mayoría no deja mensaje. Llama al siguiente nombre que encuentra.',
  'automation.problem3Title': 'El trabajo se pierde antes de revisar el buzón de voz',
  'automation.problem3Body': 'Cuando usted devuelve la llamada, el trabajo ya está reservado. El cliente se fue.',
  'automation.problemNote': 'El teléfono es su puerta principal. Cuando suena y nadie contesta, la puerta está cerrada.',
  'automation.howKicker': 'Cómo funciona',
  'automation.howTitle': 'Cada llamada contestada, cada trabajo reservado',
  'automation.howSub': 'Tres pasos. Sin número nuevo. Sin aplicaciones que aprender. Funciona con el número que ya usa.',
  'automation.step1Title': 'Su asistente contesta',
  'automation.step1Body': 'Cuando pierde una llamada, su asistente contesta con el nombre de su negocio, como lo haría usted. Usted le pone nombre a su asistente, y sus clientes escuchan su negocio, no un centro de llamadas.',
  'automation.step2Title': 'Responde por texto en menos de un minuto',
  'automation.step2Body': 'El cliente recibe un texto de inmediato, mientras todavía busca ayuda. Sin esperas. Sin una segunda llamada al siguiente negocio.',
  'automation.step3Title': 'Reserva el trabajo en su calendario',
  'automation.step3Body': 'Su asistente averigua qué necesita el cliente, reserva la cita y la pone en su calendario. Usted ve el trabajo, el nombre y el número.',
  'automation.getKicker': 'Lo que recibe',
  'automation.getTitle': 'Todo lo que necesita para dejar de perder trabajos por llamadas perdidas',
  'automation.getSub': 'Una sola instalación. Un solo precio mensual. Sin sorpresas.',
  'automation.feat1Title': 'Respuesta por texto a llamadas perdidas',
  'automation.feat1Body': 'Cada llamada perdida recibe un texto en menos de un minuto, con el nombre de su negocio.',
  'automation.feat2Title': 'Reservas en su calendario',
  'automation.feat2Body': 'Los trabajos van directo a su calendario, con el nombre y el número del cliente.',
  'automation.feat3Title': 'Textos de seguimiento',
  'automation.feat3Body': 'Quienes no reservan de inmediato reciben un seguimiento amable, para que el trabajo no se escape.',
  'automation.feat4Title': 'Solicitudes de reseñas',
  'automation.feat4Body': 'Los clientes contentos reciben un texto corto pidiendo una reseña, para que su calificación en Google crezca.',
  'automation.feat5Title': 'Un solo lugar para llamadas, textos y reservas',
  'automation.feat5Body': 'Cada llamada, texto y reserva se guarda en un solo lugar, para que nada se pierda en una libreta o un teléfono.',
  'automation.feat6Title': 'Instalado por nosotros',
  'automation.feat6Body': 'Lo instalamos con usted, con el nombre de su negocio, sus horarios y sus servicios. Usted no toca nada.',
  'automation.auditKicker': 'Revisión gratuita de llamadas perdidas',
  'automation.auditTitle': 'Descubra cuánto le cuestan las llamadas perdidas',
  'automation.auditSub': 'Una llamada gratuita de 30 minutos. Revisamos cómo se atienden hoy sus llamadas y le mostramos dónde se escapan los trabajos. Sin presión, sin compromiso.',
  'automation.auditCallTitle': 'Qué pasa en la llamada de revisión',
  'automation.auditCheck1': 'Le preguntamos cómo se atienden hoy sus llamadas',
  'automation.auditCheck2': 'Le mostramos dónde se escapan los trabajos',
  'automation.auditCheck3': 'Le decimos qué haría diferente su asistente',
  'automation.auditCheck4': 'Usted decide si quiere probarlo',
  'automation.auditCta': 'Reserve su revisión gratuita',
  'automation.costLabel': 'Cuánto cuesta',
  'automation.pricePerMonth': '/mes',
  'automation.priceNote': 'después de una prueba gratuita de 30 días',
  'automation.tick1': 'Prueba gratuita de 30 días, sin tarjeta',
  'automation.tick2': 'Respuesta por texto en menos de un minuto',
  'automation.tick3': 'Reservas directo en su calendario',
  'automation.tick4': 'Textos de seguimiento y solicitudes de reseñas',
  'automation.tick5': 'Instalado por nosotros, con el nombre de su negocio',
  'automation.costFoot': 'Un solo trabajo perdido puede costar más que un mes. La revisión es gratuita.',
  'automation.whoKicker': 'Para quién es',
  'automation.whoTitle': 'Hecho para negocios y equipos que trabajan con las manos',
  'automation.whoSub': 'Si el teléfono suena mientras está en un trabajo, esto es para usted.',
  'automation.chip1': 'Plomeros',
  'automation.chip2': 'Aire acondicionado',
  'automation.chip3': 'Electricistas',
  'automation.chip4': 'Techadores',
  'automation.chip5': 'Puertas de garaje',
  'automation.chip6': 'Cerrajeros',
  'automation.chip7': 'Remoción de árboles',
  'automation.chip8': 'Grúas',
  'automation.chip9': 'Detallado de autos',
  'automation.chip10': 'Contratistas generales',
  'automation.whoNote': 'Si su oficio no está en la lista, pregúntenos. Si pierde trabajos por llamadas perdidas, le sirve.',
  'automation.faqKicker': 'Preguntas',
  'automation.faqTitle': 'Preguntas de dueños de negocios locales',
  'automation.faq1q': '¿Necesito cambiar mi número de teléfono?',
  'automation.faq1a': 'No. Su asistente funciona con el número de negocio que ya usa.',
  'automation.faq2q': '¿Los clientes sabrán que no soy yo?',
  'automation.faq2a': 'Su asistente contesta con el nombre de su negocio, como lo haría usted. Usted le pone nombre a su asistente, y sus clientes escuchan su negocio, no un centro de llamadas.',
  'automation.faq3q': '¿Qué pasa después de la prueba gratuita de 30 días?',
  'automation.faq3a': 'Después de la prueba, el precio es $495 al mes. Decimos el precio con claridad antes de empezar cualquier trabajo, y la revisión es gratuita.',
  'automation.faq4q': '¿Qué tan rápido responde por texto?',
  'automation.faq4a': 'En menos de un minuto. Una llamada perdida se convierte enseguida en una conversación por texto.',
  'automation.faq5q': '¿Puede reservar trabajos en mi calendario?',
  'automation.faq5a': 'Sí. Su asistente averigua qué necesita el cliente, reserva la cita y la pone en su calendario.',
  'automation.faq6q': '¿Y si el cliente solo quiere un precio?',
  'automation.faq6a': 'Su asistente pregunta qué necesita y reserva la visita, o le toma un mensaje, según como usted nos indique manejarlo.',
  'automation.faq7q': '¿También hacen sitios web?',
  'automation.faq7a': 'Sí. Hacemos sitios web limpios y profesionales para negocios locales. El sitio dice qué hace, dónde trabaja y cómo contactarle, con llamada con un toque y reservas en línea incluidas.',
  'automation.faq8q': '¿Dónde trabajan?',
  'automation.faq8a': 'Austin, el condado de Travis y más allá.',
  'automation.ctaTitle': '¿Listo para hablar?',
  'automation.ctaText': 'Reserve una revisión gratuita de llamadas perdidas. Treinta minutos. Le mostramos dónde se escapan los trabajos y qué haría diferente su asistente.',
  'automation.ctaButton': 'Reserve su auditoría de llamadas perdidas',

  /* enterprise page */
  'enterprise.heroKicker': 'Para gobierno y empresas',
  'enterprise.heroTitle': 'Las personas indicadas para el trabajo, en su equipo, rápido.',
  'enterprise.heroSub1': 'Personal de tecnología para equipos de gobierno y empresas en Texas y todo el país.',
  'enterprise.heroSub2': 'Arquitectos e ingenieros de nube, inteligencia artificial, roles integrados con el cliente y producción, en niveles senior, gerencial y ejecutivo, además de desarrolladores web y front-end.',
  'enterprise.bookCall': 'Reserve una llamada para definir su proyecto',
  'enterprise.seeRoles': 'Ver los puestos que cubrimos',
  'enterprise.proof1Strong': 'Texas y todo el país',
  'enterprise.proof1': 'Personal en todo el estado y el país',
  'enterprise.proof2Strong': 'Décadas de experiencia',
  'enterprise.proof2': 'Contratos de software, en todos los niveles',
  'enterprise.proof3Strong': 'Verificados por quienes hicieron el trabajo',
  'enterprise.proof3': 'Revisados contra el puesto real',
  'enterprise.heroAlt': 'Líderes de gobierno y empresas en una sala de reuniones formal',
  'enterprise.heroCardTitle': '¿Un puesto por cubrir?',
  'enterprise.heroCardStrong': 'Cuéntenos el puesto y los plazos',
  'enterprise.heroCardBody': 'Le damos una respuesta directa en la primera llamada',
  'enterprise.problemKicker': 'El problema',
  'enterprise.problemTitle': 'Contratar toma meses. El trabajo no puede esperar.',
  'enterprise.problemSub': 'Un puesto sigue abierto. El equipo está sobrecargado. El proyecto avanza más lento cada semana que sigue vacío.',
  'enterprise.problem1Title': 'El puesto sigue abierto',
  'enterprise.problem1Body': 'Las solicitudes, aprobaciones y entrevistas se alargan por semanas. El trabajo se acumula.',
  'enterprise.problem2Title': 'El equipo se sobrecarga',
  'enterprise.problem2Body': 'Su gente cubre el hueco. Se agota, y la calidad baja.',
  'enterprise.problem3Title': 'La contratación equivocada cuesta más',
  'enterprise.problem3Body': 'Una contratación que no encaja en el puesto cuesta meses deshacerla. El equipo lo paga dos veces.',
  'enterprise.problemNote': 'No necesita más currículums. Necesita a la persona indicada, revisada contra el trabajo real.',
  'enterprise.howKicker': 'Cómo funciona',
  'enterprise.howTitle': 'De una llamada corta a una persona en su equipo',
  'enterprise.howSub': 'Tres pasos. Sin procesos largos. Sin sorpresas.',
  'enterprise.step1Title': 'Cuéntenos el puesto',
  'enterprise.step1Body': 'En una llamada corta, cuéntenos el puesto, el equipo al que se une y los plazos. Le decimos con claridad si somos la opción indicada.',
  'enterprise.step2Title': 'Presentamos personas que encajan',
  'enterprise.step2Body': 'Buscamos y verificamos candidatos contra el puesto real: las habilidades que necesita, el nivel que necesita y el trabajo que hace el equipo.',
  'enterprise.step3Title': 'Se unen a su equipo',
  'enterprise.step3Body': 'La persona se une a su equipo y trabaja bajo su dirección, por el tiempo que necesite.',
  'enterprise.whoKicker': 'A quién proveemos',
  'enterprise.whoTitle': 'Arquitectos e ingenieros, en todos los niveles',
  'enterprise.whoSub': 'Niveles senior, gerencial y ejecutivo, en los puestos que sus equipos realmente necesitan.',
  'enterprise.role1Title': 'Arquitectos',
  'enterprise.role1Body': 'Arquitectos senior que diseñan los sistemas sobre los que construyen sus equipos.',
  'enterprise.role2Title': 'Ingenieros',
  'enterprise.role2Body': 'Ingenieros de nube, inteligencia artificial, roles integrados con el cliente y producción.',
  'enterprise.role3Title': 'Desarrolladores web y front-end',
  'enterprise.role3Body': 'Desarrolladores web y front-end que entregan las interfaces que usan sus usuarios.',
  'enterprise.role4Title': 'Ingenieros de producto',
  'enterprise.role4Body': 'Ingenieros de producto que se hacen cargo del trabajo de principio a fin, del problema a la solución entregada.',
  'enterprise.role5Title': 'Ingenieros de inteligencia artificial',
  'enterprise.role5Body': 'Ingenieros de inteligencia artificial que construyen y entregan sistemas que usan aprendizaje automático en producción.',
  'enterprise.role6Title': 'Ingenieros integrados con el cliente',
  'enterprise.role6Body': 'Ingenieros integrados con el cliente que trabajan dentro de su equipo, en sus problemas más difíciles, en el sitio con las personas que usan el sistema.',
  'enterprise.whoNote': 'Si el puesto que necesita no está en la lista, pregúntenos. Si es software, probablemente podemos ayudar.',
  'enterprise.whyKicker': 'Por qué Lobsang Solutions',
  'enterprise.whyTitle': 'Décadas de experiencia en contratos, dentro de los equipos que conoce',
  'enterprise.whySub': 'Nuestro equipo ha entregado trabajo dentro de equipos en algunas de las organizaciones más grandes del país. Esa experiencia es la base de nuestra verificación.',
  'enterprise.logoAria': 'Organizaciones con las que ha trabajado nuestro equipo',
  'enterprise.why1Title': 'Verificados por quienes hicieron el trabajo',
  'enterprise.why1Body': 'Los candidatos los revisan personas con décadas de experiencia en contratos de software, contra el puesto real.',
  'enterprise.why2Title': 'Una respuesta directa en la primera llamada',
  'enterprise.why2Body': 'Le decimos con claridad si somos la opción indicada y cómo se ven los plazos, antes de empezar cualquier trabajo.',
  'enterprise.why3Title': 'Texas y todo el país',
  'enterprise.why3Body': 'Proveemos personal a equipos de gobierno y empresas en todo el estado de Texas y en todo Estados Unidos.',
  'enterprise.startKicker': 'Empiece aquí',
  'enterprise.startTitle': 'Empiece con una conversación corta',
  'enterprise.startSub': 'Reserve una llamada y cuéntenos el puesto que necesita cubrir. El primer paso es una conversación corta sobre el puesto, el equipo y los plazos.',
  'enterprise.callTitle': 'Qué pasa en la primera llamada',
  'enterprise.check1': 'Usted describe el puesto y el equipo al que se une',
  'enterprise.check2': 'Le decimos con claridad si somos la opción indicada',
  'enterprise.check3': 'Hablamos de la tarifa del puesto',
  'enterprise.check4': 'Le damos plazos claros',
  'enterprise.costLabel': 'Cuánto cuesta',
  'enterprise.costPrice': 'Se habla en la primera llamada',
  'enterprise.costNote': 'antes de empezar cualquier trabajo de colocación',
  'enterprise.tick1': 'El precio depende del puesto y el nivel necesario',
  'enterprise.tick2': 'Aumento de personal: las personas se unen a su equipo',
  'enterprise.tick3': 'Trabajan bajo su dirección',
  'enterprise.tick4': 'Por el tiempo que necesite',
  'enterprise.tick5': 'Texas y todo el país',
  'enterprise.costFoot': 'La tarifa de un puesto se habla en la primera llamada, antes de empezar cualquier trabajo de colocación.',
  'enterprise.faqKicker': 'Preguntas',
  'enterprise.faqTitle': 'Preguntas de equipos de gobierno y empresas',
  'enterprise.faq1q': '¿Qué puestos de tecnología cubren?',
  'enterprise.faq1a': 'Arquitectos e ingenieros de nube, inteligencia artificial, roles integrados con el cliente y producción, en niveles senior, gerencial y ejecutivo, además de desarrolladores web y front-end.',
  'enterprise.faq2q': '¿Dónde proveen personal de tecnología?',
  'enterprise.faq2a': 'En todo el estado de Texas y en todo Estados Unidos. Estamos en Austin, Texas, y los clientes de otros estados son bienvenidos.',
  'enterprise.faq3q': '¿Cómo funciona el proceso de personal?',
  'enterprise.faq3a': 'Usted nos cuenta el puesto, el equipo al que se une y los plazos en una llamada corta. Le decimos con claridad si somos la opción indicada. Si lo somos, presentamos personas que encajan en el puesto.',
  'enterprise.faq4q': '¿Cómo verifican a los candidatos?',
  'enterprise.faq4a': 'La verificación la hacen personas que hicieron el trabajo. Nuestro equipo tiene décadas de experiencia en contratos de software, así que los candidatos se revisan contra el puesto real: las habilidades que necesita, el nivel que necesita y el trabajo que hace el equipo.',
  'enterprise.faq5q': '¿Qué tan rápido pueden presentar candidatos?',
  'enterprise.faq5a': 'Depende del puesto y de qué tan especializado sea. Los puestos comunes avanzan más rápido que los poco comunes. Le damos plazos claros en la primera llamada, según el puesto que tengamos enfrente.',
  'enterprise.faq6q': '¿Qué tipos de personal ofrecen?',
  'enterprise.faq6a': 'Aumento de personal. Las personas que proveemos se unen a su equipo y trabajan bajo su dirección, por el tiempo que necesite. La forma del contrato se acuerda en la primera llamada, antes de empezar cualquier trabajo.',
  'enterprise.faq7q': '¿Cómo funciona el precio del personal de tecnología?',
  'enterprise.faq7a': 'El precio depende del puesto, el nivel de experiencia necesario y cuánto tiempo necesite a la persona. Hablamos de la tarifa en la primera llamada, antes de empezar cualquier trabajo de colocación.',
  'enterprise.faq8q': '¿Cómo empezamos?',
  'enterprise.faq8a': 'Reserve una llamada para definir su proyecto o escriba a contact@lobsangsolutions.com. El primer paso es una conversación corta sobre el puesto que necesita cubrir.',
  'enterprise.ctaTitle': '¿Listo para hablar?',
  'enterprise.ctaText': 'Reserve una llamada y describa el puesto, el equipo y los plazos. Le decimos con claridad si somos la opción indicada.',
  'enterprise.ctaButton': 'Reserve una llamada para definir su proyecto',
  'enterprise.capabilityBriefing': 'Programe una presentación de capacidades',

  /* staffing page */
  'staffing.heroKicker': 'Servicio de personal de tecnología',
  'staffing.heroTitle': 'Los puestos que necesita, buscados y verificados rápido.',
  'staffing.heroSub1': 'Personal de tecnología para equipos de gobierno y empresas en Texas y todo el país.',
  'staffing.heroSub2': 'Arquitectos senior, ingenieros, nube, ingenieros integrados con el cliente y de inteligencia artificial, ingenieros de producto, y desarrolladores web y front-end. Con 1099 o W2.',
  'staffing.heroSub3': 'Cuéntenos el puesto. Buscamos y verificamos candidatos para él, rápido, cuando usted lo describa. Sin banca de candidatos, sin promesas que no podamos cumplir.',
  'staffing.bookCall': 'Reserve una llamada para planificar personal',
  'staffing.seeRoles': 'Ver los puestos',
  'staffing.proof1Strong': 'Texas y todo el país',
  'staffing.proof1': 'Personal en todo el estado y el país',
  'staffing.proof2Strong': '1099 o W2',
  'staffing.proof2': 'La forma de contrato que necesita',
  'staffing.proof3Strong': 'Búsqueda rápida',
  'staffing.proof3': 'Buscados y verificados después de que describa el puesto',
  'staffing.heroAlt': 'Ingenieros colaborando frente a pantallas de computadora',
  'staffing.heroCardTitle': '¿Un puesto por cubrir?',
  'staffing.heroCardStrong': 'Cuéntenos el puesto y los plazos',
  'staffing.heroCardBody': 'Le damos una respuesta directa en la primera llamada',
  'staffing.rolesKicker': 'Puestos que cubrimos',
  'staffing.rolesTitle': 'Arquitectos e ingenieros, en todos los niveles',
  'staffing.rolesSub': 'Niveles senior, gerencial y ejecutivo, en los puestos que sus equipos realmente necesitan.',
  'staffing.role1Title': 'Arquitectos senior',
  'staffing.role1Body': 'Arquitectos senior que diseñan los sistemas sobre los que construyen sus equipos.',
  'staffing.role2Title': 'Ingenieros',
  'staffing.role2Body': 'Ingenieros de nube, inteligencia artificial, roles integrados con el cliente y producción.',
  'staffing.role3Title': 'Ingenieros de nube',
  'staffing.role3Body': 'Ingenieros de nube que construyen y operan los sistemas de los que dependen sus equipos.',
  'staffing.role4Title': 'Ingenieros integrados con el cliente',
  'staffing.role4Body': 'Ingenieros integrados con el cliente que trabajan dentro de su equipo, en sus problemas más difíciles, en el sitio con las personas que usan el sistema.',
  'staffing.role5Title': 'Ingenieros de inteligencia artificial',
  'staffing.role5Body': 'Ingenieros de inteligencia artificial que construyen y entregan sistemas que usan aprendizaje automático en producción.',
  'staffing.role6Title': 'Ingenieros de producto',
  'staffing.role6Body': 'Ingenieros de producto que se hacen cargo del trabajo de principio a fin, del problema a la solución entregada.',
  'staffing.role7Title': 'Desarrolladores web',
  'staffing.role7Body': 'Desarrolladores web que construyen las aplicaciones y servicios que usan sus equipos.',
  'staffing.role8Title': 'Desarrolladores front-end',
  'staffing.role8Body': 'Desarrolladores front-end que entregan las interfaces que usan sus usuarios.',
  'staffing.rolesNote': 'Si el puesto que necesita no está en la lista, pregúntenos. Si es software, probablemente podemos ayudar.',
  'staffing.howKicker': 'Cómo funciona',
  'staffing.howTitle': 'Búsqueda rápida, después de que describa el puesto',
  'staffing.howSub': 'No mantenemos una banca de candidatos esperando. Cuando nos cuenta el puesto, buscamos y verificamos personas para él, rápido.',
  'staffing.step1Title': 'Cuéntenos el puesto',
  'staffing.step1Body': 'En una llamada corta, cuéntenos el puesto, el equipo al que se une y los plazos. Le decimos con claridad si somos la opción indicada.',
  'staffing.step2Title': 'Buscamos y verificamos',
  'staffing.step2Body': 'Buscamos candidatos para el puesto y los verificamos contra el trabajo real: las habilidades que necesita, el nivel que necesita y lo que hace el equipo.',
  'staffing.step3Title': 'Se unen a su equipo',
  'staffing.step3Body': 'La persona se une a su equipo y trabaja bajo su dirección, con 1099 o W2, por el tiempo que necesite.',
  'staffing.howNote': 'Buscamos después de que usted se compromete con el puesto, para que las personas que presentemos encajen con el trabajo que tiene enfrente, no quien estuviera disponible por casualidad.',
  'staffing.engageKicker': 'Contrato',
  'staffing.engageTitle': 'Aumento de personal, a su manera',
  'staffing.engageSub': 'Las personas que proveemos se unen a su equipo y trabajan bajo su dirección, por el tiempo que necesite.',
  'staffing.engage1Title': '1099 o W2',
  'staffing.engage1Body': 'Contrato o W2, lo que encaje con cómo contrata su equipo. La forma del contrato se acuerda en la primera llamada, antes de empezar cualquier trabajo.',
  'staffing.engage2Title': 'Texas y todo el país',
  'staffing.engage2Body': 'Proveemos personal a equipos de gobierno y empresas en todo el estado de Texas y en todo Estados Unidos.',
  'staffing.engage3Title': 'Verificados por quienes hicieron el trabajo',
  'staffing.engage3Body': 'Nuestro equipo trae décadas de experiencia en contratos de software, así que los candidatos se revisan contra el puesto real, no contra una lista de palabras clave.',
  'staffing.startKicker': 'Empiece aquí',
  'staffing.startTitle': 'Empiece con una conversación corta',
  'staffing.startSub': 'Reserve una llamada y cuéntenos el puesto que necesita cubrir. El primer paso es una conversación corta sobre el puesto, el equipo y los plazos.',
  'staffing.callTitle': 'Qué pasa en la primera llamada',
  'staffing.check1': 'Usted describe el puesto y el equipo al que se une',
  'staffing.check2': 'Le decimos con claridad si somos la opción indicada',
  'staffing.check3': 'Hablamos de la tarifa del puesto',
  'staffing.check4': 'Le damos plazos claros',
  'staffing.costLabel': 'Cuánto cuesta',
  'staffing.costPrice': 'Se habla en la primera llamada',
  'staffing.costNote': 'antes de empezar cualquier trabajo de colocación',
  'staffing.tick1': 'El precio depende del puesto y el nivel necesario',
  'staffing.tick2': 'Aumento de personal: las personas se unen a su equipo',
  'staffing.tick3': 'Trabajan bajo su dirección',
  'staffing.tick4': '1099 o W2, por el tiempo que necesite',
  'staffing.tick5': 'Texas y todo el país',
  'staffing.costFoot': 'La tarifa de un puesto se habla en la primera llamada, antes de empezar cualquier trabajo de colocación.',
  'staffing.faqKicker': 'Preguntas',
  'staffing.faqTitle': 'Preguntas de equipos sobre personal',
  'staffing.faq1q': '¿Qué puestos de tecnología cubren?',
  'staffing.faq1a': 'Arquitectos senior, ingenieros, nube, ingenieros integrados con el cliente y de inteligencia artificial, ingenieros de producto, y desarrolladores web y front-end, en niveles senior, gerencial y ejecutivo.',
  'staffing.faq2q': '¿Mantienen una banca de candidatos?',
  'staffing.faq2a': 'No. Buscamos y verificamos candidatos para el puesto cuando usted lo describe. Así, las personas que presentamos encajan con el trabajo que tiene enfrente, no quien estuviera disponible por casualidad.',
  'staffing.faq3q': '¿Cómo funciona el proceso de personal?',
  'staffing.faq3a': 'Usted nos cuenta el puesto, el equipo al que se une y los plazos en una llamada corta. Le decimos con claridad si somos la opción indicada. Si lo somos, presentamos personas que encajan en el puesto.',
  'staffing.faq4q': '¿Cómo verifican a los candidatos?',
  'staffing.faq4a': 'La verificación la hacen personas que hicieron el trabajo. Nuestro equipo tiene décadas de experiencia en contratos de software, así que los candidatos se revisan contra el puesto real: las habilidades que necesita, el nivel que necesita y el trabajo que hace el equipo.',
  'staffing.faq5q': '¿Qué tan rápido pueden presentar candidatos?',
  'staffing.faq5a': 'Depende del puesto y de qué tan especializado sea. Los puestos comunes avanzan más rápido que los poco comunes. Le damos plazos claros en la primera llamada, según el puesto que tengamos enfrente.',
  'staffing.faq6q': '¿Proveen personal con 1099 o W2?',
  'staffing.faq6a': 'Ambos. La forma del contrato se acuerda en la primera llamada, antes de empezar cualquier trabajo.',
  'staffing.faq7q': '¿Dónde proveen personal de tecnología?',
  'staffing.faq7a': 'En todo el estado de Texas y en todo Estados Unidos. Estamos en Austin, Texas, y los clientes de otros estados son bienvenidos.',
  'staffing.faq8q': '¿Cómo funciona el precio del personal de tecnología?',
  'staffing.faq8a': 'El precio depende del puesto, el nivel de experiencia necesario y cuánto tiempo necesite a la persona. Hablamos de la tarifa en la primera llamada, antes de empezar cualquier trabajo de colocación.',
  'staffing.faq9q': '¿Cómo empezamos?',
  'staffing.faq9a': 'Reserve una llamada para planificar personal o escriba a contact@lobsangsolutions.com. El primer paso es una conversación corta sobre el puesto que necesita cubrir.',
  'staffing.ctaTitle': '¿Listo para hablar?',
  'staffing.ctaText': 'Reserve una llamada y describa el puesto, el equipo y los plazos. Le decimos con claridad si somos la opción indicada.',
  'staffing.ctaButton': 'Reserve una llamada para planificar personal',
};

export const DICTIONARY: Record<Lang, Record<TranslationKey, string>> = {
  en,
  es,
};

export type TranslateVars = Record<string, string | number>;

/**
 * Standalone translator: t('es', 'careers.rolesShown', { count: 3 }).
 * Falls back to English, then to the key itself. {var} placeholders
 * are replaced from `vars`; unknown placeholders are left as-is.
 */
export function t(lang: Lang, key: TranslationKey, vars?: TranslateVars): string {
  const template = DICTIONARY[lang][key] ?? DICTIONARY.en[key] ?? key;
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in vars ? String(vars[name]) : match,
  );
}
export const translate = t;
export function createTranslator(lang: Lang) {
  return (key: TranslationKey, vars?: TranslateVars) => t(lang, key, vars);
}
export type Translator = ReturnType<typeof createTranslator>;

/* ------------------------------------------------------------------ */
/* Shared store: one language for the whole page, provider or not.    */
/* ------------------------------------------------------------------ */

let currentLang: Lang | null = null;
const listeners = new Set<() => void>();

function getLangSnapshot(): Lang {
  if (currentLang === null) currentLang = detectInitialLang();
  return currentLang;
}
function getServerLangSnapshot(): Lang {
  return 'en';
}
function subscribeLang(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function persistLang(lang: Lang, updateUrl: boolean) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LANG_STORAGE_KEY, lang);
  } catch {
    /* private mode etc: language still applies for this visit */
  }
  document.documentElement.lang = lang;
  if (updateUrl) {
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('lang', lang);
      window.history.replaceState(window.history.state, '', url.toString());
    } catch {
      /* non-fatal: toggle already applied */
    }
  }
}

/** Set the language everywhere, persist it, and reflect it in ?lang. */
export function setLang(next: Lang) {
  const changed = next !== getLangSnapshot();
  currentLang = next;
  persistLang(next, true);
  if (changed) listeners.forEach((listener) => listener());
}
export function toggleLang() {
  setLang(getLangSnapshot() === 'es' ? 'en' : 'es');
}

export interface LangContextValue {
  lang: Lang;
  setLang: (next: Lang) => void;
  toggleLang: () => void;
  t: Translator;
}

const LangContext = createContext<LangContextValue | null>(null);

function useLangValue(): LangContextValue {
  const lang = useSyncExternalStore(
    subscribeLang,
    getLangSnapshot,
    getServerLangSnapshot,
  );
  const boundT = useCallback<Translator>(
    (key, vars) => t(lang, key, vars),
    [lang],
  );
  return useMemo(
    () => ({ lang, setLang, toggleLang, t: boundT }),
    [lang, boundT],
  );
}

/**
 * Wrap the app once (App.tsx). Also syncs <html lang>, remembers the
 * detected language like the live site, and follows back/forward
 * navigation when ?lang changes.
 *
 * `initialLang` seeds the first render, for prerendering a route in a
 * known language (entry-server passes 'es' for ?lang=es URLs). On the
 * client it is folded into the shared store on mount, after which the
 * store (URL > localStorage > browser) is the source of truth.
 */
export function LangProvider({
  children,
  initialLang,
}: {
  children: ReactNode;
  initialLang?: Lang;
}) {
  const storeValue = useLangValue();
  const [seed, setSeed] = useState<Lang | undefined>(initialLang);
  const value = useMemo<LangContextValue>(() => {
    if (!seed || seed === storeValue.lang) return storeValue;
    return {
      lang: seed,
      setLang: (next) => {
        setSeed(undefined);
        setLang(next);
      },
      toggleLang: () => {
        setSeed(undefined);
        setLang(seed === 'es' ? 'en' : 'es');
      },
      t: createTranslator(seed),
    };
  }, [seed, storeValue]);
  useEffect(() => {
    if (initialLang && initialLang !== getLangSnapshot()) {
      currentLang = initialLang;
      listeners.forEach((listener) => listener());
    }
    setSeed(undefined);
    persistLang(getLangSnapshot(), false);
    const onPopState = () => {
      const fromUrl = new URLSearchParams(window.location.search)
        .get('lang')
        ?.toLowerCase();
      if (isLang(fromUrl) && fromUrl !== getLangSnapshot()) {
        currentLang = fromUrl;
        persistLang(fromUrl, false);
        listeners.forEach((listener) => listener());
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
    // Mount-only: initialLang is a first-render seed, not a controlled prop.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

/**
 * const { lang, setLang, toggleLang, t } = useLang();
 * Works with or without <LangProvider> (shared store either way),
 * so pages can adopt it before the app shell is wired up.
 */
export function useLang(): LangContextValue {
  const fromProvider = useContext(LangContext);
  const standalone = useLangValue();
  return fromProvider ?? standalone;
}

/* ------------------------------------------------------------------ */
/* EN | ES toggle. Inline styles so it works in the dark header and   */
/* on light pages before main.css knows about it; className lets a    */
/* stylesheet take over later. 44px targets, aria-pressed state.      */
/* ------------------------------------------------------------------ */

const toggleGroupStyle: CSSProperties = {
  /* Same compact pill as the live pages: 44px tall overall,
     3px inset, active segment is its own pill. */
  display: 'inline-flex',
  alignItems: 'center',
  gap: 2,
  border: '1px solid rgba(255, 255, 255, 0.35)',
  borderRadius: 999,
  padding: 3,
  height: 44,
  boxSizing: 'border-box',
  flexShrink: 0,
  background: 'rgba(255, 255, 255, 0.06)',
};
const toggleButtonStyle: CSSProperties = {
  minWidth: 40,
  height: '100%',
  padding: '0 10px',
  borderRadius: 999,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  border: 'none',
  background: 'transparent',
  /* Explicit light color: 'inherit' picked up the navy body ink and
     made the unselected language invisible on the navy header. */
  color: '#d6deeb',
  font: 'inherit',
  fontSize: 13,
  fontWeight: 800,
  cursor: 'pointer',
};
const toggleButtonOnStyle: CSSProperties = {
  ...toggleButtonStyle,
  background: '#0f6fd0',
  color: '#fff',
};

export function LangToggle({
  className,
  lang: langProp,
  onChange,
}: {
  className?: string;
  /** Controlled mode: pass both to drive it from a parent's useLang(). */
  lang?: Lang;
  onChange?: (next: Lang) => void;
}) {
  const { lang: storeLang, setLang: storeSetLang, t: boundT } = useLang();
  const lang = langProp ?? storeLang;
  const choose = onChange ?? storeSetLang;
  return (
    <div
      className={className ? `lang-toggle ${className}` : 'lang-toggle'}
      role="group"
      aria-label={boundT('header.language')}
      style={toggleGroupStyle}
    >
      {SUPPORTED_LANGS.map((option) => (
        <button
          key={option}
          type="button"
          data-lang={option}
          aria-pressed={lang === option}
          aria-label={option === 'en' ? 'English' : 'Español'}
          style={lang === option ? toggleButtonOnStyle : toggleButtonStyle}
          onClick={() => {
            if (option !== lang) choose(option);
          }}
        >
          {option.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
