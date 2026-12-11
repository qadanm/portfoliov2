import { defineConfig } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import p1 from '../p1/playwright.config.mjs';

export default defineConfig(p1, {
  globalSetup: '../p1/preview.mjs',
  outputDir: fileURLToPath(new URL('../../node_modules/.cache/portfolio-p2-results', import.meta.url)),
});
