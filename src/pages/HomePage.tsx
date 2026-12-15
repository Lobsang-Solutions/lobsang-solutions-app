import { Link } from 'react-router-dom';
import Seo from '../components/Seo';
import { ArrowRightIcon, CtaBand, FaqList } from '../components/Shared';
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
 */
export default function HomePage() {
  return (
    <>
      <Seo seo={SEO.home} />

      <section className="hero">
        <div className="wrap hero-inner">
          <p className="answer-capsule">
            <strong>Answer in seconds.</strong> We help local businesses and
            staffing clients get found, get called, and get served.
          </p>
          <div className="hero-copy">
            <h1>Never miss a call. Never miss the right person for the job.</h1>
            <p className="hero-sub">
              Lobsang Solutions LLC helps local businesses answer every call
              and book every job, and helps government and enterprise teams
              find the people they need.
            </p>
            <p className="hero-sub">
              Lobsang Solutions LLC helps local businesses answer every call
              and book every job. Government and enterprise teams get
              architects and engineers across cloud, AI, forward-deployed and
              production roles, at senior, manager and executive levels.
            </p>
            <div className="hero-actions">
              <a className="btn btn-blue" {...AUTOMATION_BOOKING_PROPS}>
                Book a missed-call audit
              </a>
              <Link className="btn btn-white" to="/missed-call-calculator">
                See what missed calls cost you
              </Link>
              <a className="btn btn-blue" {...STAFFING_BOOKING_PROPS}>
                Book a staffing call
              </a>
              <a className="btn btn-white" href="#about" onClick={(e) => { e.preventDefault(); document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' }); }}>
                Learn more
              </a>
            </div>
          </div>
          <div className="hero-doors" aria-label="Choose your path">
            <Link className="door" to="/automation">
              <img src="/assets/door-local.svg" alt="Plumber fixing copper pipes in a home" />
              <div className="door-content">
                <span className="door-badge">Local Businesses</span>
                <h2>Automation</h2>
                <p>
                  Your missed-call assistant answers in your business name,
                  texts back in under a minute, and books the job. Never miss
                  a call.
                </p>
                <span className="door-link">
                  Get your free missed-call audit <ArrowRightIcon />
                </span>
              </div>
            </Link>
            <Link className="door" to="/enterprise">
              <img src="/assets/door-enterprise.svg" alt="Team of engineers collaborating around monitors" />
              <div className="door-content">
                <span className="door-badge">Government &amp; Enterprise</span>
                <h2>Enterprise</h2>
                <p>
                  IT staffing for government and enterprise teams across
                  Texas and nationwide: architects, engineers and developers
                  for every need.
                </p>
                <span className="door-link">
                  Find the right people <ArrowRightIcon />
                </span>
              </div>
            </Link>
            <Link className="door" to="/staffing">
              <img src="/assets/door-enterprise.svg" alt="Team of engineers collaborating around monitors" />
              <div className="door-content">
                <span className="door-badge">IT Staffing Service</span>
                <h2>Staffing</h2>
                <p>
                  The roles you need, sourced and vetted fast: senior
                  architects, engineers, cloud, forward-deployed and AI
                  engineers, and web and front-end developers.
                </p>
                <span className="door-link">
                  See the roles we staff <ArrowRightIcon />
                </span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      <section className="section why">
        <div className="wrap">
          <p className="kicker">Why Lobsang Solutions</p>
          <h2>Built for the teams who keep things running</h2>
          <p className="why-sub">
            Local businesses and large teams both face the same problem: the
            right call, or the right person, slips away while you are busy
            doing the work. We close that gap.
          </p>
          <div className="feature-grid">
            <div className="feature-card">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.13.96.36 1.9.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0122 16.92z" />
              </svg>
              <h3>Every call answered</h3>
              <p>
                Your assistant answers in your business name, texts callers
                back in under a minute, and books jobs on your calendar.
              </p>
            </div>
            <div className="feature-card">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M22 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
              </svg>
              <h3>Right people, vetted by people who did the work</h3>
              <p>
                Our team brings decades of software contracting experience,
                so candidates are checked against the actual role, not a
                keyword list.
              </p>
            </div>
            <div className="feature-card">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="18" height="18" rx="2" />
                <path d="M16 2v4M8 2v4M3 10h18" />
              </svg>
              <h3>Fast, with a straight answer</h3>
              <p>
                Book a call and tell us what you need. We say plainly whether
                we are the right fit, and what happens next.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="faq">
        <div className="wrap">
          <p className="kicker">Questions</p>
          <h2>Frequently asked questions</h2>
          <FaqList
            items={[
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
            ]}
          />
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <CtaBand
            title="Ready to talk?"
            text="Book a short call and tell us what you need. Local shops can start with a free missed-call audit. Staffing teams can start with a conversation about the role."
            buttonLabel="Book a missed-call audit"
          />
        </div>
      </section>

      <p hidden>
        Phone <a href={PHONE_TEL}>+1 (737) 271-0776</a>.
      </p>
    </>
  );
}
