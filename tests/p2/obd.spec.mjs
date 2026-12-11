import { expect, test } from '@playwright/test';

const project = '/work/obd-reader/';
const canonical = `https://qadan.co${project}`;
const social = 'https://qadan.co/og/obd-reader.jpg';
const retired = /chatobd[- ]?2|the only obd app|38,000-token/i;

test.beforeEach(async ({ context }) => {
  await context.route('**/*', route => new URL(route.request().url()).origin === process.env.P1_CONFIGURED
    ? route.continue()
    : route.abort());
});

test('P2-11 all portfolio entry points show OBD Reader instead of the retired project', async ({ page }) => {
  const origin = process.env.P1_CONFIGURED;
  for (const path of ['/', '/work/', '/about/', '/approach/']) {
    const response = await page.goto(origin + path);
    expect(response.status()).toBe(200);
    const link = page.getByRole('link', { name: /OBD Reader/i }).first();
    await expect(link).toHaveAttribute('href', project);
    await expect(page.getByRole('main')).not.toContainText(retired);
    if (path === '/' || path === '/work/') await expect(link).toContainText('In development');
    if (path === '/') await expect(link).toHaveAccessibleName(/In development OBD Reader/);
  }

  await page.goto(`${origin}/uses/`);
  await expect(page.getByRole('main')).toContainText('OBD Reader');
  await expect(page.getByRole('main')).not.toContainText(retired);

  await page.goto(`${origin}/work/vinly/`);
  const next = page.locator('.cs__next');
  await expect(next).toHaveAttribute('href', project);
  await expect(next).toContainText('OBD Reader');
});

for (const width of [390, 1440]) {
  test(`P2-11 at ${width}px, the case shows the real scan evidence and its scope`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`${process.env.P1_CONFIGURED}${project}#scan-coverage`);
    await expect(page.getByRole('heading', { name: 'OBD Reader', level: 1 })).toBeVisible();
    await expect(page.locator('.cs__header')).toContainText('In development');
    await expect(page.locator('.cs__header')).toContainText('compatible Bluetooth Low Energy OBD-II adapter');
    await expect(page.getByRole('main')).not.toContainText(retired);
    await expect(page.getByRole('main').locator('[href*="apps.apple.com"], [href*="obd2-ios-swiftui"]')).toHaveCount(0);

    const cover = page.locator('.cs__cover img');
    await expect.poll(() => cover.evaluate(element => new URL(element.currentSrc).pathname)).toBe(
      `/images/obd-reader/poster-${width === 390 ? 'mobile' : 'wide'}.webp`,
    );
    const proofs = [
      ['scan-coverage', /stored P0420 from control unit 0x7E8/, 'went unanswered'],
      ['live-readings', /812 and 950 rpm from two control units/, 'receipt time'],
      ['ipad-report', /five of six code checks answered/, 'Five of six code checks answered'],
    ];
    for (const [id, alt, observation] of proofs) {
      await expect(page.locator(`#${id}`)).toBeVisible();
      const image = page.getByRole('img', { name: alt });
      await image.scrollIntoViewIfNeeded();
      await expect.poll(() => image.evaluate(element => element.naturalWidth)).toBeGreaterThan(0);
      const caption = image.locator('xpath=ancestor::figure').locator('figcaption');
      await expect(caption).toContainText('Simulator capture · synthetic data');
      await expect(caption).toContainText(observation);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}

test('P2-11 the case has an indexable canonical and a correctly declared share card', async ({ page, request }) => {
  const origin = process.env.P1_CONFIGURED;
  await page.goto(`${origin}${project}`);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', canonical);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /^index,/);
  for (const selector of ['meta[property="og:image"]', 'meta[property="og:image:secure_url"]', 'meta[name="twitter:image"]']) {
    await expect(page.locator(selector)).toHaveAttribute('content', social);
  }
  await expect(page.locator('meta[property="og:image:width"]')).toHaveAttribute('content', '1200');
  await expect(page.locator('meta[property="og:image:height"]')).toHaveAttribute('content', '630');
  await expect(page.locator('meta[property="og:image:type"]')).toHaveAttribute('content', 'image/jpeg');
  const article = await page.locator('script[type="application/ld+json"]').evaluateAll(scripts =>
    scripts.map(script => JSON.parse(script.textContent)).find(json => json['@type'] === 'Article'),
  );
  expect(article).toMatchObject({ headline: 'OBD Reader', url: canonical, image: { url: social } });

  const imagePath = new URL(social).pathname;
  const imageResponse = await request.get(`${origin}${imagePath}`);
  expect(imageResponse.ok()).toBe(true);
  expect(imageResponse.headers()['content-type']).toContain('image/jpeg');
  const dimensions = await page.evaluate(async src => {
    const image = new Image();
    image.src = src;
    await image.decode();
    return [image.naturalWidth, image.naturalHeight];
  }, imagePath);
  expect(dimensions).toEqual([1200, 630]);
});
