import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  ADDRESS,
  AUTOMATION_BOOKING_PROPS,
  EMAIL,
  PHONE_DISPLAY,
  PHONE_TEL,
  STAFFING_BOOKING_PROPS,
} from '../site';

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
  return (
    <div className="back-bar">
      <div className="wrap back-bar-inner">
        <Link className="back-link" to="/">
          <ArrowLeftIcon /> Back to homepage
        </Link>
        <span className="crumb">
          Home <span aria-hidden="true">/</span> <strong>{crumbLabel}</strong>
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
}: {
  title: string;
  text: string;
  buttonLabel: string;
  orCall?: boolean;
  bookingProps?: typeof AUTOMATION_BOOKING_PROPS | typeof STAFFING_BOOKING_PROPS;
}) {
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
        {orCall ? (
          <p className="or">
            or call <a href={PHONE_TEL}>{PHONE_DISPLAY}</a>
          </p>
        ) : null}
      </div>
    </div>
  );
}

/* ---------- shared About section ---------- */

export function AboutSection() {
  return (
    <section className="section about" id="about">
      <div className="wrap about-grid">
        <div className="about-mark" aria-hidden="true">
          <img src="/assets/sunburst-white.svg" alt="" />
        </div>
        <div>
          <p className="kicker">About</p>
          <h2>About Lobsang Solutions</h2>
          <blockquote>
            <p style={{ margin: '0 0 16px' }}>
              We are based in Austin, Texas, in the Capital Area, at 1005
              Congress Avenue, Suite 925. We serve two distinct groups of
              clients, based on their needs.
            </p>
            <p style={{ margin: '0 0 16px' }}>
              For our local businesses in Austin, Travis County and beyond, we
              provide a tried and tested revenue generation system. Your
              assistant answers in the business name, texts callers back in
              under a minute, and books jobs on the calendar, and handles
              everything in between, with your permission.
            </p>
            <p style={{ margin: 0 }}>
              For government and enterprise teams, we provide IT staffing
              across Texas and nationwide: architects and engineers across
              cloud, AI, forward-deployed and production roles, at senior,
              manager and executive levels, along with web developers and
              front-end developers.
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
  return (
    <section className="section" id="contact">
      <div className="wrap">
        <div className="section-head">
          <p className="kicker">Contact</p>
          <h2>Get in touch</h2>
          <p>Call, email, or book a time. You will reach us directly.</p>
        </div>
        <div className="contact-grid">
          <div className="contact-card">
            <h3>Lobsang Solutions LLC</h3>
            <div className="contact-line">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.13.96.36 1.9.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0122 16.92z" />
              </svg>
              <div>
                <div className="cl-label">Phone</div>
                <a href={PHONE_TEL}>{PHONE_DISPLAY}</a>
              </div>
            </div>
            <div className="contact-line">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="4" width="20" height="16" rx="2" />
                <path d="M22 7l-10 6L2 7" />
              </svg>
              <div>
                <div className="cl-label">Email</div>
                <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
              </div>
            </div>
            <div className="contact-line">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0116 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              <div>
                <div className="cl-label">Office</div>
                <span className="val">{ADDRESS}</span>
              </div>
            </div>
            <div className="contact-line">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <path d="M2 12h20M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z" />
              </svg>
              <div>
                <div className="cl-label">Service area</div>
                <span className="val" style={{ fontSize: '15.5px', fontWeight: 600 }}>
                  Local: Austin, Travis County and beyond · Staffing: Texas &amp; nationwide
                </span>
              </div>
            </div>
          </div>
          <div className="cta-card">
            <h3>Ready to talk?</h3>
            <p>
              Book a short call and tell us what you need. Local shops can
              start with a free missed-call audit. Staffing teams can start
              with a conversation about the role.
            </p>
            <a className="btn btn-blue" {...AUTOMATION_BOOKING_PROPS}>
              Book a missed-call audit
            </a>
            <a
              className="btn btn-blue"
              {...STAFFING_BOOKING_PROPS}
              style={{ marginTop: '10px' }}
            >
              Book a staffing call
            </a>
            <p className="or">
              or call <a href={PHONE_TEL}>{PHONE_DISPLAY}</a>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- simple page shell (privacy, terms, confirmation, discovery) ---------- */

export function SimpleShell({ children }: { children: ReactNode }) {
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
            <a href={PHONE_TEL}>{PHONE_DISPLAY}</a> ·{' '}
            <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
          </p>
          <p className="flinks">
            <Link to="/">Home</Link>
            <Link to="/privacy-policy">Privacy Policy</Link>
            <Link to="/terms-of-service">Terms of Service</Link>
          </p>
        </div>
      </footer>
    </div>
  );
}
