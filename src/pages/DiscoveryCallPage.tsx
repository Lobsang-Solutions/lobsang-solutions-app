import { useEffect } from 'react';
import Seo from '../components/Seo';
import { SimpleShell } from '../components/Shared';
import { AUTOMATION_BOOKING_PROPS, AUTOMATION_BOOKING_URL, SEO } from '../site';

/**
 * Discovery call page: same behavior as discovery-call.html — a branded
 * page that redirects instantly to the booking calendar, with a button
 * as fallback. The booking calendar is never embedded in an iframe:
 * HighLevel blocks framing.
 */
export default function DiscoveryCallPage() {
  useEffect(() => {
    window.location.replace(AUTOMATION_BOOKING_URL);
  }, []);

  return (
    <>
      <Seo seo={SEO.discoveryCall} />
      <SimpleShell>
        <h1>Book a Discovery Call</h1>
        <p>
          You are being redirected to our booking calendar. If you are not
          redirected automatically, tap the button below.
        </p>
        <a className="btn" {...AUTOMATION_BOOKING_PROPS}>
          Book your discovery call
        </a>
        <p>
          You will pick a time that works for you. We will send a
          confirmation email with your Zoom link.
        </p>
      </SimpleShell>
    </>
  );
}
