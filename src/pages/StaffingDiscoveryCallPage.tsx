import { useEffect } from 'react';
import Seo from '../components/Seo';
import { SimpleShell } from '../components/Shared';
import { SEO, STAFFING_BOOKING_PROPS, STAFFING_BOOKING_URL } from '../site';

/**
 * Staffing and Solutions discovery call page: branded page that
 * redirects instantly to the staffing calendar, with a button as
 * fallback. Mirrors DiscoveryCallPage (automation). The booking
 * calendar is never embedded in an iframe: HighLevel blocks framing.
 */
export default function StaffingDiscoveryCallPage() {
  useEffect(() => {
    window.location.replace(STAFFING_BOOKING_URL);
  }, []);

  return (
    <>
      <Seo seo={SEO.staffingDiscoveryCall} />
      <SimpleShell>
        <h1>Book a Staffing and Solutions Discovery Call</h1>
        <p>
          You are being redirected to our booking calendar. If you are not
          redirected automatically, tap the button below.
        </p>
        <a className="btn" {...STAFFING_BOOKING_PROPS}>
          Book your staffing discovery call
        </a>
        <p>
          You will pick a time that works for you. We will send a
          confirmation email with your Zoom link.
        </p>
      </SimpleShell>
    </>
  );
}
