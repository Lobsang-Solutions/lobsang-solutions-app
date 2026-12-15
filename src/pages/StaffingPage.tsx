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
 * Staffing page: the IT staffing service. NEW page, built from the brief
 * (there is no staffing door on the live site; the old site folds this
 * into the Enterprise view). Everything here comes from the brief or
 * from copy already on the live site:
 *  - roles: senior architects, engineers, cloud, forward-deployed, AI
 *    engineers, product engineers, web/front-end developers
 *  - Texas and nationwide; 1099 or W2
 *  - fast sourcing and vetting after client commitment
 *  - NEVER claims a bench of candidates
 * Enterprise keeps the buyer pitch; this page is the service detail.
 * Hero uses door-enterprise.svg (distinct from the enterprise
 * door-government.svg). All body copy, FAQ, CTA props and alt text
 * go through t() (staffing.* keys, EN+ES in i18n.tsx).
 */
export default function StaffingPage() {
  const { t } = useLang();

  const proof: [TranslationKey, TranslationKey][] = [
    ['staffing.proof1Strong', 'staffing.proof1'],
    ['staffing.proof2Strong', 'staffing.proof2'],
    ['staffing.proof3Strong', 'staffing.proof3'],
  ];
  const roles: [TranslationKey, TranslationKey][] = [
    ['staffing.role1Title', 'staffing.role1Body'],
    ['staffing.role2Title', 'staffing.role2Body'],
    ['staffing.role3Title', 'staffing.role3Body'],
    ['staffing.role4Title', 'staffing.role4Body'],
    ['staffing.role5Title', 'staffing.role5Body'],
    ['staffing.role6Title', 'staffing.role6Body'],
    ['staffing.role7Title', 'staffing.role7Body'],
    ['staffing.role8Title', 'staffing.role8Body'],
  ];
  const steps: [TranslationKey, TranslationKey][] = [
    ['staffing.step1Title', 'staffing.step1Body'],
    ['staffing.step2Title', 'staffing.step2Body'],
    ['staffing.step3Title', 'staffing.step3Body'],
  ];
  const engage: [TranslationKey, TranslationKey][] = [
    ['staffing.engage1Title', 'staffing.engage1Body'],
    ['staffing.engage2Title', 'staffing.engage2Body'],
    ['staffing.engage3Title', 'staffing.engage3Body'],
  ];
  const checks: TranslationKey[] = [
    'staffing.check1',
    'staffing.check2',
    'staffing.check3',
    'staffing.check4',
  ];
  const ticks: TranslationKey[] = [
    'staffing.tick1',
    'staffing.tick2',
    'staffing.tick3',
    'staffing.tick4',
    'staffing.tick5',
  ];
  const faqs: [TranslationKey, TranslationKey][] = [
    ['staffing.faq1q', 'staffing.faq1a'],
    ['staffing.faq2q', 'staffing.faq2a'],
    ['staffing.faq3q', 'staffing.faq3a'],
    ['staffing.faq4q', 'staffing.faq4a'],
    ['staffing.faq5q', 'staffing.faq5a'],
    ['staffing.faq6q', 'staffing.faq6a'],
    ['staffing.faq7q', 'staffing.faq7a'],
    ['staffing.faq8q', 'staffing.faq8a'],
    ['staffing.faq9q', 'staffing.faq9a'],
  ];

  return (
    <>
      <Seo seo={SEO.staffing} />
      <BackBar crumbLabel={t('nav.staffing')} />

      <section className="hero" id="staffing">
        <div className="wrap hero-inner">
          <div className="hero-copy">
            <p className="kicker">{t('staffing.heroKicker')}</p>
            <h1>{t('staffing.heroTitle')}</h1>
            <p className="hero-sub">{t('staffing.heroSub1')}</p>
            <p className="hero-sub">{t('staffing.heroSub2')}</p>
            <p className="hero-sub">{t('staffing.heroSub3')}</p>
            <div className="hero-actions">
              <a className="btn btn-blue" {...STAFFING_BOOKING_PROPS}>
                {t('staffing.bookCall')}
              </a>
              <a className="btn btn-white" href="#staffing-roles" onClick={(e) => { e.preventDefault(); document.getElementById('staffing-roles')?.scrollIntoView({ behavior: 'smooth' }); }}>
                {t('staffing.seeRoles')}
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
            <img src="/assets/door-enterprise.svg" alt={t('staffing.heroAlt')} />
            <div className="hero-card">
              <div className="hero-card-title">{t('staffing.heroCardTitle')}</div>
              <div className="hero-card-body">
                <span className="hc-dot" aria-hidden="true" />
                <div>
                  <strong>{t('staffing.heroCardStrong')}</strong>
                  <span>{t('staffing.heroCardBody')}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="staffing-roles">
        <div className="wrap">
          <div className="section-head">
            <p className="kicker">{t('staffing.rolesKicker')}</p>
            <h2>{t('staffing.rolesTitle')}</h2>
            <p>{t('staffing.rolesSub')}</p>
          </div>
          <div className="feature-grid">
            {roles.map(([title, body]) => (
              <div className="feature-card" key={title}>
                <h3>{t(title)}</h3>
                <p>{t(body)}</p>
              </div>
            ))}
          </div>
          <p className="section-note">{t('staffing.rolesNote')}</p>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <p className="kicker">{t('staffing.howKicker')}</p>
            <h2>{t('staffing.howTitle')}</h2>
            <p>{t('staffing.howSub')}</p>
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
          <p className="section-note">{t('staffing.howNote')}</p>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <p className="kicker">{t('staffing.engageKicker')}</p>
            <h2>{t('staffing.engageTitle')}</h2>
            <p>{t('staffing.engageSub')}</p>
          </div>
          <div className="feature-grid">
            {engage.map(([title, body]) => (
              <div className="feature-card" key={title}>
                <h3>{t(title)}</h3>
                <p>{t(body)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="staffing-start">
        <div className="wrap">
          <div className="section-head">
            <p className="kicker">{t('staffing.startKicker')}</p>
            <h2>{t('staffing.startTitle')}</h2>
            <p>{t('staffing.startSub')}</p>
          </div>
          <div className="audit-grid">
            <div>
              <h3>{t('staffing.callTitle')}</h3>
              <ul className="check-list">
                {checks.map((key) => (
                  <li key={key}><CheckIcon /><span>{t(key)}</span></li>
                ))}
              </ul>
              <a className="btn btn-blue" {...STAFFING_BOOKING_PROPS}>
                {t('staffing.bookCall')} <ArrowRightIcon />
              </a>
            </div>
            <div className="audit-card">
              <p className="audit-card-label">{t('staffing.costLabel')}</p>
              <p className="audit-card-price" style={{ fontSize: 26, lineHeight: 1.25 }}>
                {t('staffing.costPrice')}
              </p>
              <p className="audit-card-note">{t('staffing.costNote')}</p>
              <ul className="tick-list">
                {ticks.map((key) => (
                  <li key={key}><TickIcon /><span>{t(key)}</span></li>
                ))}
              </ul>
              <p className="audit-card-foot">{t('staffing.costFoot')}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="staffing-faq">
        <div className="wrap">
          <p className="kicker">{t('staffing.faqKicker')}</p>
          <h2>{t('staffing.faqTitle')}</h2>
          <FaqList items={faqs.map(([q, a]) => ({ q: t(q), a: t(a) }))} />
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <CtaBand
            title={t('staffing.ctaTitle')}
            text={t('staffing.ctaText')}
            buttonLabel={t('staffing.ctaButton')}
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
