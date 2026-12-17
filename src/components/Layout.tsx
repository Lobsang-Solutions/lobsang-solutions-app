import type { ReactNode } from 'react';
import Header from './Header';
import Footer from './Footer';
import ChatWidget from './ChatWidget';
import CallSheet from './CallSheet';
import { AboutSection, ContactSection } from './Shared';
import { useLang } from '../i18n';
import { useLocation } from 'react-router-dom';
import '../styles/a11y.css';

/**
 * Main site layout: skip link, sticky header, page content, the shared
 * About and Contact sections (as on the live site, they sit below every
 * main page), footer, chat button, and the call sheet.
 *
 * The skip link is the first focusable element on every Layout route;
 * main#main-content is its target and also receives programmatic focus
 * on route change (see App.tsx). Skip-link copy is inline EN/ES rather
 * than a dictionary key so this can ship without touching i18n.tsx;
 * fold it into the dictionary ('a11y.skipToContent') next time that
 * file is edited.
 */
export default function Layout({ children }: { children: ReactNode }) {
  const { lang } = useLang();
  const { pathname } = useLocation();
  const isPilotSignup = pathname.replace(/\/+$/, '') === '/pilot-signup';
  return (
    <>
      <a className="skip-link" href="#main-content">
        {lang === 'es' ? 'Saltar al contenido principal' : 'Skip to main content'}
      </a>
      <Header />
      <main id="main-content" tabIndex={-1}>
        {children}
      </main>
      <AboutSection />
      <ContactSection />
      <Footer />
      {/* No chat bubble over the signup action bar. */}
      {!isPilotSignup && <ChatWidget />}
      <CallSheet />
    </>
  );
}
