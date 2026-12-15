import { Link } from 'react-router-dom';
import Seo from '../components/Seo';
import {
  ArrowRightIcon,
  BackBar,
  CheckIcon,
  CtaBand,
  FaqList,
  TickIcon,
} from '../components/Shared';
import { STAFFING_BOOKING_PROPS, PHONE_TEL, SEO } from '../site';
import { useLang, type TranslationKey } from '../i18n';

/**
 * Enterprise page: the government and enterprise buyer pitch. Port of the
 * live site's #/enterprise view. Same copy and structure. This page is
 * the buyer-facing door: why to hire us, who we have worked with, and
 * how to start. The service detail (roles, engagement, vetting) lives
 * on /staffing. Hero uses door-government.svg (distinct from the
 * staffing door-enterprise.svg). All body copy, FAQ, CTA props and
 * alt text go through t() (enterprise.* keys, EN+ES in i18n.tsx).
 */
export default function EnterprisePage() {
  const { t } = useLang();

  const proof: [TranslationKey, TranslationKey][] = [
    ['enterprise.proof1Strong', 'enterprise.proof1'],
    ['enterprise.proof2Strong', 'enterprise.proof2'],
    ['enterprise.proof3Strong', 'enterprise.proof3'],
  ];
  const problems: [TranslationKey, TranslationKey][] = [
    ['enterprise.problem1Title', 'enterprise.problem1Body'],
    ['enterprise.problem2Title', 'enterprise.problem2Body'],
    ['enterprise.problem3Title', 'enterprise.problem3Body'],
  ];
  const steps: [TranslationKey, TranslationKey][] = [
    ['enterprise.step1Title', 'enterprise.step1Body'],
    ['enterprise.step2Title', 'enterprise.step2Body'],
    ['enterprise.step3Title', 'enterprise.step3Body'],
  ];
  const roles: [TranslationKey, TranslationKey][] = [
    ['enterprise.role1Title', 'enterprise.role1Body'],
    ['enterprise.role2Title', 'enterprise.role2Body'],
    ['enterprise.role3Title', 'enterprise.role3Body'],
    ['enterprise.role4Title', 'enterprise.role4Body'],
    ['enterprise.role5Title', 'enterprise.role5Body'],
    ['enterprise.role6Title', 'enterprise.role6Body'],
  ];
  const why: [TranslationKey, TranslationKey][] = [
    ['enterprise.why1Title', 'enterprise.why1Body'],
    ['enterprise.why2Title', 'enterprise.why2Body'],
    ['enterprise.why3Title', 'enterprise.why3Body'],
  ];
  const checks: TranslationKey[] = [
    'enterprise.check1',
    'enterprise.check2',
    'enterprise.check3',
    'enterprise.check4',
  ];
  const ticks: TranslationKey[] = [
    'enterprise.tick1',
    'enterprise.tick2',
    'enterprise.tick3',
    'enterprise.tick4',
    'enterprise.tick5',
  ];
  const faqs: [TranslationKey, TranslationKey][] = [
    ['enterprise.faq1q', 'enterprise.faq1a'],
    ['enterprise.faq2q', 'enterprise.faq2a'],
    ['enterprise.faq3q', 'enterprise.faq3a'],
    ['enterprise.faq4q', 'enterprise.faq4a'],
    ['enterprise.faq5q', 'enterprise.faq5a'],
    ['enterprise.faq6q', 'enterprise.faq6a'],
    ['enterprise.faq7q', 'enterprise.faq7a'],
    ['enterprise.faq8q', 'enterprise.faq8a'],
  ];

  return (
    <>
      <Seo seo={SEO.enterprise} />
      <BackBar crumbLabel={t('nav.enterprise')} />

      <section className="hero" id="enterprise">
        <div className="wrap hero-inner">
          <div className="hero-copy">
            <p className="kicker">{t('enterprise.heroKicker')}</p>
            <h1>{t('enterprise.heroTitle')}</h1>
            <p className="hero-sub">{t('enterprise.heroSub1')}</p>
            <p className="hero-sub">{t('enterprise.heroSub2')}</p>
            <div className="hero-actions">
              <a className="btn btn-blue" {...STAFFING_BOOKING_PROPS}>
                {t('enterprise.bookCall')}
              </a>
              <Link className="btn btn-white" to="/staffing">
                {t('enterprise.seeRoles')}
              </Link>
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
            <img src="/assets/door-government.svg" alt={t('enterprise.heroAlt')} />
            <div className="hero-card">
              <div className="hero-card-title">{t('enterprise.heroCardTitle')}</div>
              <div className="hero-card-body">
                <span className="hc-dot" aria-hidden="true" />
                <div>
                  <strong>{t('enterprise.heroCardStrong')}</strong>
                  <span>{t('enterprise.heroCardBody')}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <p className="kicker">{t('enterprise.problemKicker')}</p>
            <h2>{t('enterprise.problemTitle')}</h2>
            <p>{t('enterprise.problemSub')}</p>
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
          <p className="section-note">{t('enterprise.problemNote')}</p>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <p className="kicker">{t('enterprise.howKicker')}</p>
            <h2>{t('enterprise.howTitle')}</h2>
            <p>{t('enterprise.howSub')}</p>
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
            <p className="kicker">{t('enterprise.whoKicker')}</p>
            <h2>{t('enterprise.whoTitle')}</h2>
            <p>{t('enterprise.whoSub')}</p>
          </div>
          <div className="feature-grid">
            {roles.map(([title, body]) => (
              <div className="feature-card" key={title}>
                <h3>{t(title)}</h3>
                <p>{t(body)}</p>
              </div>
            ))}
          </div>
          <p className="section-note">{t('enterprise.whoNote')}</p>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <p className="kicker">{t('enterprise.whyKicker')}</p>
            <h2>{t('enterprise.whyTitle')}</h2>
            <p>{t('enterprise.whySub')}</p>
          </div>
          <div className="logo-row" aria-label={t('enterprise.logoAria')}>
            <span>Walmart Labs</span>
            <span>Florida Blue</span>
            <span>Neiman Marcus</span>
            <span>Texas Comptroller of Public Accounts</span>
            <span>Kaiser Permanente</span>
          </div>
          <div className="feature-grid" style={{ marginTop: 28 }}>
            {why.map(([title, body]) => (
              <div className="feature-card" key={title}>
                <h3>{t(title)}</h3>
                <p>{t(body)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="enterprise-start">
        <div className="wrap">
          <div className="section-head">
            <p className="kicker">{t('enterprise.startKicker')}</p>
            <h2>{t('enterprise.startTitle')}</h2>
            <p>{t('enterprise.startSub')}</p>
          </div>
          <div className="audit-grid">
            <div>
              <h3>{t('enterprise.callTitle')}</h3>
              <ul className="check-list">
                {checks.map((key) => (
                  <li key={key}><CheckIcon /><span>{t(key)}</span></li>
                ))}
              </ul>
              <a className="btn btn-blue" {...STAFFING_BOOKING_PROPS}>
                {t('enterprise.bookCall')} <ArrowRightIcon />
              </a>
            </div>
            <div className="audit-card">
              <p className="audit-card-label">{t('enterprise.costLabel')}</p>
              <p className="audit-card-price" style={{ fontSize: 26, lineHeight: 1.25 }}>
                {t('enterprise.costPrice')}
              </p>
              <p className="audit-card-note">{t('enterprise.costNote')}</p>
              <ul className="tick-list">
                {ticks.map((key) => (
                  <li key={key}><TickIcon /><span>{t(key)}</span></li>
                ))}
              </ul>
              <p className="audit-card-foot">{t('enterprise.costFoot')}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="enterprise-faq">
        <div className="wrap">
          <p className="kicker">{t('enterprise.faqKicker')}</p>
          <h2>{t('enterprise.faqTitle')}</h2>
          <FaqList items={faqs.map(([q, a]) => ({ q: t(q), a: t(a) }))} />
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <CtaBand
            title={t('enterprise.ctaTitle')}
            text={t('enterprise.ctaText')}
            buttonLabel={t('enterprise.ctaButton')}
            bookingProps={STAFFING_BOOKING_PROPS}
          />
        </div>
      </section>

      <p hidden>
        {t('contact.phone')} <a href={PHONE_TEL}>+1 (737) 271-0776</a>.
      </p>
    </>
  );
}
