# Lobsang Solutions — React app (preview branch)

React + TypeScript + Vite rebuild of lobsangsolutions.com, with build-time
prerendering of the main routes (`scripts/prerender.mjs`).

This code lives on the `react-preview` branch. The live static site on
`main` is untouched; do not merge or cut over without an explicit decision.

## Cloudflare preview settings

- Branch: `react-preview`
- Root directory: `/`
- Build command: `npm run build`
- Deploy command: `npx wrangler deploy`
- Wrangler config: `wrangler.jsonc` (Workers static assets from `./dist`,
  SPA fallback for unmatched routes, workers.dev only — no custom domain)

## Local

```sh
npm install
npm run dev
npm test        # calculator math tests
npm run build   # tsc + vite build + SSR build + prerender into dist/
```

## Known preview-branch compromises (fix before cutover)

- The GitHub snapshot push used for this branch is UTF-8 only, so the four
  hero photos ship as `public/assets/*.svg` wrappers with the original JPG
  embedded as base64. They render identically; replace them with the real
  `*.jpg` files (and restore the `.jpg` references in `src/pages/`) via a
  normal git push before cutover.
- `public/apple-touch-icon.png` could not be pushed either; `index.html`
  temporarily points the apple-touch-icon at `/favicon.svg`.
- `public/CNAME` is deliberately excluded from this branch so the preview
  cannot claim the custom domain. The inherited root `CNAME` and static
  `*.html` files from `main` remain in the repo but are not part of the
  Vite build output (`dist/`) and are not served by Wrangler.
