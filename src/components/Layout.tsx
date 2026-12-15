import type { ReactNode } from 'react';
import Header from './Header';
import Footer from './Footer';
import ChatWidget from './ChatWidget';
import CallSheet from './CallSheet';
import { AboutSection, ContactSection } from './Shared';

/**
 * Main site layout: sticky header, page content, the shared About and
 * Contact sections (as on the live site, they sit below every main
 * page), footer, chat button, and the call sheet.
 */
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <>
      <Header />
      <main id="top">{children}</main>
      <AboutSection />
      <ContactSection />
      <Footer />
      <ChatWidget />
      <CallSheet />
    </>
  );
}
