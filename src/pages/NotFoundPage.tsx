import { Link } from 'react-router-dom';
import Seo from '../components/Seo';
import { SimpleShell } from '../components/Shared';
import { SEO } from '../site';

/** 404 page: shown for any unknown route. */
export default function NotFoundPage() {
  return (
    <>
      <Seo seo={SEO.notFound} />
      <SimpleShell>
        <h1>Page not found.</h1>
        <p>
          The page you are looking for is not here. It may have moved, or the
          address may be wrong.
        </p>
        <Link className="btn" to="/">
          Back to homepage
        </Link>
      </SimpleShell>
    </>
  );
}
