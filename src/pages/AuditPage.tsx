import { Link } from 'react-router-dom';
import Seo from '../components/Seo';
import { ADDRESS, AUTOMATION_BOOKING_PROPS, EMAIL, PHONE_DISPLAY, PHONE_TEL, SEO } from '../site';
import { EsBodyNote } from '../components/Shared';

/**
 * Audit page: an exact port of audit.html, the live ad landing page.
 * Same copy, same offer, same layout. Scoped .audit-page styles in
 * main.css keep its look identical without leaking into the site.
 */
export default function AuditPage() {
  return (
    <>
      <Seo seo={SEO.audit} />
      <div className="audit-page">
        <header>
          <div className="wrap">
            <Link to="/">
              <img className="logo" src="/assets/logo-white.svg" alt="Lobsang Solutions" />
            </Link>
          </div>
        </header>

        <div className="hero">
          <img src="/assets/audit-hero.svg" alt="Worker checking phone on a job" />
        </div>

        <main>
          <EsBodyNote />
          <h1>
            Your phone rang while you were on a job. <span className="punch">You missed a $5,000 job.</span>
          </h1>

          <p className="lede">
            A missed call is a customer calling your competitor next. Every
            time the phone rings and nobody picks up, that customer moves on
            to the next shop on the list.
          </p>

          <p className="lede">
            Book a free 30-minute missed-call audit and we will show you what
            missed calls are costing your shop, and what your assistant would
            do about it.
          </p>

          <div className="stats">
            <div className="stat">
              <b>Under a minute</b>
              <span>Text back after a missed call</span>
            </div>
            <div className="stat">
              <b>Every call answered</b>
              <span>In your business name, the way you would answer</span>
            </div>
            <div className="stat">
              <b>Booked on your calendar</b>
              <span>Jobs go straight onto your calendar</span>
            </div>
          </div>

          <h2>What happens on the audit call</h2>
          <p className="audit-intro">
            A short call about how your calls are handled today and where jobs
            are slipping away.
          </p>
          <ul className="ticks">
            <li>We ask how your calls are handled today</li>
            <li>We show you where jobs slip away</li>
            <li>We tell you what your assistant would do differently</li>
            <li>You decide if you want to try it</li>
          </ul>

          <p className="offer">$495/month after a free 30-day pilot.</p>
          <a className="btn" {...AUTOMATION_BOOKING_PROPS}>
            Book my free audit
          </a>
          <p className="btn-note">Free 30-minute call. No pressure, no obligation.</p>

          <div className="contact">
            <p>
              Rather talk first? Call{' '}
              <a className="tel" href={PHONE_TEL}>{PHONE_DISPLAY}</a>
            </p>
            <p>
              Email <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
            </p>
          </div>
        </main>

        <footer>
          <div className="wrap">
            <p className="fname">Lobsang Solutions LLC</p>
            <p className="fmeta">{ADDRESS}</p>
            <p className="fmeta">
              <a href={PHONE_TEL}>{PHONE_DISPLAY}</a> ·{' '}
              <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
            </p>
          </div>
        </footer>

        <div className="sticky-cta">
          <a className="btn" {...AUTOMATION_BOOKING_PROPS}>
            Book my free audit
          </a>
        </div>
      </div>
    </>
  );
}
