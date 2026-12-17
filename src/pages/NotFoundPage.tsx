import { Link } from 'react-router-dom';
import Seo from '../components/Seo';
import { SimpleShell } from '../components/Shared';
import { SEO } from '../site';
import { useLang } from '../i18n';

/** 404 page: shown for any unknown route. EN/ES. */
export default function NotFoundPage() {
  const { lang } = useLang();
  const es = lang === 'es';
  return (
    <>
      <Seo seo={SEO.notFound} />
      <SimpleShell>
        <h1>{es ? 'Página no encontrada.' : 'Page not found.'}</h1>
        <p>{es
          ? 'La página que busca no está aquí. Puede haberse movido o la dirección puede estar mal escrita.'
          : 'The page you are looking for is not here. It may have moved, or the address may be wrong.'}</p>
        <Link className="btn" to="/">{es ? 'Volver a la página principal' : 'Back to homepage'}</Link>
      </SimpleShell>
    </>
  );
}
