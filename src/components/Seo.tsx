import { useEffect } from 'react';
import type { SeoData } from '../site';

/**
 * Sets the document title, description, canonical link, and social meta
 * for the current route. A static host cannot serve per-route meta, so
 * this updates the tags in place when the route changes (the same job the
 * old site did with its view router).
 */
export default function Seo({ seo }: { seo: SeoData }) {
  useEffect(() => {
    document.title = seo.title;

    const setMeta = (selector: string, content: string) => {
      const el = document.querySelector(selector) as HTMLMetaElement | null;
      if (el) el.setAttribute('content', content);
    };
    setMeta('meta[name="description"]', seo.description);
    setMeta('meta[property="og:title"]', seo.title);
    setMeta('meta[property="og:description"]', seo.description);
    setMeta('meta[name="twitter:title"]', seo.title);
    setMeta('meta[name="twitter:description"]', seo.description);
    setMeta('meta[property="og:url"]', seo.canonical);

    let canonical = document.querySelector(
      'link[rel="canonical"]',
    ) as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', seo.canonical);

    let robots = document.querySelector(
      'meta[name="robots"]',
    ) as HTMLMetaElement | null;
    if (!robots) {
      robots = document.createElement('meta');
      robots.setAttribute('name', 'robots');
      document.head.appendChild(robots);
    }
    robots.setAttribute(
      'content',
      seo.noindex
        ? 'noindex'
        : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    );
  }, [seo]);

  return null;
}
