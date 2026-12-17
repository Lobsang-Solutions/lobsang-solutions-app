import Seo from '../components/Seo';
import { EsBodyNote, SimpleShell } from '../components/Shared';
import { EMAIL, SEO } from '../site';

/**
 * Terms of service: verbatim port of terms-of-service.html. Contains
 * the SMS clauses required for A2P 10DLC registration (business
 * identity, STOP/HELP, carrier liability, message frequency and
 * rates, privacy policy link, 18+).
 */
export default function TermsOfServicePage() {
  return (
    <>
      <Seo seo={SEO.terms} />
      <SimpleShell>
        <h1>Terms of Service</h1>
        <EsBodyNote />
        <p>
          <strong>Last updated: December 5, 2026</strong>
        </p>
        <p>
          These Terms of Service ("Terms") govern your use of the website at
          lobsangsolutions.com and the services provided by Lobsang Solutions
          LLC ("we," "us," or "our"). By using our website or services, you
          agree to these Terms. If you do not agree, please do not use our
          website or services.
        </p>

        <h2>Our services</h2>
        <p>
          Lobsang Solutions LLC provides a missed-call assistant service for
          local businesses and IT staffing services for government and
          enterprise teams. The specific services, pricing, and scope for
          your engagement are agreed with you directly before any work starts.
        </p>

        <h2>Text messages (SMS)</h2>
        <p>
          By providing your phone number and consenting to receive text
          messages from Lobsang Solutions LLC, you agree to receive messages
          related to your appointments, service updates, and replies to your
          inquiries. Message frequency varies based on your use of our
          services. Message and data rates may apply, as charged by your
          mobile carrier.
        </p>
        <p>
          You may opt out of text messages at any time by replying STOP to
          any message from us. For help, reply HELP or contact us at{' '}
          <a href={`mailto:${EMAIL}`}>{EMAIL}</a>. After you opt out, we
          will stop sending you text messages, except for a final confirmation
          message.
        </p>
        <p>
          Carriers are not liable for delayed or undelivered messages. You
          must be 18 years or older, or have the consent of a parent or
          guardian, to use our text messaging service.
        </p>
        <p>
          Our Privacy Policy, which explains how we collect and use your
          information, is available at{' '}
          <a href="/privacy-policy">lobsangsolutions.com/privacy-policy</a>.
        </p>

        <h2>Your responsibilities</h2>
        <p>
          You agree to provide accurate information when you book a call,
          request an audit, or use our services, and to use our website and
          services only for lawful purposes. You will not use our services
          to send unlawful, harassing, or misleading messages.
        </p>

        <h2>Appointments and cancellations</h2>
        <p>
          If you book a call or audit with us, we will send a confirmation
          with the details. If you need to change or cancel, please contact
          us as soon as you can at{' '}
          <a href={`mailto:${EMAIL}`}>{EMAIL}</a> or +1 (737) 271-0776.
        </p>

        <h2>Payment</h2>
        <p>
          Pricing for our services is stated to you in plain terms before
          any work starts. Any free pilot or trial period, and what happens
          after it ends, is explained to you before you start. Payment terms
          are as agreed with you directly.
        </p>

        <h2>Intellectual property</h2>
        <p>
          The content on our website, including text, images, and logos, is
          owned by Lobsang Solutions LLC or used with permission, and is
          protected by law. You may not copy, reproduce, or use our content
          without our written permission, except for normal personal use of
          the website.
        </p>

        <h2>Disclaimers</h2>
        <p>
          Our website and services are provided "as is" and "as available,"
          without warranties of any kind, express or implied, to the fullest
          extent allowed by law. We do not guarantee that our services will
          be uninterrupted or error-free, or that any particular business
          result will follow from using them.
        </p>

        <h2>Limitation of liability</h2>
        <p>
          To the fullest extent allowed by law, Lobsang Solutions LLC will
          not be liable for any indirect, incidental, or consequential
          damages arising from your use of our website or services. Our total
          liability for any claim related to our services will not exceed the
          amount you paid us for the services in the three months before the
          claim arose.
        </p>

        <h2>Changes to these Terms</h2>
        <p>
          We may update these Terms from time to time. The "Last updated"
          date above shows when they were last changed. Continued use of our
          website or services after a change means you accept the updated
          Terms.
        </p>

        <h2>Governing law</h2>
        <p>
          These Terms are governed by the laws of the State of Texas, without
          regard to conflict of law rules.
        </p>

        <h2>Contact us</h2>
        <p>
          If you have questions about these Terms, contact us at{' '}
          <a href={`mailto:${EMAIL}`}>{EMAIL}</a> or call +1 (737) 271-0776.
          Our office is at 1005 Congress Avenue, Suite 925, Austin, TX.
        </p>
      </SimpleShell>
    </>
  );
}
