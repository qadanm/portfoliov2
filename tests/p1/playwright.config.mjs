import { defineConfig } from '@playwright/test';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  testDir: '.',
  globalSetup: './preview.mjs',
  outputDir: fileURLToPath(new URL('../../node_modules/.cache/portfolio-p1-results', import.meta.url)),
  fullyParallel: true,
  workers: 3,
  use: {
    channel: 'chrome',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
});
