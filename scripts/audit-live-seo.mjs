import assert from 'node:assert/strict';
import { parse } from 'parse5';
import { site, routes } from '../src/site.js';
import { walk } from './seo.mjs';

// Run after the approved production release, against the real custom domain.
// A successful local/preview build is deliberately insufficient for this check.
const attr = (node, name) => node.attrs?.find(a => a.name === name)?.value;
async function request(path, options = {}) {
  return fetch(site.origin + path, { signal: AbortSignal.timeout(20000), ...options });
}
for (const route of routes) {
  const response = await request(route.path);
  assert.equal(response.status, 200, `${route.path}: public HTTP 200`);
  assert.equal(response.url, site.origin + route.path, 'Correct final HTTPS domain and route');
  assert.ok(!/noindex|none/i.test(response.headers.get('x-robots-tag') || ''), 'Live header must allow indexing');
  const document = parse(await response.text());
  const found = []; walk(document, node => found.push(node));
  const robots = found.filter(n => n.tagName === 'meta' && attr(n, 'name') === 'robots');
  assert.equal(robots.length, 1); assert.ok(!/noindex|none/i.test(attr(robots[0], 'content')));
  assert.equal(found.filter(n => n.tagName === 'h1').length, 1, 'Real page content in HTTP response');
  assert.ok(found.some(n => n.tagName === 'link' && attr(n, 'rel') === 'canonical' && attr(n, 'href') === response.url));
  console.log(`PASS live page: ${response.url}`);
}
const robots = await request('/robots.txt'); assert.equal(robots.status, 200);
const robotText = await robots.text(); assert.ok(!/Disallow:\s*\//i.test(robotText)); assert.ok(robotText.includes(`Sitemap: ${site.origin}/sitemap.xml`));
const sitemap = await request('/sitemap.xml'); assert.equal(sitemap.status, 200);
const xml = await sitemap.text(); for (const route of routes) assert.ok(xml.includes(`<loc>${site.origin}${route.path}</loc>`));
const image = await request(site.image); assert.equal(image.status, 200); assert.ok(image.headers.get('content-type')?.startsWith('image/'));
const missing = await request('/seo-check-page-that-does-not-exist/'); assert.equal(missing.status, 404, 'Missing URLs must not return a homepage with HTTP 200');
const http = await fetch(site.origin.replace('https:', 'http:') + '/', { redirect: 'manual', signal: AbortSignal.timeout(20000) });
assert.ok([301, 308].includes(http.status), 'HTTP must permanently redirect to HTTPS');
assert.equal(new URL(http.headers.get('location'), site.origin).href, site.origin + '/');
const apex = await fetch(site.origin.replace('https://www.', 'https://') + '/', { redirect: 'manual', signal: AbortSignal.timeout(20000) });
assert.ok([301, 308].includes(apex.status), 'The apex must permanently redirect to the approved www domain');
assert.equal(new URL(apex.headers.get('location'), site.origin).href, site.origin + '/');
console.log('Live SEO checks passed. Next: verify Search Console ownership, submit sitemap and run URL Inspection live tests. This does not prove Google has indexed the site.');
