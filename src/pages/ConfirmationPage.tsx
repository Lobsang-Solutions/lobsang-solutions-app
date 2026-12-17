import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import Seo from '../components/Seo';
import { SimpleShell } from '../components/Shared';
import { EMAIL, SEO } from '../site';
import { useLang } from '../i18n';

/** Confirmation page ("You are booked."). Fires Meta Pixel Lead
 *  (pixel 2970169813349265 in index.html) when present. EN/ES. */
export default function ConfirmationPage() {
  const { lang } = useLang();
  const es = lang === 'es';
  useEffect(() => { (window as any).fbq?.('track', 'Lead'); }, []);
  return (
    <>
      <Seo seo={SEO.confirmation} />
      <SimpleShell>
        <h1>{es ? 'Su reserva está confirmada.' : 'You are booked.'}</h1>
        <p>{es ? 'Su llamada de descubrimiento está confirmada.' : 'Your discovery call is confirmed.'}</p>
        <p>{es
          ? 'Recibirá un correo de confirmación con su enlace de Zoom. Esperamos hablar con usted.'
          : 'You will receive a confirmation email with your Zoom link. We look forward to talking with you.'}</p>
        <p>
          {es ? 'Si necesita cambiar o cancelar, escriba a ' : 'If you need to change or cancel, email '}
          <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.
        </p>
        <Link className="btn" to="/">{es ? 'Volver a la página principal' : 'Back to homepage'}</Link>
      </SimpleShell>
    </>
  );
}
