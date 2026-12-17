import { useEffect } from 'react';
import Seo from '../components/Seo';
import { SimpleShell } from '../components/Shared';
import { AUTOMATION_BOOKING_PROPS, AUTOMATION_BOOKING_URL, SEO } from '../site';
import { useLang } from '../i18n';

/** Discovery call: redirects instantly to the booking calendar (never
 *  iframed; HighLevel blocks framing), button as fallback. EN/ES. */
export default function DiscoveryCallPage() {
  const { lang } = useLang();
  const es = lang === 'es';
  useEffect(() => { window.location.replace(AUTOMATION_BOOKING_URL); }, []);
  return (
    <>
      <Seo seo={SEO.discoveryCall} />
      <SimpleShell>
        <h1>{es ? 'Reserve una llamada de descubrimiento' : 'Book a Discovery Call'}</h1>
        <p>{es
          ? 'Le estamos redirigiendo a nuestro calendario de reservas. Si no se redirige automáticamente, toque el botón de abajo.'
          : 'You are being redirected to our booking calendar. If you are not redirected automatically, tap the button below.'}</p>
        <a className="btn" {...AUTOMATION_BOOKING_PROPS}>
          {es ? 'Reservar su llamada' : 'Book your discovery call'}
        </a>
        <p>{es
          ? 'Elegirá un horario que le convenga. Le enviaremos un correo de confirmación con su enlace de Zoom.'
          : 'You will pick a time that works for you. We will send a confirmation email with your Zoom link.'}</p>
      </SimpleShell>
    </>
  );
}
