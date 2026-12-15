import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Seo from '../components/Seo';
import { JOB_CATEGORIES, JOBS, OPEN_JOBS, type Job } from '../data/jobs';
import { LangToggle, useLang, type Translator } from '../i18n';
import { EMAIL, SITE_URL, STAFFING_BOOKING_PROPS } from '../site';
import '../careers.css';

/**
 * Careers: data-driven job list + apply form, at parity with the live
 * static /careers (jobs-data.js, same Job shape). Headings and form
 * labels are EN/ES; role descriptions stay in English with a Spanish
 * note, same as live. Talent-pool roles are labeled honestly and get
 * no JobPosting schema; only open requirements do. No client or
 * partner names anywhere.
 *
 * Applying is an honest mailto until the Phase 2 Worker /apply
 * endpoint exists: the button opens the candidate's email app
 * addressed to contact@ with the application filled in, and they
 * attach their resume file there. Nothing is submitted until they
 * send that email. Never ask for SSN, DOB, or bank details.
 */

const GENERAL_ROLE_ID = 'general-talent-pool';
const LOCATION_FILTERS = ['Remote', 'Texas', 'Austin'] as const;

/** Work-auth values stay in English: they land in the application email. */
const AUTH_OPTIONS = [
  { value: 'U.S. citizen', labelKey: 'careers.authCitizen' },
  { value: 'Green card holder', labelKey: 'careers.authGreenCard' },
  {
    value: 'Authorized to work, no sponsorship needed',
    labelKey: 'careers.authNoSponsorship',
  },
  { value: 'Needs sponsorship', labelKey: 'careers.authSponsorship' },
  {
    value: 'Corp-to-corp through my company',
    labelKey: 'careers.authC2c',
  },
] as const;

function statusLabel(job: Job, t: Translator): string {
  return t(job.status === 'open' ? 'careers.statusOpen' : 'careers.statusTalentPool');
}

/** JobPosting structured data for one OPEN role. No salary: not stated to us. */
function jobPostingJsonLd(job: Job) {
  const remote = job.location.toLowerCase().includes('remote');
  return {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: job.title,
    description: [
      job.summary,
      ...job.details.map((d) => `- ${d}`),
      `Skills: ${job.skills.join(', ')}`,
      `Engagement: ${job.engagement}. Start: ${job.start}.`,
      'We always ask before submitting you to a client or partner.',
    ].join('\n'),
    ...(job.datePosted ? { datePosted: job.datePosted } : {}),
    employmentType: 'CONTRACTOR',
    occupationalCategory: job.category,
    hiringOrganization: {
      '@type': 'Organization',
      name: 'Lobsang Solutions LLC',
      sameAs: SITE_URL,
    },
    identifier: {
      '@type': 'PropertyValue',
      name: 'Lobsang Solutions LLC',
      value: job.id,
    },
    url: `${SITE_URL}/careers?role=${job.id}`,
    directApply: false,
    ...(remote
      ? {
          jobLocationType: 'TELECOMMUTE',
          applicantLocationRequirements: {
            '@type': 'Country',
            name: 'United States',
          },
        }
      : {
          jobLocation: {
            '@type': 'Place',
            address: { '@type': 'PostalAddress', addressLocality: job.location },
          },
        }),
  };
}

/** Render a translated string with the email address as a mailto link. */
function withEmailLink(text: string): ReactNode {
  const parts = text.split(EMAIL);
  if (parts.length === 1) return text;
  return parts.flatMap((part, i) =>
    i === 0
      ? [part]
      : [<a key={i} href={`mailto:${EMAIL}`}>{EMAIL}</a>, part],
  );
}

interface ApplyForm {
  roleId: string;
  name: string;
  email: string;
  phone: string;
  location: string;
  auth: string;
  years: string;
  skills: string;
  resumeLink: string;
  linkedin: string;
  availability: string;
  rate: string;
  notes: string;
  consent: boolean;
}

type FormErrors = Partial<Record<keyof ApplyForm, string>>;

function JobCard({
  job,
  t,
  expanded,
  onToggleDetails,
  onApply,
}: {
  job: Job;
  t: Translator;
  expanded: boolean;
  onToggleDetails: (job: Job) => void;
  onApply: (job: Job) => void;
}) {
  const detailsId = `careers-details-${job.id}`;
  return (
    <article
      className={`careers-job${expanded ? ' selected' : ''}`}
      id={`job-${job.id}`}
      lang="en"
    >
      <span className={`careers-pill ${job.status}`}>{statusLabel(job, t)}</span>
      <h3>{job.title}</h3>
      <p className="careers-meta">
        {job.category} · {job.type} · {job.engagement}
        <br />
        {job.location} · {t('careers.start', { start: job.start })}
      </p>
      <p>{job.summary}</p>
      <ul className="careers-skills" aria-label="Skills">
        {job.skills.map((skill) => (
          <li key={skill}>{skill}</li>
        ))}
      </ul>
      {expanded && (
        <div className="careers-details" id={detailsId}>
          <ul>
            {job.details.map((detail) => (
              <li key={detail}>{detail}</li>
            ))}
          </ul>
        </div>
      )}
      <div className="careers-actions">
        <button
          type="button"
          className="btn btn-blue"
          onClick={() => onApply(job)}
        >
          {job.status === 'open' ? t('careers.applyForRole') : t('careers.joinPool')}
        </button>
        <button
          type="button"
          className="btn careers-btn-ghost"
          aria-expanded={expanded}
          aria-controls={detailsId}
          onClick={() => onToggleDetails(job)}
        >
          {expanded ? t('careers.hideDetails') : t('careers.viewDetails')}
        </button>
      </div>
    </article>
  );
}

export default function CareersPage() {
  const { lang, setLang, t } = useLang();
  const [searchParams] = useSearchParams();
  const wantedRole = searchParams.get('role');
  const preselected = JOBS.find((j) => j.id === wantedRole);

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(
    preselected?.id ?? null,
  );
  const [form, setForm] = useState<ApplyForm>({
    roleId: preselected?.id ?? JOBS[0].id,
    name: '',
    email: '',
    phone: '',
    location: '',
    auth: '',
    years: '',
    skills: '',
    resumeLink: '',
    linkedin: '',
    availability: '',
    rate: '',
    notes: '',
    consent: false,
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [copyMessage, setCopyMessage] = useState('');
  const [mailtoOpened, setMailtoOpened] = useState(false);
  const nameInputRef = useRef<HTMLInputElement>(null);

  const seo = useMemo(
    () => ({
      title: t('careers.seoTitle'),
      description: t('careers.seoDescription'),
      canonical: `${SITE_URL}/careers`,
    }),
    [t],
  );

  /* JobPosting JSON-LD, open requirements only; removed on unmount. */
  useEffect(() => {
    if (OPEN_JOBS.length === 0) return;
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.id = 'lobsang-jobposting-jsonld';
    script.textContent = JSON.stringify(OPEN_JOBS.map(jobPostingJsonLd));
    document.head.appendChild(script);
    return () => script.remove();
  }, []);

  const list = useMemo(() => {
    const term = query.trim().toLowerCase();
    return [...JOBS]
      .sort((a, b) =>
        a.status === b.status ? 0 : a.status === 'open' ? -1 : 1,
      )
      .filter((job) => {
        if (category && job.category !== category) return false;
        if (status && job.status !== status) return false;
        if (
          locationFilter &&
          !job.location.toLowerCase().includes(locationFilter.toLowerCase())
        )
          return false;
        if (term) {
          const haystack =
            `${job.title} ${job.category} ${job.summary} ${job.skills.join(' ')}`.toLowerCase();
          if (!haystack.includes(term)) return false;
        }
        return true;
      });
  }, [query, category, status, locationFilter]);

  const selectedJob = JOBS.find((j) => j.id === form.roleId);
  const roleLine = selectedJob
    ? `${selectedJob.title} (${selectedJob.statusLabel})`
    : 'General talent pool';

  const setField = <K extends keyof ApplyForm>(field: K, value: ApplyForm[K]) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
    setMailtoOpened(false);
  };

  const applyFor = (job: Job) => {
    setField('roleId', job.id);
    setExpandedId(job.id);
    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    document
      .getElementById('careers-apply')
      ?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
    window.setTimeout(
      () => nameInputRef.current?.focus({ preventScroll: true }),
      reduceMotion ? 0 : 450,
    );
  };

  const clearFilters = () => {
    setQuery('');
    setCategory('');
    setStatus('');
    setLocationFilter('');
  };

  const applicationText = () =>
    [
      `Role: ${roleLine}`,
      `Name: ${form.name.trim()}`,
      `Email: ${form.email.trim()}`,
      `Phone: ${form.phone.trim()}`,
      `Location: ${form.location.trim()}`,
      `Work authorization: ${form.auth}`,
      `Years of experience: ${form.years.trim()}`,
      `Key skills/certifications: ${form.skills.trim()}`,
      `Resume link: ${form.resumeLink.trim()}`,
      `LinkedIn: ${form.linkedin.trim()}`,
      `Availability: ${form.availability.trim()}`,
      `Rate expectation: ${form.rate.trim()}`,
      `Notes: ${form.notes.trim()}`,
      ...(lang === 'es' ? ['Preferred language: Spanish'] : []),
      'Consent: I agree Lobsang Solutions LLC may contact me about roles and, after asking me first, submit my resume to clients or staffing partners for matching roles.',
      '',
      'Please attach your resume file to this email before sending.',
    ].join('\n');

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (!form.name.trim()) next.name = t('careers.errorName');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email.trim()))
      next.email = t('careers.errorEmail');
    if (!form.auth) next.auth = t('careers.errorAuth');
    if (form.years.trim()) {
      const years = Number(form.years);
      if (!Number.isFinite(years) || years < 0 || years > 60)
        next.years = t('careers.errorYears');
    }
    for (const field of ['resumeLink', 'linkedin'] as const) {
      const value = form[field].trim();
      if (value) {
        try {
          const url = new URL(value);
          if (url.protocol !== 'https:' && url.protocol !== 'http:')
            next[field] = t('careers.errorUrl');
        } catch {
          next[field] = t('careers.errorUrl');
        }
      }
    }
    if (!form.consent) next.consent = t('careers.errorConsent');
    return next;
  };

  const checkValid = (): boolean => {
    const next = validate();
    setErrors(next);
    const firstField = (
      ['name', 'email', 'auth', 'years', 'resumeLink', 'linkedin', 'consent'] as const
    ).find((field) => next[field]);
    if (firstField) {
      document.getElementById(`careers-${firstField}`)?.focus();
      return false;
    }
    return true;
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!checkValid()) return;
    const subject = `Application: ${roleLine} — ${form.name.trim()}`;
    setMailtoOpened(true);
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(applicationText())}`;
  };

  const onCopy = async () => {
    if (!checkValid()) return;
    try {
      await navigator.clipboard.writeText(applicationText());
      setCopyMessage(t('careers.copied', { email: EMAIL }));
    } catch {
      setCopyMessage(t('careers.copyFailed'));
    }
  };

  const fieldError = (field: keyof ApplyForm) =>
    errors[field] ? (
      <p className="careers-field-error" id={`careers-${field}-error`}>
        {errors[field]}
      </p>
    ) : null;
  const errorProps = (field: keyof ApplyForm) =>
    errors[field]
      ? {
          'aria-invalid': true as const,
          'aria-describedby': `careers-${field}-error`,
        }
      : {};

  const errorList = Object.values(errors).filter(Boolean);
  const privacyLabel = t('footer.privacy');
  const privacyNote = t('careers.privacyNote', { privacy: privacyLabel });
  const [privacyBefore, privacyAfter] = privacyNote.split(privacyLabel);

  return (
    <div className="careers-page">
      <Seo seo={seo} />

      <section className="hero careers-hero">
        <div className="wrap">
          <div className="careers-hero-top">
            <span className="careers-tag">{t('careers.tag')}</span>
            <LangToggle lang={lang} onChange={setLang} />
          </div>
          <h1>{t('careers.title')}</h1>
          <p>{t('careers.intro')}</p>
          {lang === 'en' && (
            <p lang="es">
              {withEmailLink(t('careers.spanishHelp', { email: EMAIL }))}
            </p>
          )}
          <div className="careers-hero-actions">
            <a className="btn btn-blue" {...STAFFING_BOOKING_PROPS}>
              {t('careers.bookStaffingCall')}
            </a>
          </div>
        </div>
      </section>

      <div className="wrap careers-main">
        {lang === 'es' && <p className="careers-body-note">{t('careers.bodyNote')}</p>}

        <section aria-labelledby="careers-roles-heading">
          <h2 id="careers-roles-heading">{t('careers.rolesHeading')}</h2>
          <div className="careers-filters" role="search">
            <div className="careers-field">
              <label htmlFor="careers-q">{t('careers.searchLabel')}</label>
              <input
                id="careers-q"
                type="search"
                value={query}
                placeholder={t('careers.searchPlaceholder')}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <div className="careers-field">
              <label htmlFor="careers-category">{t('careers.categoryLabel')}</label>
              <select
                id="careers-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="">{t('careers.categoryAll')}</option>
                {JOB_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div className="careers-field">
              <label htmlFor="careers-status">{t('careers.statusLabel')}</label>
              <select
                id="careers-status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="">{t('careers.statusAll')}</option>
                <option value="open">{t('careers.statusOpenFilter')}</option>
                <option value="talent-pool">
                  {t('careers.statusTalentPoolFilter')}
                </option>
              </select>
            </div>
            <div className="careers-field">
              <label htmlFor="careers-location-filter">
                {t('careers.locationLabel')}
              </label>
              <select
                id="careers-location-filter"
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
              >
                <option value="">{t('careers.locationAll')}</option>
                {LOCATION_FILTERS.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc === 'Remote' && lang === 'es' ? 'Remoto' : loc}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <p className="careers-count" aria-live="polite">
            {list.length === 1
              ? t('careers.rolesShownOne')
              : t('careers.rolesShown', { count: list.length })}
          </p>

          {list.length === 0 ? (
            <div className="careers-empty">
              <p>{t('careers.empty')}</p>
              <button
                type="button"
                className="btn careers-btn-ghost"
                onClick={clearFilters}
              >
                {t('careers.clearFilters')}
              </button>
            </div>
          ) : (
            list.map((job) => (
              <JobCard
                key={job.id}
                job={job}
                t={t}
                expanded={expandedId === job.id}
                onToggleDetails={(j) =>
                  setExpandedId((prev) => (prev === j.id ? null : j.id))
                }
                onApply={applyFor}
              />
            ))
          )}
        </section>

        <section
          className="careers-apply"
          id="careers-apply"
          aria-labelledby="careers-apply-heading"
        >
          <h2 id="careers-apply-heading">{t('careers.applyHeading')}</h2>
          <p>{t('careers.applyIntro')}</p>

          <form onSubmit={onSubmit} noValidate>
            {errorList.length > 0 && (
              <div className="careers-error" role="alert">
                {errorList.map((message) => (
                  <div key={message}>{message}</div>
                ))}
              </div>
            )}
            <div className="careers-grid">
              <div className="careers-field careers-full">
                <label htmlFor="careers-roleId">{t('careers.fieldRole')} *</label>
                <select
                  id="careers-roleId"
                  required
                  value={form.roleId}
                  onChange={(e) => setField('roleId', e.target.value)}
                >
                  {JOBS.map((job) => (
                    <option key={job.id} value={job.id}>
                      {job.title} — {statusLabel(job, t)}
                    </option>
                  ))}
                  <option value={GENERAL_ROLE_ID}>{t('careers.generalPool')}</option>
                </select>
              </div>

              <div className="careers-field">
                <label htmlFor="careers-name">{t('careers.fieldName')} *</label>
                <input
                  id="careers-name"
                  ref={nameInputRef}
                  autoComplete="name"
                  required
                  value={form.name}
                  onChange={(e) => setField('name', e.target.value)}
                  {...errorProps('name')}
                />
                {fieldError('name')}
              </div>
              <div className="careers-field">
                <label htmlFor="careers-email">{t('careers.fieldEmail')} *</label>
                <input
                  id="careers-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={form.email}
                  onChange={(e) => setField('email', e.target.value)}
                  {...errorProps('email')}
                />
                {fieldError('email')}
              </div>

              <div className="careers-field">
                <label htmlFor="careers-phone">{t('careers.fieldPhone')}</label>
                <input
                  id="careers-phone"
                  type="tel"
                  autoComplete="tel"
                  value={form.phone}
                  onChange={(e) => setField('phone', e.target.value)}
                />
              </div>
              <div className="careers-field">
                <label htmlFor="careers-location">{t('careers.fieldLocation')}</label>
                <input
                  id="careers-location"
                  autoComplete="address-level2"
                  placeholder={t('careers.fieldLocationPlaceholder')}
                  value={form.location}
                  onChange={(e) => setField('location', e.target.value)}
                />
              </div>

              <div className="careers-field">
                <label htmlFor="careers-auth">{t('careers.fieldAuth')} *</label>
                <select
                  id="careers-auth"
                  required
                  value={form.auth}
                  onChange={(e) => setField('auth', e.target.value)}
                  {...errorProps('auth')}
                >
                  <option value="">{t('careers.authSelect')}</option>
                  {AUTH_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {t(option.labelKey)}
                    </option>
                  ))}
                </select>
                {fieldError('auth')}
              </div>
              <div className="careers-field">
                <label htmlFor="careers-years">{t('careers.fieldYears')}</label>
                <input
                  id="careers-years"
                  type="number"
                  min={0}
                  max={60}
                  inputMode="numeric"
                  value={form.years}
                  onChange={(e) => setField('years', e.target.value)}
                  {...errorProps('years')}
                />
                {fieldError('years')}
              </div>

              <div className="careers-field careers-full">
                <label htmlFor="careers-skills">{t('careers.fieldSkills')}</label>
                <input
                  id="careers-skills"
                  placeholder={t('careers.fieldSkillsPlaceholder')}
                  value={form.skills}
                  onChange={(e) => setField('skills', e.target.value)}
                />
              </div>

              <div className="careers-field">
                <label htmlFor="careers-resumeLink">
                  {t('careers.fieldResumeLink')}
                </label>
                <input
                  id="careers-resumeLink"
                  type="url"
                  placeholder="https://"
                  value={form.resumeLink}
                  onChange={(e) => setField('resumeLink', e.target.value)}
                  {...errorProps('resumeLink')}
                />
                {fieldError('resumeLink')}
              </div>
              <div className="careers-field">
                <label htmlFor="careers-linkedin">{t('careers.fieldLinkedin')}</label>
                <input
                  id="careers-linkedin"
                  type="url"
                  placeholder="https://www.linkedin.com/in/..."
                  value={form.linkedin}
                  onChange={(e) => setField('linkedin', e.target.value)}
                  {...errorProps('linkedin')}
                />
                {fieldError('linkedin')}
              </div>

              <div className="careers-field">
                <label htmlFor="careers-availability">
                  {t('careers.fieldAvailability')}
                </label>
                <input
                  id="careers-availability"
                  placeholder={t('careers.fieldAvailabilityPlaceholder')}
                  value={form.availability}
                  onChange={(e) => setField('availability', e.target.value)}
                />
              </div>
              <div className="careers-field">
                <label htmlFor="careers-rate">{t('careers.fieldRate')}</label>
                <input
                  id="careers-rate"
                  placeholder={t('careers.fieldRatePlaceholder')}
                  value={form.rate}
                  onChange={(e) => setField('rate', e.target.value)}
                />
              </div>

              <div className="careers-field careers-full">
                <label htmlFor="careers-notes">{t('careers.fieldNotes')}</label>
                <textarea
                  id="careers-notes"
                  placeholder={t('careers.fieldNotesPlaceholder')}
                  value={form.notes}
                  onChange={(e) => setField('notes', e.target.value)}
                />
              </div>

              <div className="careers-full">
                <label className="careers-consent" htmlFor="careers-consent">
                  <input
                    id="careers-consent"
                    type="checkbox"
                    required
                    checked={form.consent}
                    onChange={(e) => setField('consent', e.target.checked)}
                    {...errorProps('consent')}
                  />
                  <span>{t('careers.consent')} *</span>
                </label>
                {fieldError('consent')}
              </div>
            </div>

            <div className="careers-notice">
              <strong>{t('careers.howApplyingWorks')}</strong>{' '}
              {withEmailLink(t('careers.mailtoNotice', { email: EMAIL }))}{' '}
              <strong>{t('careers.attachResume')}</strong>{' '}
              {withEmailLink(t('careers.nothingSubmitted', { email: EMAIL }))}
            </div>

            <div className="careers-actions">
              <button type="submit" className="btn btn-blue">
                {t('careers.submit')}
              </button>
              <button
                type="button"
                className="btn careers-btn-ghost"
                onClick={onCopy}
              >
                {t('careers.copy')}
              </button>
            </div>
            <p className="careers-hint" aria-live="polite">
              {copyMessage}
            </p>
            {mailtoOpened && (
              <p className="careers-opened" role="status">
                {t('careers.mailtoOpened')}
              </p>
            )}
          </form>
        </section>

        <section className="careers-how" aria-labelledby="careers-how-heading">
          <h2 id="careers-how-heading">{t('careers.howHeading')}</h2>
          <p>{t('careers.howBody')}</p>
          <p>
            {privacyBefore}
            <Link to="/privacy-policy">{privacyLabel}</Link>
            {privacyAfter ?? ''}
          </p>
          <a className="btn btn-blue" {...STAFFING_BOOKING_PROPS}>
            {t('careers.bookStaffingCall')}
          </a>
        </section>
      </div>
    </div>
  );
}
