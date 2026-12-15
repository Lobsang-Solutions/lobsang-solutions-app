import { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { bookingPropsForPath, PHONE_DISPLAY, PHONE_TEL } from '../site';
import { LangToggle, useLang, type TranslationKey } from '../i18n';

export function scrollToSection(id: string) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth' });
}

const NAV: { to: string; labelKey: TranslationKey; end?: boolean }[] = [
  { to: '/', labelKey: 'nav.home', end: true },
  { to: '/automation', labelKey: 'nav.automation' },
  { to: '/enterprise', labelKey: 'nav.enterprise' },
  { to: '/careers', labelKey: 'nav.careers' },
  { to: '/staffing', labelKey: 'nav.staffing' },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const bookingProps = bookingPropsForPath(useLocation().pathname);
  const { lang, setLang, t } = useLang();
  const close = () => setOpen(false);

  return (
    <header>
      <div className="wrap header-inner">
        <Link className="brand" to="/" aria-label={t('nav.homeAria')} onClick={close}>
          <img src="/assets/logo-white.svg" alt="Lobsang Solutions" />
        </Link>
        <nav className="main" aria-label={t('nav.main')}>
          {NAV.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end}>
              {t(item.labelKey)}
            </NavLink>
          ))}
          <a href="#about" onClick={(e) => { e.preventDefault(); scrollToSection('about'); }}>
            {t('nav.about')}
          </a>
          <a href="#contact" onClick={(e) => { e.preventDefault(); scrollToSection('contact'); }}>
            {t('nav.contact')}
          </a>
        </nav>
        <div className="header-actions">
          <a className="header-phone" href={PHONE_TEL}>
            {PHONE_DISPLAY}
          </a>
          <a className="btn btn-blue btn-small header-book" {...bookingProps} aria-label={t('nav.bookCall')}>
            <span className="book-label-full">{t('nav.bookCall')}</span>
            <span className="book-label-short" aria-hidden="true">{t('nav.bookCallShort')}</span>
          </a>
          <LangToggle lang={lang} onChange={setLang} />
          <button
            className="menu-btn"
            type="button"
            aria-label={open ? t('nav.closeMenu') : t('nav.openMenu')}
            aria-expanded={open ? 'true' : 'false'}
            aria-controls="mobileNav"
            onClick={() => setOpen((v) => !v)}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>
        </div>
      </div>
      <div className={`mobile-nav${open ? ' open' : ''}`} id="mobileNav">
        <div className="wrap">
          {NAV.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} onClick={close}>
              {t(item.labelKey)}
            </NavLink>
          ))}
          <a href="#about" onClick={(e) => { e.preventDefault(); close(); scrollToSection('about'); }}>
            {t('nav.about')}
          </a>
          <a href="#contact" onClick={(e) => { e.preventDefault(); close(); scrollToSection('contact'); }}>
            {t('nav.contact')}
          </a>
          <a {...bookingProps} onClick={close}>
            {t('nav.bookCall')}
          </a>
          <a href={PHONE_TEL} onClick={close}>
            {t('nav.call', { phone: PHONE_DISPLAY })}
          </a>
        </div>
      </div>
    </header>
  );
}
