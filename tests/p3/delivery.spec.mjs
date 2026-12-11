import { expect, test } from '@playwright/test';

const listing = 'https://apps.apple.com/us/app/carspotter-daily-car-quiz/id6777868215';
const indexPath = '/sitemap-index.xml';
const productionOrigin = 'https://qadan.co';

test('P3-01 the sitemap is byte-identical across builds and omits lastmod', async ({ request }) => {
  const origins = [process.env.P1_CONFIGURED, process.env.P1_UNCONFIGURED];

  async function compareSitemap(path) {
    const bodies = await Promise.all(origins.map(async origin => {
      const response = await request.get(`${origin}${path}`);
      expect(response.status(), path).toBe(200);
      expect(response.headers()['content-type']).toContain('xml');
      return response.body();
    }));
    expect(bodies[0].equals(bodies[1]), `${path} differs between builds`).toBe(true);
    const xml = bodies[0].toString('utf8');
    expect(xml).not.toMatch(/<lastmod\b/);
    return xml;
  }

  const index = await compareSitemap(indexPath);
  const children = Array.from(index.matchAll(/<loc>([^<]+)<\/loc>/g), ([, url]) => new URL(url));
  expect(children.length).toBeGreaterThan(0);
  for (const child of children) {
    expect(child.origin).toBe(productionOrigin);
    await compareSitemap(child.pathname);
  }
});

test('P3-03 all four CarSpotter actions use the canonical App Store listing', async ({ page }) => {
  const origin = process.env.P1_CONFIGURED;
  await page.route('**/*', route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());

  const expectedActions = {
    '/': ['garage-appstore'],
    '/about/': ['about-appstore'],
    '/work/car-spotter/': ['case-study-appstore', 'case-study-download-cta'],
  };
  for (const [path, actions] of Object.entries(expectedActions)) {
    await page.goto(`${origin}${path}`);
    await expect(page.locator('a[href*="id6777868215"]')).toHaveCount(actions.length);
    await expect(page.locator('a[href*="carspotter-daily-car-game"]')).toHaveCount(0);
    for (const action of actions) {
      const link = page.locator(`a[data-track-project="car-spotter"][data-track-cta="${action}"]`);
      await expect(link).toBeVisible();
      await expect(link).toHaveAttribute('href', listing);
      await expect(link).toHaveAttribute('data-track', 'cta_click');
      if (action === 'about-appstore') {
        await expect(link).toHaveAccessibleName('App Store: CarSpotter');
        expect(await link.getAttribute('target')).toBeNull();
      } else {
        await expect(link).toHaveAccessibleName('Download on the App Store');
        await expect(link).toHaveAttribute('target', '_blank');
        await expect(link).toHaveAttribute('rel', /\bnoopener\b/);
      }
    }
  }
});
