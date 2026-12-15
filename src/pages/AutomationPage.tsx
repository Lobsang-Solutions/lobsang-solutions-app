import Seo from '../components/Seo';
import {
  ArrowRightIcon,
  BackBar,
  CheckIcon,
  CtaBand,
  FaqList,
  TickIcon,
} from '../components/Shared';
import { AUTOMATION_BOOKING_PROPS, PHONE_TEL, SEO } from '../site';
import { useLang, type TranslationKey } from '../i18n';

/**
 * Automation page: the missed-call assistant for local home-service
 * businesses. Port of the live site's #/local view. Same copy, same
 * structure, same $495/month after a free 30-day pilot.
 * All body copy, chips, FAQ, CTA props and alt text go through t()
 * (automation.* keys, EN+ES in i18n.tsx).
 */
export default function AutomationPage() {
  const { t } = useLang();

  const proof: [TranslationKey, TranslationKey][] = [
    ['automation.proof1Strong', 'automation.proof1'],
    ['automation.proof2Strong', 'automation.proof2'],
    ['automation.proof3Strong', 'automation.proof3'],
  ];
  const problems: [TranslationKey, TranslationKey][] = [
    ['automation.problem1Title', 'automation.problem1Body'],
    ['automation.problem2Title', 'automation.problem2Body'],
    ['automation.problem3Title', 'automation.problem3Body'],
  ];
  const steps: [TranslationKey, TranslationKey][] = [
    ['automation.step1Title', 'automation.step1Body'],
    ['automation.step2Title', 'automation.step2Body'],
    ['automation.step3Title', 'automation.step3Body'],
  ];
  const featureIcons = [
    <path key="phone" d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.13.96.36 1.9.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0122 16.92z" />,
    <g key="calendar">
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </g>,
    <path key="chat" d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z" />,
    <path key="star" d="M12 2l2.4 4.9 5.4.8-3.9 3.8.9 5.4-4.8-2.5-4.8 2.5.9-5.4L4.2 7.7l5.4-.8L12 2z" />,
    <g key="doc">
      <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
      <path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" />
    </g>,
    <g key="clock">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 6v6l4 2" />
    </g>,
  ];
  const features: [TranslationKey, TranslationKey][] = [
    ['automation.feat1Title', 'automation.feat1Body'],
    ['automation.feat2Title', 'automation.feat2Body'],
    ['automation.feat3Title', 'automation.feat3Body'],
    ['automation.feat4Title', 'automation.feat4Body'],
    ['automation.feat5Title', 'automation.feat5Body'],
    ['automation.feat6Title', 'automation.feat6Body'],
  ];
  const auditChecks: TranslationKey[] = [
    'automation.auditCheck1',
    'automation.auditCheck2',
    'automation.auditCheck3',
    'automation.auditCheck4',
  ];
  const ticks: TranslationKey[] = [
    'automation.tick1',
    'automation.tick2',
    'automation.tick3',
    'automation.tick4',
    'automation.tick5',
  ];
  const chips: TranslationKey[] = [
    'automation.chip1',
    'automation.chip2',
    'automation.chip3',
    'automation.chip4',
    'automation.chip5',
    'automation.chip6',
    'automation.chip7',
    'automation.chip8',
    'automation.chip9',
    'automation.chip10',
  ];
  const faqs: [TranslationKey, TranslationKey][] = [
    ['automation.faq1q', 'automation.faq1a'],
    ['automation.faq2q', 'automation.faq2a'],
    ['automation.faq3q', 'automation.faq3a'],
    ['automation.faq4q', 'automation.faq4a'],
    ['automation.faq5q', 'automation.faq5a'],
    ['automation.faq6q', 'automation.faq6a'],
    ['automation.faq7q', 'automation.faq7a'],
    ['automation.faq8q', 'automation.faq8a'],
  ];

  return (
    <>
      <Seo seo={SEO.automation} />
      <BackBar crumbLabel={t('nav.automation')} />

      <section className="hero" id="local">
        <div className="wrap hero-inner">
          <div className="hero-copy">
            <p className="kicker">{t('automation.heroKicker')}</p>
            <h1>{t('automation.heroTitle')}</h1>
            <p className="hero-sub">{t('automation.heroSub1')}</p>
            <p className="hero-sub">{t('automation.heroSub2')}</p>
            <p className="hero-sub">{t('automation.heroSub3')}</p>
            <div className="hero-actions">
              <a className="btn btn-blue" {...AUTOMATION_BOOKING_PROPS}>
                {t('automation.heroCta')}
              </a>
              <a className="btn btn-white" href="#local-how" onClick={(e) => { e.preventDefault(); document.getElementById('local-how')?.scrollIntoView({ behavior: 'smooth' }); }}>
                {t('automation.heroHow')}
              </a>
            </div>
            <div className="hero-proof">
              {proof.map(([strong, label]) => (
                <div className="proof-item" key={strong}>
                  <strong>{t(strong)}</strong>
                  <span>{t(label)}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="hero-media">
            <img src="/assets/local-hero.svg" alt={t('automation.heroAlt')} />
            <div className="hero-card">
              <div className="hero-card-title">{t('automation.heroCardTitle')}</div>
              <div className="hero-card-body">
                <span className="hc-dot" aria-hidden="true" />
                <div>
                  <strong>{t('automation.heroCardStrong')}</strong>
                  <span>{t('automation.heroCardBody')}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <p className="kicker">{t('automation.problemKicker')}</p>
            <h2>{t('automation.problemTitle')}</h2>
            <p>{t('automation.problemSub')}</p>
          </div>
          <div className="feature-grid">
            {problems.map(([title, body], i) => (
              <div className="feature-card" key={title}>
                <div className="feature-num">{`0${i + 1}`}</div>
                <h3>{t(title)}</h3>
                <p>{t(body)}</p>
              </div>
            ))}
          </div>
          <p className="section-note">{t('automation.problemNote')}</p>
        </div>
      </section>

      <section className="section" id="local-how">
        <div className="wrap">
          <div className="section-head">
            <p className="kicker">{t('automation.howKicker')}</p>
            <h2>{t('automation.howTitle')}</h2>
            <p>{t('automation.howSub')}</p>
          </div>
          <div className="steps">
            {steps.map(([title, body], i) => (
              <div className="step" key={title}>
                <div className="step-num">{i + 1}</div>
                <h3>{t(title)}</h3>
                <p>{t(body)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <p className="kicker">{t('automation.getKicker')}</p>
            <h2>{t('automation.getTitle')}</h2>
            <p>{t('automation.getSub')}</p>
          </div>
          <div className="feature-grid">
            {features.map(([title, body], i) => (
              <div className="feature-card" key={title}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  {featureIcons[i]}
                </svg>
                <h3>{t(title)}</h3>
                <p>{t(body)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="local-audit">
        <div className="wrap">
          <div className="section-head">
            <p className="kicker">{t('automation.auditKicker')}</p>
            <h2>{t('automation.auditTitle')}</h2>
            <p>{t('automation.auditSub')}</p>
          </div>
          <div className="audit-grid">
            <div>
              <h3>{t('automation.auditCallTitle')}</h3>
              <ul className="check-list">
                {auditChecks.map((key) => (
                  <li key={key}><CheckIcon /><span>{t(key)}</span></li>
                ))}
              </ul>
              <a className="btn btn-blue" {...AUTOMATION_BOOKING_PROPS}>
                {t('automation.auditCta')} <ArrowRightIcon />
              </a>
            </div>
            <div className="audit-card">
              <p className="audit-card-label">{t('automation.costLabel')}</p>
              <p className="audit-card-price">$495<span>{t('automation.pricePerMonth')}</span></p>
              <p className="audit-card-note">{t('automation.priceNote')}</p>
              <ul className="tick-list">
                {ticks.map((key) => (
                  <li key={key}><TickIcon /><span>{t(key)}</span></li>
                ))}
              </ul>
              <p className="audit-card-foot">{t('automation.costFoot')}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <p className="kicker">{t('automation.whoKicker')}</p>
            <h2>{t('automation.whoTitle')}</h2>
            <p>{t('automation.whoSub')}</p>
          </div>
          <div className="chip-row">
            {chips.map((key) => (
              <span className="chip" key={key}>{t(key)}</span>
            ))}
          </div>
          <p className="section-note">{t('automation.whoNote')}</p>
        </div>
      </section>

      <section className="section" id="local-faq">
        <div className="wrap">
          <p className="kicker">{t('automation.faqKicker')}</p>
          <h2>{t('automation.faqTitle')}</h2>
          <FaqList items={faqs.map(([q, a]) => ({ q: t(q), a: t(a) }))} />
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <CtaBand
            title={t('automation.ctaTitle')}
            text={t('automation.ctaText')}
            buttonLabel={t('automation.ctaButton')}
            bookingProps={AUTOMATION_BOOKING_PROPS}
          />
        </div>
      </section>

      <p hidden>
        {t('contact.phone')} <a href={PHONE_TEL}>+1 (737) 271-0776</a>.
      </p>
    </>
  );
}
