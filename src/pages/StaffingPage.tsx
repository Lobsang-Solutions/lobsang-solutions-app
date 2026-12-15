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
 * Staffing page: the IT staffing service. NEW page, built from the brief
 * (there is no staffing door on the live site — the old site folds this
 * into the Enterprise view). Everything here comes from the brief or
 * from copy already on the live site:
 *  - roles: senior architects, engineers, cloud, forward-deployed, AI
 *    engineers, product engineers, web/front-end developers
 *  - Texas and nationwide; 1099 or W2
 *  - fast sourcing and vetting after client commitment
 *  - NEVER claims a bench of candidates
 * Enterprise keeps the buyer pitch; this page is the service detail.
 */
export default function StaffingPage() {
  const { lang, t } = useLang();
  return (
    <>
      <Seo seo={SEO.staffing} />
      <BackBar crumbLabel="Staffing" />
      {lang === 'es' && (
        <div className="wrap">
          <p className="es-body-note" lang="es">
            Nota: esta página está en inglés por ahora. Llámenos o
            escríbanos y con gusto le ayudamos en español.
          </p>
        </div>
      )}

      <section className="hero" id="staffing">
        <div className="wrap hero-inner">
          <div className="hero-copy">
            <p className="kicker">IT Staffing Service</p>
            <h1>The roles you need, sourced and vetted fast.</h1>
            <p className="hero-sub">
              IT staffing for government and enterprise teams across Texas
              and nationwide.
            </p>
            <p className="hero-sub">
              Senior architects, engineers, cloud, forward-deployed and AI
              engineers, product engineers, and web and front-end developers.
              On 1099 or W2.
            </p>
            <p className="hero-sub">
              Tell us the role. We source and vet candidates for it, fast,
              once you describe it. No bench, no promises we cannot keep.
            </p>
            <div className="hero-actions">
              <a className="btn btn-blue" {...STAFFING_BOOKING_PROPS}>
                Book a call
              </a>
              <a className="btn btn-white" href="#staffing-roles" onClick={(e) => { e.preventDefault(); document.getElementById('staffing-roles')?.scrollIntoView({ behavior: 'smooth' }); }}>
                See the roles
              </a>
            </div>
            <div className="hero-proof">
              <div className="proof-item">
                <strong>Texas &amp; nationwide</strong>
                <span>Staffing across the whole state and the country</span>
              </div>
              <div className="proof-item">
                <strong>1099 or W2</strong>
                <span>The engagement shape you need</span>
              </div>
              <div className="proof-item">
                <strong>Fast sourcing</strong>
                <span>Sourced and vetted after you describe the role</span>
              </div>
            </div>
          </div>
          <div className="hero-media">
            <img src="/assets/door-enterprise.svg" alt={t('home.staffingAlt')} />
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

      <section className="section" id="staffing-roles">
        <div className="wrap">
          <div className="section-head">
            <p className="kicker">Roles we staff</p>
            <h2>Architects and engineers, at every level</h2>
            <p>
              Senior, manager and executive levels, across the roles your
              teams actually need.
            </p>
          </div>
          <div className="feature-grid">
            <div className="feature-card">
              <h3>Senior architects</h3>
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
              <h3>Cloud engineers</h3>
              <p>
                Cloud engineers who build and run the systems your teams
                depend on.
              </p>
            </div>
            <div className="feature-card">
              <h3>Forward-deployed engineers</h3>
              <p>
                Forward-deployed engineers who work inside your team, on your
                hardest problems, on site with the people who use the system.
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
              <h3>Product engineers</h3>
              <p>
                Product engineers who own the work end to end, from the
                problem to the shipped fix.
              </p>
            </div>
            <div className="feature-card">
              <h3>Web developers</h3>
              <p>
                Web developers who build the applications and services your
                teams run on.
              </p>
            </div>
            <div className="feature-card">
              <h3>Front-end developers</h3>
              <p>
                Front-end developers who ship the interfaces your users
                touch.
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
            <p className="kicker">How it works</p>
            <h2>Fast sourcing, after you describe the role</h2>
            <p>
              We do not keep a bench of candidates waiting. When you tell us
              the role, we source and vet people for it, fast.
            </p>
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
              <h3>We source and vet</h3>
              <p>
                We source candidates for the role and vet them against the
                actual work: the skills it needs, the level it needs, and
                what the team is doing.
              </p>
            </div>
            <div className="step">
              <div className="step-num">3</div>
              <h3>They join your team</h3>
              <p>
                The person joins your team and works under your direction, on
                1099 or W2, for the length of the engagement you need.
              </p>
            </div>
          </div>
          <p className="section-note">
            We source after you commit to the role, so the people we put
            forward are the right match for the work in front of you, not
            whoever happened to be available.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <p className="kicker">Engagement</p>
            <h2>Staff augmentation, your way</h2>
            <p>
              The people we supply join your team and work under your
              direction, for the length of the engagement you need.
            </p>
          </div>
          <div className="feature-grid">
            <div className="feature-card">
              <h3>1099 or W2</h3>
              <p>
                Contract or W2, whichever fits how your team engages people.
                The shape of the engagement is agreed on the first call,
                before any work starts.
              </p>
            </div>
            <div className="feature-card">
              <h3>Texas and nationwide</h3>
              <p>
                We staff government and enterprise teams across the entire
                state of Texas and nationwide in the United States.
              </p>
            </div>
            <div className="feature-card">
              <h3>Vetted by people who did the work</h3>
              <p>
                Our team brings decades of software contracting experience,
                so candidates are checked against the actual role, not a
                keyword list.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="staffing-start">
        <div className="wrap">
          <div className="section-head">
            <p className="kicker">Get started</p>
            <h2>Start with a short conversation</h2>
            <p>
              Book a call and tell us the role you need filled. The first
              step is a short conversation about the role, the team, and the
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
                <li><TickIcon /><span>1099 or W2, for the length you need</span></li>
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

      <section className="section" id="staffing-faq">
        <div className="wrap">
          <p className="kicker">Questions</p>
          <h2>Questions teams ask about staffing</h2>
          <FaqList
            items={[
              {
                q: 'What IT roles do you staff?',
                a: 'Senior architects, engineers, cloud, forward-deployed and AI engineers, product engineers, and web and front-end developers, at senior, manager and executive levels.',
              },
              {
                q: 'Do you keep a bench of candidates?',
                a: 'No. We source and vet candidates for the role once you describe it. That way the people we put forward are the right match for the work in front of you, not whoever happened to be available.',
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
                q: 'Do you staff on 1099 or W2?',
                a: 'Both. The shape of the engagement is agreed on the first call, before any work starts.',
              },
              {
                q: 'Where do you provide IT staffing?',
                a: 'Across the entire state of Texas and nationwide in the United States. We are based in Austin, Texas, and out-of-state clients are welcome.',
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
