import Seo from '../components/Seo';
import { EsBodyNote, SimpleShell } from '../components/Shared';
import { EMAIL, SEO } from '../site';

/**
 * Privacy policy: verbatim port of privacy-policy.html. Contains the
 * exact non-sharing clause required for A2P 10DLC SMS registration.
 */
export default function PrivacyPolicyPage() {
  return (
    <>
      <Seo seo={SEO.privacy} />
      <SimpleShell>
        <h1>Privacy Policy</h1>
        <EsBodyNote />
        <p>
          <strong>Last updated: December 5, 2026</strong>
        </p>
        <p>
          Lobsang Solutions LLC ("we," "us," or "our") respects your privacy.
          This Privacy Policy explains what information we collect, how we
          use it, and the choices you have. It applies to our website at
          lobsangsolutions.com, our services, and any communications with us.
        </p>

        <h2>Information we collect</h2>
        <p>
          We collect information you give us directly, such as your name,
          business name, email address, phone number, and anything you tell
          us when you book a call, request an audit, fill out a form, or
          contact us. If you use our services, we may also collect business
          information you share with us to set up your account, such as your
          business hours, services, and calendar details.
        </p>
        <p>
          When you visit our website, we may automatically collect limited
          technical information such as your browser type, device type, pages
          visited, and general location (city or region). We do not collect
          precise location data.
        </p>

        <h2>How we use your information</h2>
        <p>We use your information to:</p>
        <ul>
          <li>Respond to your inquiries and book calls or audits</li>
          <li>Provide and operate our services</li>
          <li>Send appointment reminders, confirmations, and service updates</li>
          <li>Improve our website and services</li>
          <li>Meet legal obligations</li>
        </ul>

        <h2>Text messages (SMS)</h2>
        <p>
          If you provide your phone number and consent to receive text
          messages, we may send you appointment reminders, confirmations,
          service updates, and replies to your messages. Message frequency
          varies. Message and data rates may apply. You may opt out at any
          time by replying STOP. For help, reply HELP or contact us at{' '}
          <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.
        </p>

        <h2>How we share your information</h2>
        <p>
          We do not sell your personal information. We share information only
          with service providers who help us operate our business (for
          example, scheduling, messaging, and hosting providers), and only as
          needed to provide our services. Those providers are required to
          protect your information.
        </p>
        <p>
          No mobile information will be shared with third parties/affiliates
          for marketing/promotional purposes. All the above categories exclude
          text messaging originator opt-in data and consent; this information
          will not be shared with any third parties.
        </p>
        <p>
          We may also disclose information if required by law or to protect
          our rights, safety, or property.
        </p>

        <h2>Cookies and tracking</h2>
        <p>
          Our website may use cookies or similar tools to understand how
          visitors use the site and to improve it. You can control cookies
          through your browser settings.
        </p>

        <h2>Data security</h2>
        <p>
          We take reasonable steps to protect your information from
          unauthorized access, loss, or misuse. No method of transmission or
          storage is completely secure, so we cannot guarantee absolute
          security.
        </p>

        <h2>Your choices</h2>
        <p>
          You may ask us to update or delete your personal information, or
          to stop sending you marketing messages, by contacting us at{' '}
          <a href={`mailto:${EMAIL}`}>{EMAIL}</a>. To stop text messages,
          reply STOP to any message from us.
        </p>

        <h2>Children</h2>
        <p>
          Our website and services are not directed at children under 18, and
          we do not knowingly collect information from children under 18.
        </p>

        <h2>Changes to this policy</h2>
        <p>
          We may update this Privacy Policy from time to time. The "Last
          updated" date above shows when it was last changed. Continued use
          of our website or services after a change means you accept the
          updated policy.
        </p>

        <h2>Contact us</h2>
        <p>
          If you have questions about this Privacy Policy, contact us at{' '}
          <a href={`mailto:${EMAIL}`}>{EMAIL}</a> or call +1 (737) 271-0776.
          Our office is at 1005 Congress Avenue, Suite 925, Austin, TX.
        </p>
      </SimpleShell>
    </>
  );
}
