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
import { useLang } from '../i18n';

/**
 * Enterprise page: the government and enterprise buyer pitch. Port of the
 * live site's #/enterprise view. Same copy and structure. This page is
 * the buyer-facing door: why to hire us, who we have worked with, and
 * how to start. The service detail (roles, engagement, vetting) lives
 * on /staffing.
 */
export default function EnterprisePage() {
  const { lang, t } = useLang();
  return (
    <>
      <Seo seo={SEO.enterprise} />
      <BackBar crumbLabel="Enterprise" />
      {lang === 'es' && (
        <div className="wrap">
          <p className="es-body-note" lang="es">
            Nota: esta página está en inglés por ahora. Llámenos o
            escríbanos y con gusto le ayudamos en español.
          </p>
        </div>
      )}

      <section className="hero" id="enterprise">
        <div className="wrap hero-inner">
          <div className="hero-copy">
            <p className="kicker">For Government &amp; Enterprise</p>
            <h1>The right people for the job, on your team, fast.</h1>
            <p className="hero-sub">
              IT staffing for government and enterprise teams across Texas and
              nationwide.
            </p>
            <p className="hero-sub">
              Architects and engineers across cloud, AI, forward-deployed and
              production roles, at senior, manager and executive levels, along
              with web developers and front-end developers.
            </p>
            <div className="hero-actions">
              <a className="btn btn-blue" {...STAFFING_BOOKING_PROPS}>
                Book a call
              </a>
              <Link className="btn btn-white" to="/staffing">
                See the roles we staff
              </Link>
            </div>
            <div className="hero-proof">
              <div className="proof-item">
                <strong>Texas &amp; nationwide</strong>
                <span>Staffing across the whole state and the country</span>
              </div>
              <div className="proof-item">
                <strong>Decades of experience</strong>
                <span>Software contracting, at every level</span>
              </div>
              <div className="proof-item">
                <strong>Vetted by people who did the work</strong>
                <span>Checked against the actual role</span>
              </div>
            </div>
          </div>
          <div className="hero-media">
            <img src="/assets/door-enterprise.svg" alt={t('home.enterpriseAlt')} />
            <div className="hero-card">
              <div className="hero-card-title">A role to fill?</div>
              <div className="hero-card-body">
                <span className="hc-dot" aria-hidden="true" />
                <div>
                  <strong>Tell us the role and the timeline</strong>
                  <span>We give you a straight answer on the first call</span>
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
            <h2>Hiring takes months. The work cannot wait.</h2>
            <p>
              A role sits open. The team is stretched. The project moves
              slower every week it stays empty.
            </p>
          </div>
          <div className="feature-grid">
            <div className="feature-card">
              <div className="feature-num">01</div>
              <h3>The role stays open</h3>
              <p>
                Requisitions, approvals, and interviews stretch for weeks.
                The work piles up.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-num">02</div>
              <h3>The team stretches thin</h3>
              <p>
                The people you have cover the gap. They burn out, and the
                quality slips.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-num">03</div>
              <h3>The wrong hire costs more</h3>
              <p>
                A hire who does not fit the role costs months to undo. The
                team pays for it twice.
              </p>
            </div>
          </div>
          <p className="section-note">
            You do not need more resumes. You need the right person, checked
            against the actual work.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <p className="kicker">How it works</p>
            <h2>From a short call to a person on your team</h2>
            <p>Three steps. No long process. No surprises.</p>
          </div>
          <div className="steps">
            <div className="step">
              <div className="step-num">1</div>
              <h3>Tell us the role</h3>
              <p>
                On a short call, tell us the role, the team it joins, and the
                timeline. We say plainly whether we are the right fit.
              </p>
            </div>
            <div className="step">
              <div className="step-num">2</div>
              <h3>We put forward people who match</h3>
              <p>
                We source and vet candidates against the actual role: the
                skills it needs, the level it needs, and the work the team is
                doing.
              </p>
            </div>
            <div className="step">
              <div className="step-num">3</div>
              <h3>They join your team</h3>
              <p>
                The person joins your team and works under your direction, for
                the length of the engagement you need.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <p className="kicker">Who we staff</p>
            <h2>Architects and engineers, at every level</h2>
            <p>
              Senior, manager and executive levels, across the roles your
              teams actually need.
            </p>
          </div>
          <div className="feature-grid">
            <div className="feature-card">
              <h3>Architects</h3>
              <p>
                Senior architects who design the systems your teams build on.
              </p>
            </div>
            <div className="feature-card">
              <h3>Engineers</h3>
              <p>
                Engineers across cloud, AI, forward-deployed and production
                roles.
              </p>
            </div>
            <div className="feature-card">
              <h3>Web &amp; front-end developers</h3>
              <p>
                Web developers and front-end developers who ship the
                interfaces your users touch.
              </p>
            </div>
            <div className="feature-card">
              <h3>Product engineers</h3>
              <p>
                Product engineers who own the work end to end, from the
                problem to the shipped fix.
              </p>
            </div>
            <div className="feature-card">
              <h3>AI engineers</h3>
              <p>
                AI engineers who build and ship systems that use machine
                learning in production.
              </p>
            </div>
            <div className="feature-card">
              <h3>Forward-deployed engineers</h3>
              <p>
                Forward-deployed engineers who work inside your team, on your
                hardest problems, on site with the people who use the system.
              </p>
            </div>
          </div>
          <p className="section-note">
            If the role you need is not listed, ask us. If it is software,
            we can likely help.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <p className="kicker">Why Lobsang Solutions</p>
            <h2>Decades of contracting experience, inside the teams you know</h2>
            <p>
              Our team has delivered work inside teams at some of the largest
              organizations in the country. That experience is what our vetting
              is built on.
            </p>
          </div>
          <div className="logo-row" aria-label="Organizations our team has worked with">
            <span>Walmart Labs</span>
            <span>Florida Blue</span>
            <span>Neiman Marcus</span>
            <span>Texas Comptroller of Public Accounts</span>
            <span>Kaiser Permanente</span>
          </div>
          <div className="feature-grid" style={{ marginTop: 28 }}>
            <div className="feature-card">
              <h3>Vetted by people who did the work</h3>
              <p>
                Candidates are checked by people with decades of software
                contracting experience, against the actual role.
              </p>
            </div>
            <div className="feature-card">
              <h3>A straight answer on the first call</h3>
              <p>
                We tell you plainly whether we are the right fit, and what
                the timeline looks like, before any work starts.
              </p>
            </div>
            <div className="feature-card">
              <h3>Texas and nationwide</h3>
              <p>
                We staff government and enterprise teams across the entire
                state of Texas and nationwide in the United States.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="enterprise-start">
        <div className="wrap">
          <div className="section-head">
            <p className="kicker">Get started</p>
            <h2>Start with a short conversation</h2>
            <p>
              Book a call and tell us the role you need filled. The first step
              is a short conversation about the role, the team, and the
              timeline.
            </p>
          </div>
          <div className="audit-grid">
            <div>
              <h3>What happens on the first call</h3>
              <ul className="check-list">
                <li><CheckIcon /><span>You describe the role and the team it joins</span></li>
                <li><CheckIcon /><span>We say plainly whether we are the right fit</span></li>
                <li><CheckIcon /><span>We discuss the rate for the role</span></li>
                <li><CheckIcon /><span>We give you a straight timeline</span></li>
              </ul>
              <a className="btn btn-blue" {...STAFFING_BOOKING_PROPS}>
                Book a call <ArrowRightIcon />
              </a>
            </div>
            <div className="audit-card">
              <p className="audit-card-label">What it costs</p>
              <p className="audit-card-price" style={{ fontSize: 26, lineHeight: 1.25 }}>
                Discussed on the first call
              </p>
              <p className="audit-card-note">before any placement work starts</p>
              <ul className="tick-list">
                <li><TickIcon /><span>Pricing depends on the role and the level needed</span></li>
                <li><TickIcon /><span>Staff augmentation: people join your team</span></li>
                <li><TickIcon /><span>They work under your direction</span></li>
                <li><TickIcon /><span>For the length of the engagement you need</span></li>
                <li><TickIcon /><span>Texas and nationwide</span></li>
              </ul>
              <p className="audit-card-foot">
                The rate for a role is discussed on the first call, before any
                placement work starts.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="enterprise-faq">
        <div className="wrap">
          <p className="kicker">Questions</p>
          <h2>Questions government and enterprise teams ask</h2>
          <FaqList
            items={[
              {
                q: 'What IT roles do you staff?',
                a: 'Architects and engineers across cloud, AI, forward-deployed and production roles, at senior, manager and executive levels, along with web developers and front-end developers.',
              },
              {
                q: 'Where do you provide IT staffing?',
                a: 'Across the entire state of Texas and nationwide in the United States. We are based in Austin, Texas, and out-of-state clients are welcome.',
              },
              {
                q: 'How does the staffing process work?',
                a: 'You tell us the role, the team it joins, and the timeline on a short call. We say plainly whether we are the right fit. If we are, we put forward people who match the role.',
              },
              {
                q: 'How are candidates vetted?',
                a: 'People who have done the work do the vetting. Our team has decades of software contracting experience, so candidates are checked against the actual role: the skills it needs, the level it needs, and the work the team is doing.',
              },
              {
                q: 'How fast can you present candidates?',
                a: 'It depends on the role and how specialized it is. Common roles move faster than rare ones. We give you a straight timeline on the first call, based on the role in front of us.',
              },
              {
                q: 'What types of staffing do you offer?',
                a: 'Staff augmentation. The people we supply join your team and work under your direction, for the length of the engagement you need. The shape of the engagement is agreed on the first call, before any work starts.',
              },
              {
                q: 'How does pricing work for IT staffing?',
                a: 'Pricing depends on the role, the level of experience needed, and how long you need the person. We discuss the rate for a role on the first call, before any placement work starts.',
              },
              {
                q: 'How do we get started?',
                a: 'Book a call, call +1 (737) 271-0776, or email contact@lobsangsolutions.com. The first step is a short conversation about the role you need filled.',
              },
            ]}
          />
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <CtaBand
            title="Tell us the role. We will give you a straight answer."
            text="Book a call and describe the role, the team, and the timeline. We say plainly whether we are the right fit."
            buttonLabel="Book a call"
            bookingProps={STAFFING_BOOKING_PROPS}
          />
        </div>
      </section>

      <p hidden>
        Phone <a href={PHONE_TEL}>+1 (737) 271-0776</a>.
      </p>
    </>
  );
}
