import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { parse, serialize } from 'parse5';
import { renderPage } from '../src/pages.js';
import { routes, site } from '../src/site.js';
import sizes from '../src/image-sizes.json' with { type: 'json' };

export function seoConfig(env = process.env) {
  const production = env.VERCEL_ENV === 'production';
  const origin = env.PUBLIC_SITE_URL || site.origin;
  const parsed = new URL(origin);
  if (parsed.protocol !== 'https:' || parsed.origin !== origin || parsed.username || parsed.password || parsed.hostname.endsWith('.vercel.app') || parsed.hostname !== new URL(site.origin).hostname) {
    throw new Error('SEO: PUBLIC_SITE_URL must be the approved HTTPS domain origin, without a path or trailing slash.');
  }
  if (production && env.SITE_INDEXABLE !== 'true') {
    throw new Error('SEO launch blocked: verify domain ownership/DNS and launch approval, then set SITE_INDEXABLE=true in Vercel Production. A production build must not retain preview noindex settings.');
  }
  if (production && env.VERCEL_PROJECT_PRODUCTION_URL && ![parsed.hostname, parsed.hostname.replace(/^www\./, '')].includes(env.VERCEL_PROJECT_PRODUCTION_URL)) {
    throw new Error('SEO launch blocked: the Vercel production domain does not match PUBLIC_SITE_URL. Confirm the live domain before enabling indexing.');
  }
  return { origin, indexable: production };
}

const escape = value => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
const attr = (node, name) => node.attrs?.find(a => a.name === name)?.value;
const set = (node, name, value) => {
  const existing = node.attrs.find(a => a.name === name);
  if (existing) existing.value = String(value);
  else node.attrs.push({ name, value: String(value) });
};
export function walk(node, fn) {
  fn(node);
  for (const child of node.childNodes || []) walk(child, fn);
}

export function structuredData(route, origin) {
  const url = origin + route.path;
  const graph = [
    { '@type': 'Organization', '@id': origin + '/#organization', name: site.name, url: origin + '/', email: site.email, sameAs: [site.instagram] },
    { '@type': 'Person', '@id': origin + '/#erin', name: 'Erin', jobTitle: 'Personal Trainer and Online Fitness Coach', worksFor: { '@id': origin + '/#organization' }, sameAs: [site.instagram], image: origin + '/images/erin-smiling.webp' },
    { '@type': 'WebSite', '@id': origin + '/#website', url: origin + '/', name: site.name, publisher: { '@id': origin + '/#organization' }, inLanguage: 'en-GB' },
    { '@type': route.path === '/client-results/' ? 'CollectionPage' : 'WebPage', '@id': url + '#webpage', url, name: route.title, description: route.description, isPartOf: { '@id': origin + '/#website' }, about: { '@id': origin + '/#organization' }, inLanguage: 'en-GB' },
  ];
  if (route.path !== '/') graph.push({ '@type': 'BreadcrumbList', itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: origin + '/' },
    { '@type': 'ListItem', position: 2, name: route.path === '/coaching/' ? 'Coaching' : 'Client Results', item: url },
  ] });
  if (route.path === '/coaching/') graph.push({ '@type': 'Service', name: 'Online fitness coaching', serviceType: 'Strength, body recomposition and hybrid fitness coaching', provider: { '@id': origin + '/#organization' }, url });
  return { '@context': 'https://schema.org', '@graph': graph };
}

export async function writeSeo(outputDirectory, config) {
  for (const route of routes) {
    const file = resolve(outputDirectory, route.file);
    let html = await readFile(file, 'utf8');
    const url = config.origin + route.path;
    const image = config.origin + site.image;
    html = html.replace(/<title>.*?<\/title>/, `<title>${escape(route.title)}</title>`)
      .replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${escape(route.description)}">`)
      .replace(/<meta name="robots"[^>]*>/, `<meta name="robots" content="${config.indexable ? 'index,follow,max-image-preview:large' : 'noindex,follow'}">`)
      .replace(/<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${escape(route.title)}">`)
      .replace(/<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${escape(route.description)}">`)
      .replace('<div id="app"></div>', `<div id="app">${renderPage(route.path)}</div>`)
      .replace(/<noscript>.*?<\/noscript>/s, `<noscript><p>For an enquiry without JavaScript, <a href="mailto:${site.email}">email Erin directly</a>. You can read all three pages using the navigation above.</p></noscript>`)
      .replace('</head>', `<link rel="canonical" href="${url}"><meta property="og:url" content="${url}"><meta property="og:site_name" content="${site.name}"><meta property="og:locale" content="en_GB"><meta property="og:image" content="${image}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:alt" content="Equilibrio Coaching by Erin — strength, confidence and balance"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${escape(route.title)}"><meta name="twitter:description" content="${escape(route.description)}"><meta name="twitter:image" content="${image}"><meta name="twitter:image:alt" content="Equilibrio Coaching by Erin — strength, confidence and balance"><script type="application/ld+json">${JSON.stringify(structuredData(route, config.origin)).replaceAll('<', '\\u003c')}</script></head>`);
    const document = parse(html);
    walk(document, node => {
      if (node.tagName === 'img') {
        const size = sizes[attr(node, 'src')];
        if (!size) throw new Error(`Missing image dimensions: ${attr(node, 'src')}`);
        set(node, 'width', size[0]); set(node, 'height', size[1]); set(node, 'decoding', 'async');
        if (route.path === '/client-results/' && attr(node, 'src') === '/images/erin-personal-training.webp') {
          set(node, 'loading', 'eager'); set(node, 'fetchpriority', 'high');
        }
      }
      if (node.tagName === 'a' && attr(node, 'href') === route.path) set(node, 'aria-current', 'page');
    });
    await writeFile(file, serialize(document));
  }
  // Crawlers must be able to read noindex on previews. Vercel also adds its own preview noindex header.
  await writeFile(resolve(outputDirectory, 'robots.txt'), `User-agent: *\nAllow: /\n${config.indexable ? `\nSitemap: ${config.origin}/sitemap.xml\n` : ''}`);
  await writeFile(resolve(outputDirectory, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${routes.map(route => `<url><loc>${config.origin}${route.path}</loc></url>`).join('')}</urlset>\n`);
  await writeFile(resolve(outputDirectory, '404.html'), `<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,follow"><title>Page not found | ${site.name}</title><link rel="icon" href="/favicon.svg"></head><body style="font-family:system-ui;background:#f5f4ed;color:#292b23;padding:8vw;line-height:1.6"><a href="/">${site.name}</a><main><h1>That page has moved.</h1><p>Find your next step with Erin.</p><nav aria-label="Main navigation"><a href="/">Home</a> · <a href="/coaching/">Coaching</a> · <a href="/client-results/">Client Results</a></nav><p><a href="mailto:${site.email}">Email Erin</a></p></main></body></html>`);
}
