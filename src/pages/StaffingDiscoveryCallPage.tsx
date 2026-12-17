import { useEffect } from 'react';
import Seo from '../components/Seo';
import { SimpleShell } from '../components/Shared';
import { SEO, STAFFING_BOOKING_PROPS, STAFFING_BOOKING_URL } from '../site';
import { useLang } from '../i18n';

/** Staffing discovery call: redirects to the staffing calendar. EN/ES. */
export default function StaffingDiscoveryCallPage() {
  const { lang } = useLang();
  const es = lang === 'es';
  useEffect(() => { window.location.replace(STAFFING_BOOKING_URL); }, []);
  return (
    <>
      <Seo seo={SEO.staffingDiscoveryCall} />
      <SimpleShell>
        <h1>{es ? 'Reserve una llamada de planificación de talento' : 'Book a Staffing and Solutions Discovery Call'}</h1>
        <p>{es
          ? 'Le estamos redirigiendo a nuestro calendario de reservas. Si no se redirige automáticamente, toque el botón de abajo.'
          : 'You are being redirected to our booking calendar. If you are not redirected automatically, tap the button below.'}</p>
        <a className="btn" {...STAFFING_BOOKING_PROPS}>
          {es ? 'Reservar su llamada' : 'Book your staffing discovery call'}
        </a>
        <p>{es
          ? 'Elegirá un horario que le convenga. Le enviaremos un correo de confirmación con su enlace de Zoom.'
          : 'You will pick a time that works for you. We will send a confirmation email with your Zoom link.'}</p>
      </SimpleShell>
    </>
  );
}
