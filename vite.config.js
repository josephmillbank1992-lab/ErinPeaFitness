import { defineConfig } from 'vite';
import { resolve } from 'node:path';
export default defineConfig({build:{rollupOptions:{input:{home:resolve('index.html'),coaching:resolve('coaching/index.html'),results:resolve('client-results/index.html')}}}});
