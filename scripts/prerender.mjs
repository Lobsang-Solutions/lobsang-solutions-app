import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const template = await readFile(join(root, 'dist/index.html'), 'utf8');
const { render } = await import(join(root, 'dist-server/entry-server.js'));

// Per-route meta mirrors SEO in src/site.ts (keep in sync). Prerender
// must set description/OG/Twitter, not just title: crawlers and social
// scrapers read this HTML, Seo.tsx only fixes tags after JS runs.
const routes = [
  ['/', 'index.html', 'Lobsang Solutions LLC | Missed-Call Assistant & IT Staffing in Texas',
    'Lobsang Solutions LLC, Austin, TX: missed-call assistant for local businesses (texts back in under a minute, books the job) and IT staffing across Texas.'],
  ['/automation', 'automation/index.html', 'Missed-Call Assistant for Local Businesses in Austin, TX | Lobsang Solutions LLC',
    'Missed-call assistant for Austin local businesses: answers in your business name, texts back in under a minute, books the job. Free missed-call audit.'],
  ['/enterprise', 'enterprise/index.html', 'IT Staffing for Government & Enterprise in Texas | Lobsang Solutions LLC',
    'IT staffing for government and enterprise teams in Texas and nationwide: senior architects, cloud, AI and forward-deployed engineers, web developers.'],
  ['/staffing', 'staffing/index.html', 'IT Staffing Services for Texas Teams | Lobsang Solutions LLC',
    'IT staffing for government and enterprise teams in Texas and nationwide: senior architects, engineers, cloud, AI and forward-deployed engineers, web and front-end developers, on 1099 or W2.'],
  ['/careers', 'careers/index.html', 'Careers & Contract Roles | Lobsang Solutions LLC',
    'Contract roles and talent pool for engineers and Epic analysts. Apply with your resume.'],
  ['/missed-call-calculator', 'missed-call-calculator/index.html', 'Revenue Leak Calculator | Lobsang Solutions LLC',
    'See what missed calls and follow-up leaks cost your shop. Free 30-day pilot, $495/month after.'],
  ['/calc', 'calc/index.html', 'Revenue Leak Calculator Demo | Lobsang Solutions LLC',
    'See what missed calls and follow-up leaks cost your shop. Free 30-day pilot, $495/month after.'],
  ['/audit', 'audit/index.html', 'Book a free missed-call audit | Lobsang Solutions',
    'Your phone rang while you were on a job. Book a free 30-minute missed-call audit and see what missed calls cost your shop.'],
  ['/discovery-call', 'discovery-call/index.html', 'Book a Discovery Call | Lobsang Solutions LLC',
    'Book a discovery call with Lobsang Solutions LLC. Pick a time that works for you and we will send a confirmation email with your Zoom link.'],
  ['/staffing-discovery-call', 'staffing-discovery-call/index.html', 'Book a Staffing and Solutions Discovery Call | Lobsang Solutions LLC',
    'Book a staffing and solutions discovery call with Lobsang Solutions LLC. Pick a time that works for you and we will send a confirmation email with your Zoom link.'],
  ['/confirmation-493436', 'confirmation-493436/index.html', 'Booking Confirmed | Lobsang Solutions LLC',
    'Your discovery call is confirmed.'],
  ['/pilot-signup', 'pilot-signup/index.html', 'Start Your Free Pilot | Lobsang Solutions LLC',
    'Start your free 30-day missed-call pilot. $0 setup, no card.'],
  ['/privacy-policy', 'privacy-policy/index.html', 'Privacy Policy | Lobsang Solutions LLC',
    'Privacy Policy for Lobsang Solutions LLC.'],
  ['/terms-of-service', 'terms-of-service/index.html', 'Terms of Service | Lobsang Solutions LLC',
    'Terms of Service for Lobsang Solutions LLC.'],
  ['/admin/fb-lead-config', 'admin/fb-lead-config/index.html', 'FB Lead Master Config | Lobsang Solutions LLC',
    'Internal client config form for the Facebook Lead Master template.'],
];
const noindex = new Set(['/calc', '/discovery-call', '/staffing-discovery-call', '/confirmation-493436', '/pilot-signup', '/admin/fb-lead-config']);
const noPhoneRoutes = new Set(['/enterprise', '/staffing', '/careers', '/staffing-discovery-call', '/confirmation-493436', '/admin/fb-lead-config']);

const esc = (s) => s.replaceAll('&', '&amp;').replaceAll('"', '&quot;');

function applyMeta(html, url, title, description) {
  const canonical = `https://lobsangsolutions.com${url === '/' ? '/' : url}`;
  html = html.replace(/<title>.*?<\/title>/, `<title>${esc(title)}</title>`);
  html = html.replace(/<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${canonical}" />`);
  const set = (re, tag) => { html = html.replace(re, tag); };
  set(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${esc(description)}" />`);
  set(/<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${canonical}" />`);
  set(/<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${esc(title)}" />`);
  set(/<meta property="og:description" content="[^"]*" \/>/, `<meta property="og:description" content="${esc(description)}" />`);
  set(/<meta name="twitter:title" content="[^"]*" \/>/, `<meta name="twitter:title" content="${esc(title)}" />`);
  set(/<meta name="twitter:description" content="[^"]*" \/>/, `<meta name="twitter:description" content="${esc(description)}" />`);
  // hreflang alternates point at this route, not home.
  html = html
    .replace(/<link rel="alternate" hreflang="en-us" href="[^"]*" \/>/, `<link rel="alternate" hreflang="en-us" href="${canonical}" />`)
    .replace(/<link rel="alternate" hreflang="x-default" href="[^"]*" \/>/, `<link rel="alternate" hreflang="x-default" href="${canonical}" />`);
  if (url !== '/') {
    // Home JSON-LD graph (Organization/WebPage/FAQ/Breadcrumb, incl.
    // 737 telephone) ships only on home, matching live index.html.
    html = html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>\s*/g, '');
  }
  if (noPhoneRoutes.has(url)) {
    html = html
      .replace(/\s*"telephone": "\+1-737-271-0776",/g, '')
      .replaceAll('Book a free missed-call audit or call +1 (737) 271-0776.', 'Book a free missed-call audit online.');
  }
  if (noindex.has(url)) {
    html = html.replace(/<meta name="robots" content="[^"]*" \/>/, '<meta name="robots" content="noindex" />');
  }
  return html;
}

for (const [url, file, title, description] of routes) {
  let html = applyMeta(template, url, title, description);
  const app = render(url);
  html = html.replace('<div id="root"></div>', `<div id="root">${app}</div>`);
  if (!html.includes(app.slice(0, 60))) throw new Error(`Prerender failed for ${url}`);
  const out = join(root, 'dist', file);
  await mkdir(dirname(out), { recursive: true });
  await writeFile(out, html);
  console.log('prerendered', url, app.length);
}
// SPA fallback for unknown routes / job detail deep links: noindex,
// no home JSON-LD/telephone leak on careers/confirmation-style URLs.
let fallback = applyMeta(template, '/404', 'Page Not Found | Lobsang Solutions LLC',
  'The page you are looking for is not here.');
fallback = fallback
  .replace(/<meta name="robots" content="[^"]*" \/>/, '<meta name="robots" content="noindex" />')
  .replace(/\s*"telephone": "\+1-737-271-0776",/g, '')
  .replaceAll('Book a free missed-call audit or call +1 (737) 271-0776.', 'Book a free missed-call audit online.');
await writeFile(join(root, 'dist/404.html'), fallback);
