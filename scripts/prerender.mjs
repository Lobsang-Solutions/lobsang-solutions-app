import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const template = await readFile(join(root, 'dist/index.html'), 'utf8');
const { render } = await import(join(root, 'dist-server/entry-server.js'));

const routes = [
  ['/', 'index.html', 'Lobsang Solutions LLC | Missed-Call Assistant & IT Staffing in Texas'],
  ['/automation', 'automation/index.html', 'Missed-Call Assistant for Local Businesses in Austin, TX | Lobsang Solutions LLC'],
  ['/enterprise', 'enterprise/index.html', 'IT Staffing for Government & Enterprise in Texas | Lobsang Solutions LLC'],
  ['/staffing', 'staffing/index.html', 'IT Staffing Services for Texas Teams | Lobsang Solutions LLC'],
  ['/careers', 'careers/index.html', 'Careers & Contract Roles | Lobsang Solutions LLC'],
  ['/missed-call-calculator', 'missed-call-calculator/index.html', 'Revenue Leak Calculator | Lobsang Solutions LLC'],
  ['/calc', 'calc/index.html', 'Revenue Leak Calculator Demo | Lobsang Solutions LLC'],
  ['/audit', 'audit/index.html', 'Book a free missed-call audit | Lobsang Solutions'],
  ['/discovery-call', 'discovery-call/index.html', 'Book a Discovery Call | Lobsang Solutions LLC'],
  ['/staffing-discovery-call', 'staffing-discovery-call/index.html', 'Book a Staffing and Solutions Discovery Call | Lobsang Solutions LLC'],
  ['/privacy-policy', 'privacy-policy/index.html', 'Privacy Policy | Lobsang Solutions LLC'],
  ['/terms-of-service', 'terms-of-service/index.html', 'Terms of Service | Lobsang Solutions LLC'],
  ['/admin/fb-lead-config', 'admin/fb-lead-config/index.html', 'FB Lead Master Config | Lobsang Solutions LLC'],
];
const noindex = new Set(['/calc', '/discovery-call', '/staffing-discovery-call', '/admin/fb-lead-config']);

for (const [url, file, title] of routes) {
  let html = template.replace(/<title>.*?<\/title>/, `<title>${title}</title>`);
  html = html.replace(
    /<link rel="canonical" href="[^"]*" \/>/,
    `<link rel="canonical" href="https://lobsangsolutions.com${url === '/' ? '/' : url}" />`,
  );
  const noPhoneRoutes = new Set(['/enterprise', '/staffing', '/careers', '/staffing-discovery-call']);
  if (noPhoneRoutes.has(url)) {
    // Audience separation: the local automation number must not appear
    // anywhere on enterprise/staffing/careers pages, including the
    // shared JSON-LD schema in the template head.
    html = html
      .replace(/\s*"telephone": "\+1-737-271-0776",/g, '')
      .replaceAll('Book a free missed-call audit or call +1 (737) 271-0776.', 'Book a free missed-call audit online.');
  }
  if (noindex.has(url)) {
    html = html.replace(/<meta name="robots" content="[^"]*" \/>/, '<meta name="robots" content="noindex" />');
  }
  const app = render(url);
  html = html.replace('<div id="root"></div>', `<div id="root">${app}</div>`);
  if (!html.includes(app.slice(0, 60))) throw new Error(`Prerender failed for ${url}`);
  const out = join(root, 'dist', file);
  await mkdir(dirname(out), { recursive: true });
  await writeFile(out, html);
  console.log('prerendered', url, app.length);
}
// SPA fallback for unknown routes / job detail deep links
await writeFile(join(root, 'dist/404.html'), template);
