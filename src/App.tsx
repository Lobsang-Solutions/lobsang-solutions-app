import { useEffect } from 'react';
import { BrowserRouter, useLocation } from 'react-router-dom';
import SiteRoutes from './Routes';
import { LangProvider } from './i18n';

/**
 * Scroll to the top on every route change (the old site did this in its
 * view router). Anchor links (#about, #contact, #local-how, etc.) still
 * scroll to their target instead.
 */
function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo(0, 0);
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
