import { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { bookingPropsForPath, PHONE_DISPLAY, PHONE_TEL } from '../site';
import { LangToggle, useLang } from '../i18n';

export function scrollToSection(id: string) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth' });
}

const NAV = [
  { to: '/', label: 'Home', end: true },
  { to: '/automation', label: 'Automation' },
  { to: '/enterprise', label: 'Enterprise' },
  { to: '/careers', label: 'Careers' },
  { to: '/staffing', label: 'Staffing' },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const bookingProps = bookingPropsForPath(useLocation().pathname);
  const { lang, setLang } = useLang();
  const close = () => setOpen(false);

  return (
    <header>
      <div className="wrap header-inner">
        <Link className="brand" to="/" aria-label="Lobsang Solutions home" onClick={close}>
          <img src="/assets/logo-white.svg" alt="Lobsang Solutions" />
        </Link>
        <nav className="main" aria-label="Main">
          {NAV.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end}>
              {item.label}
            </NavLink>
          ))}
          <a href="#about" onClick={(e) => { e.preventDefault(); scrollToSection('about'); }}>
            About
          </a>
          <a href="#contact" onClick={(e) => { e.preventDefault(); scrollToSection('contact'); }}>
            Contact
          </a>
        </nav>
        <div className="header-actions">
          <a className="header-phone" href={PHONE_TEL}>
            {PHONE_DISPLAY}
          </a>
          <a className="btn btn-blue btn-small header-book" {...bookingProps}>
            Book a call
          </a>
          <LangToggle lang={lang} onChange={setLang} />
          <button
            className="menu-btn"
            type="button"
            aria-label={open ? 'Close menu' : 'Open menu'}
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
              {item.label}
            </NavLink>
          ))}
          <a href="#about" onClick={(e) => { e.preventDefault(); close(); scrollToSection('about'); }}>
            About
          </a>
          <a href="#contact" onClick={(e) => { e.preventDefault(); close(); scrollToSection('contact'); }}>
            Contact
          </a>
          <a {...bookingProps} onClick={close}>
            Book a call
          </a>
          <a href={PHONE_TEL} onClick={close}>
            Call {PHONE_DISPLAY}
          </a>
        </div>
      </div>
    </header>
  );
}
