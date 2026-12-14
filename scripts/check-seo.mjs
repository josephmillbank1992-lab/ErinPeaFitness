import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { resolve } from 'node:path';
import { parse } from 'parse5';
import { walk, seoConfig } from './seo.mjs';
import { routes, site } from '../src/site.js';

export async function checkSeo(directory, indexable) {
  const titles = new Set();
  const documents = new Map();
  for (const route of routes) documents.set(route.path, parse(await readFile(resolve(directory, route.file), 'utf8')));
  const attr = (node, name) => node.attrs?.find(a => a.name === name)?.value;
  const nodes = (document, filter) => { const result = []; walk(document, node => { if (filter(node)) result.push(node); }); return result; };
  const text = node => node.nodeName === '#text' ? node.value : (node.childNodes || []).map(text).join('');
  for (const route of routes) {
    const document = documents.get(route.path);
    const find = filter => nodes(document, filter);
    assert.equal(find(n => n.tagName === 'h1').length, 1, `${route.path}: exactly one H1 in raw HTML`);
    assert.equal(find(n => n.tagName === 'main').length, 1);
    const title = text(find(n => n.tagName === 'title')[0]);
    assert.equal(title, route.title); assert.ok(!titles.has(title)); titles.add(title);
    assert.ok(title.length <= 65);
    const meta = name => find(n => n.tagName === 'meta' && (attr(n, 'name') === name || attr(n, 'property') === name));
    assert.equal(meta('description').length, 1);
    assert.equal(attr(meta('description')[0], 'content'), route.description);
    assert.equal(meta('robots').length, 1);
    assert.equal(attr(meta('robots')[0], 'content').includes('noindex'), !indexable);
    const canonical = find(n => n.tagName === 'link' && attr(n, 'rel') === 'canonical');
    assert.equal(canonical.length, 1); assert.equal(attr(canonical[0], 'href'), site.origin + route.path);
    assert.equal(attr(meta('og:url')[0], 'content'), site.origin + route.path);
    assert.equal(attr(meta('og:image')[0], 'content'), site.origin + site.image);
    assert.equal(attr(meta('twitter:card')[0], 'content'), 'summary_large_image');
    const schema = JSON.parse(text(find(n => n.tagName === 'script' && attr(n, 'type') === 'application/ld+json')[0]));
    assert.ok(schema['@graph'].some(n => n['@type'] === 'Organization' && n.email === site.email));
    assert.ok(!JSON.stringify(schema).match(/aggregateRating|reviewCount|PostalAddress|priceCurrency/));
    for (const img of find(n => n.tagName === 'img')) {
      assert.ok(attr(img, 'alt'), 'Every content image has alt text');
      assert.ok(Number(attr(img, 'width')) > 0 && Number(attr(img, 'height')) > 0);
      await access(resolve(directory, '.' + attr(img, 'src')));
    }
    assert.ok(text(find(n => n.tagName === 'main')[0]).length > 300, 'Content must be present without executing JavaScript');
    for (const anchor of find(n => n.tagName === 'a')) {
      const href = attr(anchor, 'href');
      if (!href?.startsWith('/') && !href?.startsWith('#')) continue;
      const target = new URL(href, site.origin + route.path);
      assert.ok(documents.has(target.pathname), `Internal route exists: ${href}`);
      if (target.hash) assert.ok(nodes(documents.get(target.pathname), n => attr(n, 'id') === target.hash.slice(1)).length, `Internal anchor exists: ${href}`);
    }
    for (const form of find(n => n.tagName === 'form')) assert.equal(attr(form, 'method'), 'post', 'No form may send personal details in a GET URL');
    for (const video of find(n => n.tagName === 'video')) {
      assert.ok(video.attrs.some(a => a.name === 'controls'), 'Videos need accessible playback and sound controls');
      assert.ok(!video.attrs.some(a => a.name === 'autoplay'), 'Video must not autoplay with sound');
      assert.equal(attr(video, 'preload'), 'none', 'Video must not download before the visitor chooses to play');
      await access(resolve(directory, '.' + attr(video, 'poster')));
      for (const source of nodes(video, n => n.tagName === 'source')) await access(resolve(directory, '.' + attr(source, 'src')));
    }
  }
  const robots = await readFile(resolve(directory, 'robots.txt'), 'utf8');
  assert.ok(!/Disallow:\s*\//i.test(robots));
  assert.equal(robots.includes('Sitemap:'), indexable);
  const sitemap = await readFile(resolve(directory, 'sitemap.xml'), 'utf8');
  assert.equal((sitemap.match(/<loc>/g) || []).length, routes.length);
  for (const route of routes) assert.ok(sitemap.includes(`<loc>${site.origin}${route.path}</loc>`));
  assert.ok(!sitemap.includes('vercel.app'));
  const notFound = await readFile(resolve(directory, '404.html'), 'utf8');
  assert.ok(notFound.includes('noindex,follow'));
  const vercel = JSON.parse(await readFile('vercel.json', 'utf8'));
  const robotsHeaders = vercel.headers.filter(rule => rule.headers.some(header => header.key.toLowerCase() === 'x-robots-tag'));
  assert.equal(robotsHeaders.length, 1, 'Exactly one preview header rule is required');
  assert.equal(robotsHeaders[0].source, '/(.*)');
  assert.deepEqual(robotsHeaders[0].missing, [
    { type: 'host', value: new URL(site.origin).hostname.split('.').join('\\.') },
  ], 'The approved branded host must be exempt from the preview noindex header');
  assert.ok(robotsHeaders[0].headers.some(header => header.key.toLowerCase() === 'x-robots-tag' && header.value.includes('noindex')));
  console.log(`SEO checks passed: ${indexable ? 'production' : 'preview'}; three complete HTML pages, metadata, schema, links, assets, robots and sitemap.`);
}

if (process.argv[1] && resolve(process.argv[1]) === import.meta.filename) {
  await checkSeo(resolve(process.argv[2] || 'dist'), seoConfig().indexable);
}
