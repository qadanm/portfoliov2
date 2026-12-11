import { expect, test } from '@playwright/test';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const axePath = require.resolve('axe-core/axe.min.js');
const paths = [
  '/', '/work/', '/about/', '/approach/', '/contact/', '/uses/', '/work/permit-path/',
  '/work/magtek-platform/', '/work/financial-platforms/', '/work/car-spotter/', '/work/vinly/',
  '/work/obd-reader/', '/work/vinplain/', '/work/elmulator/', '/work/smart-router/', '/404-audit-missing',
];
const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

test.beforeEach(async ({ context }) => {
  await context.route('**/*', route => new URL(route.request().url()).origin === process.env.P1_CONFIGURED
    ? route.continue()
    : route.abort());
});

for (const width of [320, 390, 768, 1440]) {
  for (const theme of ['light', 'dark']) {
    test(`axe WCAG matrix at ${width}px in ${theme}`, async ({ page }, testInfo) => {
      test.setTimeout(120_000);
      await page.setViewportSize({ width, height: width < 768 ? 844 : 960 });
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
      const results = [];
      for (const path of paths) {
        const response = await page.goto(`${process.env.P1_CONFIGURED}${path}`, { waitUntil: 'domcontentloaded' });
        const status = path === paths.at(-1) ? 404 : 200;
        expect(response.status(), path).toBe(status);
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
        if (path === '/contact/') await expect(page.getByRole('button', { name: 'Send message' })).toBeVisible();
        await page.evaluate(() => document.fonts.ready);
        await page.addScriptTag({ path: axePath });
        const resultsForPage = await page.evaluate(async ruleTags => {
          const { violations, incomplete } = await window.axe.run({ runOnly: { type: 'tag', values: ruleTags } });
          const describe = ({ id, nodes }) => ({ id, nodes: nodes.map(node => node.target) });
          return {
            documentWidth: document.documentElement.scrollWidth,
            violations: violations.map(describe),
            manualReview: incomplete.map(describe),
          };
        }, tags);
        results.push({ path, status, theme, width, ...resultsForPage });
        expect.soft(resultsForPage.violations, path).toEqual([]);
        expect.soft(resultsForPage.documentWidth, path).toBeLessThanOrEqual(width);
      }
      await testInfo.attach('axe matrix results', { body: JSON.stringify(results, null, 2), contentType: 'application/json' });
    });
  }
}

test('public visitor paths reach platform work, downloads, source and contact', async ({ page }) => {
  const origin = process.env.P1_CONFIGURED;
  await page.goto(`${origin}/`);
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: /skip to (main )?content/i });
  await expect(skip).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();

  const clue = page.locator('main details').filter({ hasText: 'Toyota Camry' }).first();
  await clue.locator('summary').focus();
  await page.keyboard.press('Enter');
  await expect(clue).toHaveAttribute('open', '');
  await expect(clue).toContainText('Toyota Camry');

  await page.getByRole('link', { name: /see my work/i }).first().click();
  await expect(page).toHaveURL(`${origin}/work/`);
  await page.locator('main a[href="/work/magtek-platform/"]').first().click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText(/MagTek/i);
  await page.locator('header a[href="/contact/"]:visible').first().click();
  await expect(page).toHaveURL(`${origin}/contact/`);
  await expect(page.locator('main a[href="mailto:moe@qadan.co"]').first()).toBeVisible();

  await page.goto(`${origin}/work/permit-path/`);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('PermitPath');
  await expect(page.locator('main a[href*="id6832799332"]').first()).toBeVisible();

  await page.goto(`${origin}/work/car-spotter/#loop`);
  await expect(page.locator('#loop').getByRole('heading')).toBeVisible();
  await expect(page.locator('main a[href*="id6777868215"]').first()).toBeVisible();

  await page.goto(`${origin}/work/`);
  await page.locator('main a[href="/work/elmulator/"]').first().click();
  await expect(page.locator('main a[href="https://github.com/qadanm/elmulator"]').first()).toBeVisible();
});
