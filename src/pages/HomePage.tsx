import { Link } from 'react-router-dom';
import Seo from '../components/Seo';
import { ArrowRightIcon, CtaBand, FaqList, type FaqEntry } from '../components/Shared';
import { useLang, type Lang } from '../i18n';
import {
  AUTOMATION_BOOKING_PROPS,
  PHONE_TEL,
  SEO,
  STAFFING_BOOKING_PROPS,
} from '../site';

/**
 * Homepage: the three-door chooser. Port of the live site's #/home view,
 * with the third door (Staffing) added as briefed: Enterprise keeps the
 * government/enterprise buyer pitch, Staffing is the service page.
 *
 * Body copy is fully bilingual (Dec 15, 2026): hero, doors, why cards,
 * FAQ and CTA band render from the i18n dictionary (home.* keys) plus
 * the FAQ table below, driven by useLang (browser detect, localStorage,
 * ?lang, header toggle). English strings are verbatim from the previous
 * hardcoded page. SEO meta/schema stays English for prerender.
 */

const FAQ: Record<Lang, FaqEntry[]> = {
  en: [
    {
      q: 'What does Lobsang Solutions LLC do?',
      a: 'Lobsang Solutions LLC does three things. For local businesses in Austin, Travis County and beyond, it provides a missed-call assistant that answers in the business name, texts callers back in under a minute, and books jobs onto the calendar. For government and enterprise teams, it provides IT staffing across Texas and nationwide, including architects and engineers across cloud, AI, forward-deployed and production roles, at senior, manager and executive levels, along with web developers and front-end developers. And for teams that need people, it sources and vets candidates for the role once the team describes it.',
    },
    {
      q: 'What happens when a local business misses a call?',
      a: 'The assistant answers in the business name, texts the caller back in under a minute so they do not call the next shop, and books the appointment straight onto the business calendar.',
    },
    {
      q: 'How fast does the assistant text a caller back?',
      a: 'In under a minute. A missed call turns into a text conversation right away.',
    },
    {
      q: 'Who is the missed-call assistant for?',
      a: 'Local businesses and home service companies in Austin, Travis County and beyond, including shops and crews who lose jobs when the phone rings while they are on a job, such as plumbers, HVAC, electrical and roofing companies.',
    },
    {
      q: 'What is a free missed-call audit?',
      a: 'A free short review of how your calls are handled today and where jobs are slipping away. You pick a time on our online booking calendar.',
    },
    {
      q: 'What IT roles does Lobsang Solutions staff?',
      a: 'Architects and engineers across cloud, AI, forward-deployed and production roles, at senior, manager and executive levels, along with web developers and front-end developers.',
    },
    {
      q: 'Where does Lobsang Solutions provide IT staffing?',
      a: 'Across the entire state of Texas and nationwide in the United States. The company is based in Austin, Texas, and out-of-state clients are welcome.',
    },
    {
      q: 'How experienced is Lobsang Solutions?',
      a: 'Its team brings decades of software contracting experience and has delivered work inside teams at Walmart Labs, Florida Blue, Neiman Marcus, Texas Comptroller of Public Accounts and Kaiser Permanente.',
    },
    {
      q: 'How do I contact Lobsang Solutions LLC?',
      a: 'Call +1 (737) 271-0776, email contact@lobsangsolutions.com, or book a call online. The office is at 1005 Congress Avenue, Suite 925, Austin, TX.',
    },
    {
      q: 'How does pricing work for the missed-call assistant?',
      a: 'It starts with a free missed-call audit. Pricing depends on your call volume and what you need the assistant to do. We state the price in plain terms before any work starts, and the audit itself is free.',
    },
    {
      q: 'How do I get started with the missed-call assistant?',
      a: 'Book a free missed-call audit or call +1 (737) 271-0776. The audit is a short call about how your calls are handled today and where jobs are slipping away.',
    },
    {
      q: 'How does the IT staffing process work?',
      a: 'You tell us the role, the team it joins, and the timeline on a short call. We say plainly whether we are the right fit. If we are, we put forward people who match the role.',
    },
    {
      q: 'How does pricing work for IT staffing?',
      a: 'Pricing depends on the role, the level of experience needed, and how long you need the person. We discuss the rate for a role on the first call, before any placement work starts.',
    },
    {
      q: 'How do government and enterprise teams get started?',
      a: 'Book a call, call +1 (737) 271-0776, or email contact@lobsangsolutions.com. The first step is a short conversation about the role you need filled.',
    },
    {
      q: 'What types of staffing does Lobsang Solutions offer?',
      a: 'Staff augmentation. The people we supply join your team and work under your direction, for the length of the engagement you need. The shape of the engagement is agreed on the first call, before any work starts.',
    },
    {
      q: 'How are candidates vetted?',
      a: 'People who have done the work do the vetting. Our team has decades of software contracting experience, so candidates are checked against the actual role: the skills it needs, the level it needs, and the work the team is doing.',
    },
    {
      q: 'How fast can Lobsang Solutions present candidates?',
      a: 'It depends on the role and how specialized it is. Common roles move faster than rare ones. We give you a straight timeline on the first call, based on the role in front of us.',
    },
    {
      q: 'Does Lobsang Solutions build websites for local businesses?',
      a: 'Yes. We build clean, professional websites for local businesses. The site says what you do, where you work, and how to reach you, with tap-to-call and online booking built in.',
    },
    {
      q: 'What is a CRM, in plain terms?',
      a: 'It is one place where your customer details, calls, texts, and bookings are kept, so nothing is lost in a notebook or a phone. When a call comes in, a text goes out, or a job is booked, it is recorded there.',
    },
    {
      q: 'Do I need to change my phone number to use the missed-call assistant?',
      a: 'No. The assistant works with the business number you already use.',
    },
  ],
  es: [
    {
      q: '¿Qué hace Lobsang Solutions LLC?',
      a: 'Lobsang Solutions LLC hace tres cosas. Para negocios locales en Austin, el condado de Travis y más allá, ofrece un asistente de llamadas perdidas que contesta con el nombre del negocio, responde por texto en menos de un minuto y reserva trabajos en el calendario. Para equipos de gobierno y empresas, ofrece personal de tecnología en Texas y todo el país, incluyendo arquitectos e ingenieros de nube, inteligencia artificial, roles integrados con el cliente y producción, en niveles senior, gerencial y ejecutivo, además de desarrolladores web y front-end. Y para equipos que necesitan personal, busca y verifica candidatos para el puesto cuando el equipo lo describe.',
    },
    {
      q: '¿Qué pasa cuando un negocio local pierde una llamada?',
      a: 'El asistente contesta con el nombre del negocio, responde por texto en menos de un minuto para que el cliente no llame al siguiente negocio, y reserva la cita directamente en el calendario del negocio.',
    },
    {
      q: '¿Qué tan rápido responde el asistente por texto?',
      a: 'En menos de un minuto. Una llamada perdida se convierte en una conversación por texto enseguida.',
    },
    {
      q: '¿Para quién es el asistente de llamadas perdidas?',
      a: 'Para negocios locales y empresas de servicios para el hogar en Austin, el condado de Travis y más allá, incluyendo negocios y equipos que pierden trabajos cuando el teléfono suena durante un trabajo, como plomería, aire acondicionado, electricidad y techos.',
    },
    {
      q: '¿Qué es una revisión gratuita de llamadas perdidas?',
      a: 'Una revisión corta y gratuita de cómo se manejan sus llamadas hoy y dónde se están escapando los trabajos. Usted elige un horario en nuestro calendario de reservas en línea.',
    },
    {
      q: '¿Qué puestos de tecnología cubre Lobsang Solutions?',
      a: 'Arquitectos e ingenieros de nube, inteligencia artificial, roles integrados con el cliente y producción, en niveles senior, gerencial y ejecutivo, además de desarrolladores web y front-end.',
    },
    {
      q: '¿Dónde ofrece Lobsang Solutions personal de tecnología?',
      a: 'En todo el estado de Texas y en todo Estados Unidos. La empresa está en Austin, Texas, y los clientes de otros estados son bienvenidos.',
    },
    {
      q: '¿Cuánta experiencia tiene Lobsang Solutions?',
      a: 'Su equipo trae décadas de experiencia en contratos de software y ha entregado trabajo dentro de equipos en Walmart Labs, Florida Blue, Neiman Marcus, Texas Comptroller of Public Accounts y Kaiser Permanente.',
    },
    {
      q: '¿Cómo contacto a Lobsang Solutions LLC?',
      a: 'Llame al +1 (737) 271-0776, escriba a contact@lobsangsolutions.com o reserve una llamada en línea. La oficina está en 1005 Congress Avenue, Suite 925, Austin, TX.',
    },
    {
      q: '¿Cómo funciona el precio del asistente de llamadas perdidas?',
      a: 'Empieza con una revisión gratuita de llamadas perdidas. El precio depende de su volumen de llamadas y de lo que necesita que haga el asistente. Decimos el precio con claridad antes de empezar cualquier trabajo, y la revisión es gratuita.',
    },
    {
      q: '¿Cómo empiezo con el asistente de llamadas perdidas?',
      a: 'Reserve una revisión gratuita de llamadas perdidas o llame al +1 (737) 271-0776. La revisión es una llamada corta sobre cómo se manejan sus llamadas hoy y dónde se están escapando los trabajos.',
    },
    {
      q: '¿Cómo funciona el proceso de personal de tecnología?',
      a: 'Usted nos cuenta el puesto, el equipo al que se une y los tiempos en una llamada corta. Le decimos con claridad si somos la opción indicada. Si lo somos, presentamos personas que coinciden con el puesto.',
    },
    {
      q: '¿Cómo funciona el precio del personal de tecnología?',
      a: 'El precio depende del puesto, el nivel de experiencia necesario y cuánto tiempo necesita a la persona. Hablamos de la tarifa en la primera llamada, antes de empezar cualquier trabajo de colocación.',
    },
    {
      q: '¿Cómo empiezan los equipos de gobierno y empresas?',
      a: 'Reserve una llamada, llame al +1 (737) 271-0776 o escriba a contact@lobsangsolutions.com. El primer paso es una conversación corta sobre el puesto que necesita cubrir.',
    },
    {
      q: '¿Qué tipos de personal ofrece Lobsang Solutions?',
      a: 'Refuerzo de personal. Las personas que aportamos se unen a su equipo y trabajan bajo su dirección, por el tiempo que usted necesite. La forma del acuerdo se define en la primera llamada, antes de empezar cualquier trabajo.',
    },
    {
      q: '¿Cómo se verifican los candidatos?',
      a: 'Personas que han hecho el trabajo hacen la verificación. Nuestro equipo tiene décadas de experiencia en contratos de software, así que los candidatos se verifican contra el puesto real: las habilidades que necesita, el nivel que necesita y el trabajo que hace el equipo.',
    },
    {
      q: '¿Qué tan rápido puede Lobsang Solutions presentar candidatos?',
      a: 'Depende del puesto y de qué tan especializado sea. Los puestos comunes se mueven más rápido que los poco comunes. Le damos un tiempo claro en la primera llamada, según el puesto.',
    },
    {
      q: '¿Lobsang Solutions hace sitios web para negocios locales?',
      a: 'Sí. Hacemos sitios web limpios y profesionales para negocios locales. El sitio dice qué hace usted, dónde trabaja y cómo contactarle, con llamada con un toque y reservas en línea.',
    },
    {
      q: '¿Qué es un CRM, en palabras simples?',
      a: 'Es un solo lugar donde se guardan los datos de sus clientes, llamadas, textos y reservas, para que nada se pierda en una libreta o un teléfono. Cuando entra una llamada, sale un texto o se reserva un trabajo, queda registrado allí.',
    },
    {
      q: '¿Necesito cambiar mi número de teléfono para usar el asistente de llamadas perdidas?',
      a: 'No. El asistente funciona con el número de negocio que ya usa.',
    },
  ],
};

export default function HomePage() {
  const { lang, t } = useLang();
  return (
    <>
      <Seo seo={SEO.home} />

      <section className="hero">
        <div className="wrap hero-inner">
          <p className="answer-capsule">
            <strong>{t('home.answerLead')}</strong> {t('home.answer')}
          </p>
          <div className="hero-copy">
            <h1>{t('home.title')}</h1>
            <p className="hero-sub">{t('home.subStaffing')}</p>
            <div className="hero-actions">
              <a className="btn btn-blue" {...AUTOMATION_BOOKING_PROPS}>
                {t('home.bookAudit')}
              </a>
              <Link className="btn btn-white" to="/missed-call-calculator">
                {t('home.calcCta')}
              </Link>
              <a className="btn btn-blue" {...STAFFING_BOOKING_PROPS}>
                {t('home.bookStaffingCall')}
              </a>
              <a className="btn btn-white" href="#about" onClick={(e) => { e.preventDefault(); document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' }); }}>
                {t('home.learnMore')}
              </a>
            </div>
          </div>
          <div className="hero-doors" aria-label={t('home.choosePath')}>
            <Link className="door" to="/automation">
              <img src="/assets/door-local.svg" alt={t('home.localAlt')} />
              <div className="door-content">
                <span className="door-badge">{t('home.localBadge')}</span>
                <h2>{t('home.localTitle')}</h2>
                <p>{t('home.localBody')}</p>
                <span className="door-link">
                  {t('home.localLink')} <ArrowRightIcon />
                </span>
              </div>
            </Link>
            <Link className="door" to="/enterprise">
              <img src="/assets/door-enterprise.svg" alt={t('home.enterpriseAlt')} />
              <div className="door-content">
                <span className="door-badge">{t('home.enterpriseBadge')}</span>
                <h2>{t('home.enterpriseTitle')}</h2>
                <p>{t('home.enterpriseBody')}</p>
                <span className="door-link">
                  {t('home.enterpriseLink')} <ArrowRightIcon />
                </span>
              </div>
            </Link>
            <Link className="door" to="/staffing">
              <img src="/assets/door-enterprise.svg" alt={t('home.enterpriseAlt')} />
              <div className="door-content">
                <span className="door-badge">{t('home.staffingBadge')}</span>
                <h2>{t('home.staffingTitle')}</h2>
                <p>{t('home.staffingBody')}</p>
                <span className="door-link">
                  {t('home.staffingLink')} <ArrowRightIcon />
                </span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      <section className="section why">
        <div className="wrap">
          <p className="kicker">{t('home.whyKicker')}</p>
          <h2>{t('home.whyTitle')}</h2>
          <p className="why-sub">{t('home.whySub')}</p>
          <div className="feature-grid">
            <div className="feature-card">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.13.96.36 1.9.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0122 16.92z" />
              </svg>
              <h3>{t('home.card1Title')}</h3>
              <p>{t('home.card1Body')}</p>
            </div>
            <div className="feature-card">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M22 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
              </svg>
              <h3>{t('home.card2Title')}</h3>
              <p>{t('home.card2Body')}</p>
            </div>
            <div className="feature-card">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="18" height="18" rx="2" />
                <path d="M16 2v4M8 2v4M3 10h18" />
              </svg>
              <h3>{t('home.card3Title')}</h3>
              <p>{t('home.card3Body')}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="faq">
        <div className="wrap">
          <p className="kicker">{t('home.faqKicker')}</p>
          <h2>{t('home.faqTitle')}</h2>
          <FaqList items={FAQ[lang]} />
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <CtaBand
            title={t('home.ctaTitle')}
            text={t('home.ctaText')}
            buttonLabel={t('home.bookAudit')}
          />
        </div>
      </section>

      <p hidden>
        Phone <a href={PHONE_TEL}>+1 (737) 271-0776</a>.
      </p>
    </>
  );
}
