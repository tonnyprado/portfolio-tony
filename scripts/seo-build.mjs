// Post-build SEO step (runs after `vite build`):
//  1. Writes dist/<route>/index.html for every indexable route with that route's
//     <title>, description, canonical, Open Graph, Twitter and JSON-LD baked in,
//     so crawlers and link previews (WhatsApp, LinkedIn, Facebook, X) that
//     don't run JavaScript see the right metadata. The SPA still boots normally.
//  2. Generates dist/sitemap.xml from the same routes.
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { dirname, join, basename, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  getMeta, getIndexableRoutes, getProjectJsonLd, absoluteUrl, DEFAULT_LANG,
} from '../src/seo/meta.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const template = readFileSync(join(dist, 'index.html'), 'utf8');
const builtAssets = readdirSync(join(dist, 'assets'));

const esc = (s) => String(s)
  .replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Vite emits src/assets/foo/bar.png as dist/assets/bar-<hash>.png
function resolveBuiltAsset(assetPath) {
  if (!assetPath) return null;
  const ext = extname(assetPath);
  const name = basename(assetPath, ext);
  const file = builtAssets.find((f) => f.startsWith(name + '-') && f.endsWith(ext)
    && /^[\w-]{6,}$/.test(f.slice(name.length + 1, -ext.length)));
  return file ? `/assets/${file}` : null;
}

function setTag(html, pattern, replacement, label) {
  if (!pattern.test(html)) throw new Error(`seo-build: could not find ${label} in dist/index.html`);
  return html.replace(pattern, replacement);
}

const metaRe = (attr, key) => new RegExp(`<meta\\s+${attr}="${key.replace(/[:]/g, '\\$&')}"\\s+content="[^"]*"\\s*/?>`);
const metaTag = (attr, key, content) => `<meta ${attr}="${key}" content="${esc(content)}" />`;

function render(meta) {
  const url = absoluteUrl(meta.path);
  const image = absoluteUrl(resolveBuiltAsset(meta.imageAsset) || meta.image);
  let html = template;

  html = setTag(html, /<title>[\s\S]*?<\/title>/, `<title>${esc(meta.title)}</title>`, '<title>');
  html = setTag(html, /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/, `<link rel="canonical" href="${url}" />`, 'canonical');

  const tags = [
    ['name', 'title', meta.title],
    ['name', 'description', meta.description],
    ['property', 'og:type', meta.project ? 'article' : 'website'],
    ['property', 'og:url', url],
    ['property', 'og:title', meta.title],
    ['property', 'og:description', meta.description],
    ['property', 'og:image', image],
    ['name', 'twitter:url', url],
    ['name', 'twitter:title', meta.title],
    ['name', 'twitter:description', meta.description],
    ['name', 'twitter:image', image],
  ];
  for (const [attr, key, content] of tags) {
    html = setTag(html, metaRe(attr, key), metaTag(attr, key, content), `${attr}="${key}"`);
  }

  const jsonLd = getProjectJsonLd(meta, image);
  if (jsonLd) {
    const json = JSON.stringify(jsonLd).replace(/</g, '\\u003c');
    html = html.replace('</head>', `    <script type="application/ld+json" data-seo="page">${json}</script>\n  </head>`);
  }
  return html;
}

const routes = getIndexableRoutes();
const today = new Date().toISOString().slice(0, 10);

for (const { path } of routes) {
  const html = render(getMeta(path, DEFAULT_LANG));
  const out = path === '/' ? join(dist, 'index.html') : join(dist, path, 'index.html');
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, html);
}

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map(({ path, priority }) => `  <url>
    <loc>${absoluteUrl(path)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>${priority}</priority>
  </url>`).join('\n')}
</urlset>
`;
writeFileSync(join(dist, 'sitemap.xml'), sitemap);

console.log(`seo-build: ${routes.length} routes prerendered, sitemap.xml written`);
