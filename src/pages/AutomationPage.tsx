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
import { useLang } from '../i18n';

/**
 * Automation page: the missed-call assistant for local home-service
 * businesses. Port of the live site's #/local view. Same copy, same
 * structure, same $495/month after a free 30-day pilot.
 */
export default function AutomationPage() {
  const { lang } = useLang();
  return (
    <>
      <Seo seo={SEO.automation} />
      <BackBar crumbLabel="Automation" />
      {lang === 'es' && (
        <div className="wrap">
          <p className="es-body-note" lang="es">
            Nota: esta página está en inglés por ahora. Llámenos o
            escríbanos y con gusto le ayudamos en español.
          </p>
        </div>
      )}

      <section className="hero" id="local">
        <div className="wrap hero-inner">
          <div className="hero-copy">
            <p className="kicker">For Local Businesses</p>
            <h1>Your phone rang while you were on a job. You missed a $5,000 job.</h1>
            <p className="hero-sub">
              A missed call is a customer calling your competitor next.
            </p>
            <p className="hero-sub">
              Your personal assistant answers every call in your business
              name, texts the caller back in under a minute, and books the job
              on your calendar.
            </p>
            <p className="hero-sub">
              Plumbers, HVAC, electricians, roofers, and every local shop that
              loses jobs while the phone rings.
            </p>
            <div className="hero-actions">
              <a className="btn btn-blue" {...AUTOMATION_BOOKING_PROPS}>
                Get your free missed-call audit
              </a>
              <a className="btn btn-white" href="#local-how" onClick={(e) => { e.preventDefault(); document.getElementById('local-how')?.scrollIntoView({ behavior: 'smooth' }); }}>
                See how it works
              </a>
            </div>
            <div className="hero-proof">
              <div className="proof-item">
                <strong>&lt;1 min</strong>
                <span>Text back after a missed call</span>
              </div>
              <div className="proof-item">
                <strong>Your name</strong>
                <span>Answers in your business name</span>
              </div>
              <div className="proof-item">
                <strong>On your calendar</strong>
                <span>Jobs booked straight away</span>
              </div>
            </div>
          </div>
          <div className="hero-media">
            <img src="/assets/local-hero.svg" alt={lang === 'es' ? 'Trabajador sosteniendo ductos y hablando por teléfono' : 'Tradesperson holding ductwork and talking on the phone'} />
            <div className="hero-card">
              <div className="hero-card-title">Missed call at 2:14 PM</div>
              <div className="hero-card-body">
                <span className="hc-dot" aria-hidden="true" />
                <div>
                  <strong>Text sent in under a minute</strong>
                  <span>Customer booked for Thursday, 9 AM</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <p className="kicker">The problem</p>
            <h2>You are on a job. The phone rings. The job goes to the next shop.</h2>
            <p>
              Your customers call once. If nobody picks up, they call the next
              name on the list. Every missed call is money walking away.
            </p>
          </div>
          <div className="feature-grid">
            <div className="feature-card">
              <div className="feature-num">01</div>
              <h3>The phone rings on a job</h3>
              <p>
                You are under a sink, up a ladder, or driving between calls.
                You cannot pick up.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-num">02</div>
              <h3>The caller tries the next shop</h3>
              <p>
                Most callers do not leave a message. They call the next name
                they find.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-num">03</div>
              <h3>The job is gone before you check voicemail</h3>
              <p>
                By the time you call back, the job is booked. The customer is
                gone.
              </p>
            </div>
          </div>
          <p className="section-note">
            The phone is your front door. When it rings and nobody answers,
            the door is closed.
          </p>
        </div>
      </section>

      <section className="section" id="local-how">
        <div className="wrap">
          <div className="section-head">
            <p className="kicker">How it works</p>
            <h2>Every call answered, every job booked</h2>
            <p>
              Three steps. No new phone number. No app to learn. It works with
              the number you already use.
            </p>
          </div>
          <div className="steps">
            <div className="step">
              <div className="step-num">1</div>
              <h3>Your assistant answers</h3>
              <p>
                When you miss a call, your assistant answers in your business
                name, the way you would. You name your assistant, and your
                customers hear your shop, not a call center.
              </p>
            </div>
            <div className="step">
              <div className="step-num">2</div>
              <h3>Texts back in under a minute</h3>
              <p>
                The caller gets a text right away, while they are still
                looking for help. No waiting. No second call to the next shop.
              </p>
            </div>
            <div className="step">
              <div className="step-num">3</div>
              <h3>Books the job on your calendar</h3>
              <p>
                Your assistant finds out what the caller needs, books the
                appointment, and puts it on your calendar. You see the job,
                the name, and the number.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <p className="kicker">What you get</p>
            <h2>Everything you need to stop losing jobs to missed calls</h2>
            <p>One setup. One monthly price. No surprises.</p>
          </div>
          <div className="feature-grid">
            <div className="feature-card">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.13.96.36 1.9.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0122 16.92z" />
              </svg>
              <h3>Missed-call text back</h3>
              <p>
                Every missed call gets a text in under a minute, in your
                business name.
              </p>
            </div>
            <div className="feature-card">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="18" height="18" rx="2" />
                <path d="M16 2v4M8 2v4M3 10h18" />
              </svg>
              <h3>Booking on your calendar</h3>
              <p>
                Jobs go straight onto your calendar, with the customer name
                and number.
              </p>
            </div>
            <div className="feature-card">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z" />
              </svg>
              <h3>Follow-up texts</h3>
              <p>
                Callers who do not book right away get a polite follow-up, so
                the job does not slip away.
              </p>
            </div>
            <div className="feature-card">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2l2.4 4.9 5.4.8-3.9 3.8.9 5.4-4.8-2.5-4.8 2.5.9-5.4L4.2 7.7l5.4-.8L12 2z" />
              </svg>
              <h3>Review requests</h3>
              <p>
                Happy customers get a short text asking for a review, so your
                Google rating grows.
              </p>
            </div>
            <div className="feature-card">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                <path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" />
              </svg>
              <h3>One place for calls, texts, and bookings</h3>
              <p>
                Every call, text, and booking is kept in one place, so nothing
                is lost in a notebook or a phone.
              </p>
            </div>
            <div className="feature-card">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <path d="M12 6v6l4 2" />
              </svg>
              <h3>Set up for you</h3>
              <p>
                We set it up with you, in your business name, with your
                hours and your services. You do not touch a thing.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="local-audit">
        <div className="wrap">
          <div className="section-head">
            <p className="kicker">Free missed-call audit</p>
            <h2>Find out what missed calls cost you</h2>
            <p>
              A free 30-minute call. We look at how your calls are handled
              today and show you where jobs are slipping away. No pressure, no
              obligation.
            </p>
          </div>
          <div className="audit-grid">
            <div>
              <h3>What happens on the audit call</h3>
              <ul className="check-list">
                <li><CheckIcon /><span>We ask how your calls are handled today</span></li>
                <li><CheckIcon /><span>We show you where jobs slip away</span></li>
                <li><CheckIcon /><span>We tell you what your assistant would do differently</span></li>
                <li><CheckIcon /><span>You decide if you want to try it</span></li>
              </ul>
              <a className="btn btn-blue" {...AUTOMATION_BOOKING_PROPS}>
                Book your free audit <ArrowRightIcon />
              </a>
            </div>
            <div className="audit-card">
              <p className="audit-card-label">What it costs</p>
              <p className="audit-card-price">$495<span>/month</span></p>
              <p className="audit-card-note">after a free 30-day pilot</p>
              <ul className="tick-list">
                <li><TickIcon /><span>Free 30-day pilot, no card needed</span></li>
                <li><TickIcon /><span>Missed-call text back in under a minute</span></li>
                <li><TickIcon /><span>Booking straight onto your calendar</span></li>
                <li><TickIcon /><span>Follow-up texts and review requests</span></li>
                <li><TickIcon /><span>Set up for you, in your business name</span></li>
              </ul>
              <p className="audit-card-foot">
                One missed job can cost more than a month. The audit is free.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <p className="kicker">Who it is for</p>
            <h2>Built for shops and crews who work with their hands</h2>
            <p>
              If the phone rings while you are on a job, this is for you.
            </p>
          </div>
          <div className="chip-row">
            <span className="chip">Plumbers</span>
            <span className="chip">HVAC</span>
            <span className="chip">Electricians</span>
            <span className="chip">Roofers</span>
            <span className="chip">Garage door</span>
            <span className="chip">Locksmiths</span>
            <span className="chip">Tree removal</span>
            <span className="chip">Towing</span>
            <span className="chip">Auto detailing</span>
            <span className="chip">General contractors</span>
          </div>
          <p className="section-note">
            If your trade is not listed, ask us. If you lose jobs to missed
            calls, it fits.
          </p>
        </div>
      </section>

      <section className="section" id="local-faq">
        <div className="wrap">
          <p className="kicker">Questions</p>
          <h2>Questions local owners ask</h2>
          <FaqList
            items={[
              {
                q: 'Do I need to change my phone number?',
                a: 'No. The assistant works with the business number you already use.',
              },
              {
                q: 'Will callers know it is not me?',
                a: 'Your assistant answers in your business name, the way you would. You name your assistant, and your customers hear your shop, not a call center.',
              },
              {
                q: 'What happens after the free 30-day pilot?',
                a: 'After the pilot, the price is $495 a month. We state the price in plain terms before any work starts, and the audit itself is free.',
              },
              {
                q: 'How fast does it text a caller back?',
                a: 'In under a minute. A missed call turns into a text conversation right away.',
              },
              {
                q: 'Can it book jobs on my calendar?',
                a: 'Yes. Your assistant finds out what the caller needs, books the appointment, and puts it on your calendar.',
              },
              {
                q: 'What if a caller just wants a price?',
                a: 'Your assistant asks what they need and books the visit, or takes a message for you, the way you tell us to handle it.',
              },
              {
                q: 'Do you build websites too?',
                a: 'Yes. We build clean, professional websites for local businesses. The site says what you do, where you work, and how to reach you, with tap-to-call and online booking built in.',
              },
              {
                q: 'Where do you work?',
                a: 'Austin, Travis County and beyond.',
              },
            ]}
          />
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <CtaBand
            title="Stop losing jobs to missed calls."
            text="Book a free missed-call audit. Thirty minutes. We show you where jobs slip away, and what your assistant would do differently."
            buttonLabel="Book your free audit"
            bookingProps={AUTOMATION_BOOKING_PROPS}
          />
        </div>
      </section>

      <p hidden>
        Phone <a href={PHONE_TEL}>+1 (737) 271-0776</a>.
      </p>
    </>
  );
}
