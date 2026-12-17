import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ADDRESS,
  AUTOMATION_BOOKING_PROPS,
  EMAIL,
  phoneForPath,
  STAFFING_BOOKING_PROPS,
} from '../site';
import { useLang } from '../i18n';

/* Spanish notice for pages whose body is English-only (legal text,
   audit landing). One language per page: notice is Spanish, body is
   marked lang="en" by the caller where practical. */
export function EsBodyNote() {
  const { lang } = useLang();
  if (lang !== 'es') return null;
  return (
    <p className="es-body-note" lang="es">
      Esta página está en inglés. Si necesita ayuda en español, escríbanos a{' '}
      <a href={`mailto:${EMAIL}`}>{EMAIL}</a> y le atendemos en español.
    </p>
  );
}

/* ---------- small inline icons (same strokes as the live site) ---------- */

export function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" opacity=".25" />
      <path d="M8.5 12.5l2.5 2.5 4.5-5.5" />
    </svg>
  );
}

export function TickIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 6L9 17l-5-5" />
    </svg>
  );
}

export function ArrowRightIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export function ArrowLeftIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 12H5M11 18l-6-6 6-6" />
    </svg>
  );
}

/* ---------- back bar (breadcrumb + back link) ---------- */

export function BackBar({ crumbLabel }: { crumbLabel: string }) {
  const { t } = useLang();
  return (
    <div className="back-bar">
      <div className="wrap back-bar-inner">
        <Link className="back-link" to="/">
          <ArrowLeftIcon /> {t('shared.backHome')}
        </Link>
        <span className="crumb">
          {t('nav.home')} <span aria-hidden="true">/</span> <strong>{crumbLabel}</strong>
        </span>
      </div>
    </div>
  );
}

/* ---------- FAQ (native details elements, plain text in the page) ---------- */

export interface FaqEntry {
  q: string;
  a: string;
}

export function FaqList({ items }: { items: FaqEntry[] }) {
  return (
    <div className="faq-list">
      {items.map((item) => (
        <details className="faq-item" key={item.q}>
          <summary>{item.q}</summary>
          <div className="faq-answer">
            <p>{item.a}</p>
          </div>
        </details>
      ))}
    </div>
  );
}

/* ---------- CTA band ---------- */

export function CtaBand({
  title,
  text,
  buttonLabel,
  orCall = true,
  bookingProps = AUTOMATION_BOOKING_PROPS,
  extraButtonLabel,
}: {
  title: string;
  text: string;
  buttonLabel: string;
  orCall?: boolean;
  bookingProps?: typeof AUTOMATION_BOOKING_PROPS | typeof STAFFING_BOOKING_PROPS;
  extraButtonLabel?: string;
}) {
  const { t } = useLang();
  const phone = phoneForPath(useLocation().pathname);
  return (
    <div className="cta-band">
      <div>
        <h2>{title}</h2>
        <p>{text}</p>
      </div>
      <div className="cta-side">
        <a className="btn btn-blue" {...bookingProps}>
          {buttonLabel}
        </a>
        {extraButtonLabel ? <a className="btn btn-blue" {...bookingProps} style={{ marginTop: '10px' }}>{extraButtonLabel}</a> : null}
        {orCall && phone ? (
          <p className="or">
            {t('shared.orCall')} <a href={phone.tel}>{phone.display}</a>
          </p>
        ) : null}
      </div>
    </div>
  );
}

/* ---------- shared About section ---------- */

export function AboutSection() {
  const { t } = useLang();
  return (
    <section className="section about" id="about">
      <div className="wrap about-grid">
        <div className="about-mark" aria-hidden="true">
          <img src="/assets/sunburst-white.svg" alt="" />
        </div>
        <div>
          <p className="kicker">{t('about.kicker')}</p>
          <h2>{t('about.title')}</h2>
          <blockquote>
            <p style={{ margin: '0 0 16px' }}>
              {t('about.p1')}
            </p>
            <p style={{ margin: '0 0 16px' }}>
              {t('about.p2')}
            </p>
            <p style={{ margin: 0 }}>
              {t('about.p3')}
            </p>
          </blockquote>
          <p className="sign">Lobsang Solutions LLC · Austin, Texas</p>
        </div>
      </div>
    </section>
  );
}

/* ---------- shared Contact section ---------- */

export function ContactSection() {
  const { t } = useLang();
  const pathname = useLocation().pathname.replace(/\/+$/, '') || '/';
  const phone = phoneForPath(pathname);
  const isEnterprise = pathname === '/enterprise';
  const isStaffing = pathname === '/staffing';
  const isCareers = pathname === '/careers' || pathname.startsWith('/careers/');
  const isAutomation = ['/automation','/missed-call-calculator','/calc','/audit','/discovery-call'].includes(pathname);
  return (
    <section className="section" id="contact">
      <div className="wrap">
        <div className="section-head">
          <p className="kicker">{t('contact.kicker')}</p>
          <h2>{t('contact.title')}</h2>
          <p>{phone ? t('contact.sub') : t('contact.subNoPhone')}</p>
        </div>
        <div className="contact-grid">
          <div className="contact-card">
            <h3>Lobsang Solutions LLC</h3>
            {phone ? <div className="contact-line">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.13.96.36 1.9.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0122 16.92z" />
              </svg>
              <div>
                <div className="cl-label">{t('contact.phone')}</div>
                <a href={phone.tel}>{phone.display}</a>
              </div>
            </div> : null}
            <div className="contact-line">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="4" width="20" height="16" rx="2" />
                <path d="M22 7l-10 6L2 7" />
              </svg>
              <div>
                <div className="cl-label">{t('contact.email')}</div>
                <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
              </div>
            </div>
            <div className="contact-line">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0116 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              <div>
                <div className="cl-label">{t('contact.office')}</div>
                <span className="val">{ADDRESS}</span>
              </div>
            </div>
            <div className="contact-line">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <path d="M2 12h20M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z" />
              </svg>
              <div>
                <div className="cl-label">{t('contact.serviceArea')}</div>
                <span className="val" style={{ fontSize: '15.5px', fontWeight: 600 }}>
                  {t('footer.serviceArea')}
                </span>
              </div>
            </div>
          </div>
          <div className="cta-card">
            <h3>{t('home.ctaTitle')}</h3>
            <p>
              {t('home.ctaText')}
            </p>
            {!isEnterprise && !isStaffing && !isCareers ? <a className="btn btn-blue" {...AUTOMATION_BOOKING_PROPS}>{t('home.bookAudit')}</a> : null}
            {isEnterprise ? <><a className="btn btn-blue" {...STAFFING_BOOKING_PROPS}>{t('enterprise.ctaButton')}</a><a className="btn btn-blue" {...STAFFING_BOOKING_PROPS} style={{ marginTop: '10px' }}>{t('enterprise.capabilityBriefing')}</a></> : null}
            {isStaffing ? <a className="btn btn-blue" {...STAFFING_BOOKING_PROPS}>{t('staffing.ctaButton')}</a> : null}
            {!isEnterprise && !isStaffing && !isCareers && !isAutomation ? <a className="btn btn-blue" {...STAFFING_BOOKING_PROPS} style={{ marginTop: '10px' }}>{t('home.bookStaffingCall')}</a> : null}
            {phone ? <p className="or">{t('shared.orCall')} <a href={phone.tel}>{phone.display}</a></p> : null}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- simple page shell (privacy, terms, confirmation, discovery) ---------- */

export function SimpleShell({ children }: { children: ReactNode }) {
  const { t } = useLang();
  const phone = phoneForPath(useLocation().pathname);
  return (
    <div className="simple-page">
      <header>
        <div className="wrap">
          <Link to="/">
            <img className="logo" src="/assets/logo-white.svg" alt="Lobsang Solutions" />
          </Link>
        </div>
      </header>
      <main>{children}</main>
      <footer>
        <div className="wrap">
          <p className="fname">Lobsang Solutions LLC</p>
          <p className="fmeta">{ADDRESS}</p>
          <p className="fmeta">
            {phone ? <><a href={phone.tel}>{phone.display}</a> ·{' '}</> : null}
            <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
          </p>
          <p className="flinks">
            <Link to="/">{t('nav.home')}</Link>
            <Link to="/privacy-policy">{t('footer.privacy')}</Link>
            <Link to="/terms-of-service">{t('footer.terms')}</Link>
          </p>
        </div>
      </footer>
    </div>
  );
}
