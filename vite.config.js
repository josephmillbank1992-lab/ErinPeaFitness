import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { seoConfig, writeSeo } from './scripts/seo.mjs';
import { checkSeo } from './scripts/check-seo.mjs';
export default defineConfig(() => {
  const seo = seoConfig();
  let outputDirectory;
  return {
    define: { __SITE_INDEXABLE__: JSON.stringify(seo.indexable) },
    plugins: [{ name: 'static-pages-and-seo', apply: 'build', configResolved(config) { outputDirectory = resolve(config.root, config.build.outDir); }, async closeBundle() { await writeSeo(outputDirectory, seo); await checkSeo(outputDirectory, seo.indexable); } }],
    build: { rollupOptions: { input: { home: resolve('index.html'), coaching: resolve('coaching/index.html'), results: resolve('client-results/index.html') } } },
  };
});
