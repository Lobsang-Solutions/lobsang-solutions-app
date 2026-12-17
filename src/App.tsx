import { useEffect, useRef } from 'react';
import { BrowserRouter, useLocation, useNavigate } from 'react-router-dom';
import SiteRoutes from './Routes';
import { LangProvider } from './i18n';

/**
 * Scroll to the top on every route change (the old site did this in its
 * view router). Anchor links (#about, #contact, #local-how, etc.) still
 * scroll to their target instead.
 *
 * Accessibility: on a pathname change (not first load, not a hash-only
 * jump) move focus to the page's main landmark so keyboard and screen
 * reader users start at the new page instead of wherever focus was on
 * the old one. Layout routes expose #main-content; standalone pages
 * fall back to their <main> or first <h1>.
 */
const LEGACY_HASH: Record<string, string> = {
  '#/home': '/',
  '#/local': '/automation',
  '#/enterprise': '/enterprise',
  '#/staffing': '/staffing',
  '#/careers': '/careers',
};

function ScrollToTop() {
  const { pathname, hash, search } = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
    const target = LEGACY_HASH[hash];
    if (target && target !== pathname) navigate(target + search, { replace: true });
  }, [hash, pathname, search, navigate]);
  const firstRender = useRef(true);
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        firstRender.current = false;
        return;
      }
    }
    window.scrollTo(0, 0);
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const target =
      document.getElementById('main-content') ??
      document.querySelector('main') ??
      document.querySelector('h1');
    if (target instanceof HTMLElement) {
      if (!target.hasAttribute('tabindex')) target.tabIndex = -1;
      target.focus({ preventScroll: true });
    }
  }, [pathname, hash]);
  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <LangProvider>
        <ScrollToTop />
        <SiteRoutes />
      </LangProvider>
    </BrowserRouter>
  );
}
