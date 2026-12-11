import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { seoConfig } from './seo.mjs';
import { checkSeo } from './check-seo.mjs';
import { site } from '../src/site.js';

assert.throws(() => seoConfig({ VERCEL_ENV: 'production' }), /SEO launch blocked/);
assert.throws(() => seoConfig({ VERCEL_ENV: 'production', SITE_INDEXABLE: 'false' }), /SEO launch blocked/);
for (const url of ['http://equilibriocoaching-byerin.co.uk', 'https://wrong-domain.com', site.origin + '/', site.origin + '/coaching/', 'https://preview.vercel.app']) {
  assert.throws(() => seoConfig({ PUBLIC_SITE_URL: url }), /SEO:/);
}
assert.throws(() => seoConfig({ VERCEL_ENV: 'production', SITE_INDEXABLE: 'true', VERCEL_PROJECT_PRODUCTION_URL: 'preview.vercel.app' }), /production domain/);
assert.equal(seoConfig({ VERCEL_ENV: 'preview', SITE_INDEXABLE: 'true' }).indexable, false, 'A production flag must never index a preview');

const directory = await mkdtemp(join(tmpdir(), 'equilibrio-seo-'));
try {
  const env = { ...process.env, VERCEL_ENV: 'production', SITE_INDEXABLE: 'true', PUBLIC_SITE_URL: site.origin, VERCEL_PROJECT_PRODUCTION_URL: new URL(site.origin).hostname };
  execFileSync(process.execPath, ['node_modules/vite/bin/vite.js', 'build', '--outDir', directory], { env, stdio: 'pipe' });
  await checkSeo(directory, true);
  console.log('SEO launch guards passed: missing approval, wrong URL, wrong production domain and preview isolation. Production build tested locally only.');
} finally {
  await rm(directory, { recursive: true, force: true });
}
