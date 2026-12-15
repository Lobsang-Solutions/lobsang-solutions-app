import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import Seo from '../components/Seo';
import { SimpleShell } from '../components/Shared';
import { EMAIL, PHONE_DISPLAY, PHONE_TEL, SEO } from '../site';

/**
 * Confirmation page: port of confirmation-493436.html ("You are booked.").
 *
 * META PIXEL: base code installed Dec 10, 2026 in index.html
 * (pixel ID 2970169813349265). This page fires a Lead event so Meta
 * learns that a booking completed. The call is guarded so it only
 * runs when the pixel is present.
 */
export default function ConfirmationPage() {
  useEffect(() => {
    (window as any).fbq?.('track', 'Lead');
  }, []);

  return (
    <>
      <Seo seo={SEO.confirmation} />
      <SimpleShell>
        <h1>You are booked.</h1>
        <p>Your discovery call is confirmed.</p>
        <p>
          You will receive a confirmation email with your Zoom link. We look
          forward to talking with you.
        </p>
        <p>
          If you need to change or cancel, call{' '}
          <a href={PHONE_TEL}>{PHONE_DISPLAY}</a> or email{' '}
          <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.
        </p>
        <Link className="btn" to="/">
          Back to homepage
        </Link>
      </SimpleShell>
    </>
  );
}
