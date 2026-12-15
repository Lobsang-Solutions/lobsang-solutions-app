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
 * Staffing/careers body copy stays in English with a Spanish note,
 * same as live; UI labels, headings and form labels are translated.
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
  'nav.call': 'Call {phone}',
  'nav.openMenu': 'Open menu',
  'nav.closeMenu': 'Close menu',
  'nav.main': 'Main',
  'nav.homeAria': 'Lobsang Solutions home',
  'header.language': 'Language / Idioma',
  'header.bookStaffingCall': 'Book a staffing call',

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
  'contact.phone': 'Phone',
  'contact.email': 'Email',
  'contact.office': 'Office',
  'contact.serviceArea': 'Service area',
  'chat.button': 'Chat with us',
  'chat.title': 'How can we help?',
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
  'home.bookAudit': 'Book a missed-call audit',
  'home.bookStaffingCall': 'Book a staffing call',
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
  'careers.bookStaffingCall': 'Book a staffing discovery call',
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
  'nav.call': 'Llamar al {phone}',
  'nav.openMenu': 'Abrir menú',
  'nav.closeMenu': 'Cerrar menú',
  'nav.main': 'Principal',
  'nav.homeAria': 'Inicio de Lobsang Solutions',
  'header.language': 'Language / Idioma',
  'header.bookStaffingCall': 'Reservar una llamada sobre personal',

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
  'contact.phone': 'Teléfono',
  'contact.email': 'Correo electrónico',
  'contact.office': 'Oficina',
  'contact.serviceArea': 'Área de servicio',
  'chat.button': 'Chatee con nosotros',
  'chat.title': '¿Cómo podemos ayudarle?',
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
  'home.bookAudit': 'Reservar una revisión de llamadas perdidas',
  'home.bookStaffingCall': 'Reservar una llamada sobre personal',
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
  'careers.bookStaffingCall': 'Reservar una llamada sobre personal',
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
  display: 'inline-flex',
  border: '1px solid rgba(255, 255, 255, 0.45)',
  borderRadius: 999,
  overflow: 'hidden',
  flexShrink: 0,
  background: '#0e2f52',
};
const toggleButtonStyle: CSSProperties = {
  minWidth: 44,
  minHeight: 44,
  padding: '8px 14px',
  border: 'none',
  background: 'transparent',
  /* Explicit light color: 'inherit' picked up the navy body ink and
     made the unselected language invisible on the navy header. */
  color: '#d6deeb',
  font: 'inherit',
  fontSize: 14,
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
