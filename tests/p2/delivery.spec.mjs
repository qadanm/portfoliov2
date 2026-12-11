import { expect, test } from '@playwright/test';

const production = 'https://qadan.co';
const slugs = [
  'car-spotter', 'elmulator', 'financial-platforms', 'magtek-platform', 'obd-reader',
  'permit-path', 'smart-router', 'vinly', 'vinplain',
];
const forwarding = new Map([
  ['/build/', '/work/'],
  ['/design/', '/approach/'],
  ...slugs.map(slug => [`/build/${slug}/`, `/work/${slug}/`]),
  ['/build/chatobd2/', '/work/'],
  ['/work/chatobd2/', '/work/'],
]);

test('P2-05 legacy HTTP responses have a same-origin fallback and stay out of the sitemap', async ({ request }, info) => {
  const origin = process.env.P1_CONFIGURED;
  const results = [];
  for (const [source, target] of forwarding) {
    for (const path of [source, source.slice(0, -1), `${source}index.html`]) {
      const first = await request.get(`${origin}${path}`, { maxRedirects: 0 });
      const response = path === source ? first : await request.get(`${origin}${path}`);
      if (first.status() !== 200) {
        expect(path).toBe(source.slice(0, -1));
        expect([301, 308]).toContain(first.status());
        expect(new URL(first.headers().location, origin).href).toBe(`${origin}${source}`);
      }
      expect(response.status(), path).toBe(200);
      expect(response.headers()['content-type']).toContain('text/html');
      const html = await response.text();
      expect(html).toContain(`http-equiv="refresh" content="0;url=${target}"`);
      expect(html).toContain(`<a href="${target}">`);
      if (source.includes('chatobd2')) {
        expect(html).toContain('name="robots" content="noindex,follow"');
        expect(html).not.toContain('rel="canonical"');
      } else {
        expect(html).toContain(`rel="canonical" href="${production}${target}"`);
      }
      results.push({ path, status: first.status(), location: first.headers().location, target });
    }
  }

  const robots = await (await request.get(`${origin}/robots.txt`)).text();
  expect(robots).not.toMatch(/^Disallow:\s*\/(build|design|work\/chatobd2)/m);
  expect(robots).toContain(`Sitemap: ${production}/sitemap-index.xml`);
  const sitemapIndex = await (await request.get(`${origin}/sitemap-index.xml`)).text();
  const xmlUrls = Array.from(sitemapIndex.matchAll(/<loc>([^<]+)<\/loc>/g), ([, url]) => url);
  expect(xmlUrls.length).toBeGreaterThan(0);
  const canonical = [];
  for (const url of xmlUrls) {
    const xml = await (await request.get(`${origin}${new URL(url).pathname}`)).text();
    canonical.push(...Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/g), ([, location]) => location));
  }
  const expected = ['/', '/about/', '/approach/', '/contact/', '/uses/', '/work/', ...slugs.map(slug => `/work/${slug}/`)];
  expect(canonical.sort()).toEqual(expected.map(path => `${production}${path}`).sort());
  for (const path of ['/build/never-published-case/', '/work/never-published-case/']) {
    expect((await request.get(`${origin}${path}`, { maxRedirects: 0 })).status()).toBe(404);
  }
  await info.attach('forwarding status and canonical sitemap', {
    body: JSON.stringify({ forwarding: results, canonical }, null, 2), contentType: 'application/json',
  });
});

test.describe('P2-05 browser forwarding', () => {
  test.use({ javaScriptEnabled: false });

  test('visits both legacy URL forms with JavaScript disabled', async ({ page }) => {
    const origin = process.env.P1_CONFIGURED;
    await page.route('**/*', route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
    for (const [source, target] of forwarding) {
      for (const path of [source, source.slice(0, -1)]) {
        await page.goto(`${origin}${path}`, { waitUntil: 'domcontentloaded' });
        await expect(page).toHaveURL(`${origin}${target}`);
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      }
    }
  });
});

test('P2-08 Smart Router serves a consistent 1200 × 630 share image', async ({ page, request }) => {
  const origin = process.env.P1_CONFIGURED;
  const asset = '/og/smart-router-routing.jpg';
  await page.route('**/*', route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
  await page.goto(`${origin}/work/smart-router/`);
  for (const selector of ['[property="og:image"]', '[property="og:image:secure_url"]', '[name="twitter:image"]']) {
    await expect(page.locator(`meta${selector}`)).toHaveAttribute('content', `${production}${asset}`);
  }
  await expect(page.locator('[property="og:image:width"]')).toHaveAttribute('content', '1200');
  await expect(page.locator('[property="og:image:height"]')).toHaveAttribute('content', '630');
  await expect(page.locator('[property="og:image:type"]')).toHaveAttribute('content', 'image/jpeg');
  await expect(page.locator('[property="og:image:alt"]')).toHaveAttribute('content', /decision panel/);
  const images = await page.locator('script[type="application/ld+json"]').evaluateAll(nodes => nodes
    .map(node => JSON.parse(node.textContent))
    .filter(schema => schema['@type'] === 'Article')
    .map(schema => schema.image.url));
  expect(images).toEqual([`${production}${asset}`]);
  const file = await request.get(`${origin}${asset}`);
  expect(file.status()).toBe(200);
  expect(file.headers()['content-type']).toContain('image/jpeg');
  expect(await page.evaluate(async path => {
    const image = new Image();
    image.src = path;
    await image.decode();
    return [image.naturalWidth, image.naturalHeight];
  }, asset)).toEqual([1200, 630]);
  expect((await request.get(`${origin}/og/smart-router.jpg`)).status()).toBe(200);
});

test('P2-10 Elmulator distinguishes Python, the Swift targets, and the optional bridge', async ({ page }) => {
  const origin = process.env.P1_CONFIGURED;
  await page.route('**/*', route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
  await page.goto(`${origin}/work/elmulator/#published-and-tested`);
  await expect(page.locator('#project-facts')).toContainText(/Python runtime dependencies\s*0/);
  await expect(page.locator('main')).toContainText('The Python package has no third-party runtime dependencies');
  await expect(page.locator('main')).toContainText('The optional ElmulatorCoreBluetoothMock bridge links it');
  await expect(page.getByRole('link', { name: 'Swift package manifest' }))
    .toHaveAttribute('href', 'https://github.com/qadanm/elmulator/blob/v0.3.3/Package.swift');
});
