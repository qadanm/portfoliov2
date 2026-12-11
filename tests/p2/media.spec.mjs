import { expect, test } from '@playwright/test';

const carSpotter = '/work/car-spotter/';
const films = [
  { device: 'iPhone', file: 'iphone', aspect: 6 / 13 },
  { device: 'iPad', file: 'ipad', aspect: 4 / 3 },
];

test.use({ viewport: { width: 412, height: 823 }, deviceScaleFactor: 1.75 });

test.beforeEach(async ({ context }) => {
  await context.route('**/*', route => new URL(route.request().url()).origin === process.env.P1_CONFIGURED
    ? route.continue()
    : route.abort());
});

function observeMedia(page) {
  const paths = [];
  page.on('request', request => paths.push(new URL(request.url()).pathname));
  return {
    answers: () => paths.filter(path => /\/carspotter-reveal-\d+\.webp$/.test(path)),
    fullPosters: () => paths.filter(path => /\/app-preview-(iphone|ipad)-poster\.jpg$/.test(path)),
    films: () => paths.filter(path => /\/app-preview-(iphone|ipad)-\d+\.mp4$/.test(path)),
  };
}

test('P2-06 prioritizes the Home clue and serves responsive VINly art', async ({ page, request }) => {
  const media = observeMedia(page);
  const origin = process.env.P1_CONFIGURED;
  await page.goto(`${origin}/`);
  const study = page.locator('.qh__sample');
  const clue = study.locator('.qh__photo');
  await expect(clue).toHaveAttribute('fetchpriority', 'high');
  await expect.poll(() => clue.evaluate(image => image.naturalWidth)).toBeGreaterThan(0);
  expect(media.answers()).toHaveLength(0);

  const answer = page.waitForResponse(response => /\/carspotter-reveal-\d+\.webp$/.test(response.url()));
  await study.locator('summary').click();
  expect((await answer).ok()).toBe(true);
  await expect(study.getByText('Toyota Camry')).toBeVisible();
  expect(media.answers()).toHaveLength(1);

  const poster = page.getByRole('img', { name: /^VINly portfolio poster/ });
  await poster.scrollIntoViewIfNeeded();
  await expect.poll(() => poster.evaluate(image => image.currentSrc)).toBe(`${origin}/images/vinly/poster-768.webp`);
  await expect.poll(() => poster.evaluate(image => image.naturalWidth)).toBeGreaterThan(0);
  const legacyPoster = await request.get(`${origin}/images/vinly/poster.webp`);
  const responsivePoster = await request.get(`${origin}/images/vinly/poster-768.webp`);
  expect((await responsivePoster.body()).length).toBeLessThan((await legacyPoster.body()).length);
});

test.describe('native controls without scripts', () => {
  test.use({ javaScriptEnabled: false });

  test('P2-06 Home reveal remains a keyboard disclosure in forced colors', async ({ page }) => {
    await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' });
    const media = observeMedia(page);
    await page.goto(`${process.env.P1_CONFIGURED}/`);
    const details = page.locator('.qh__disclosure');
    const summary = details.locator('summary');
    await expect(details).not.toHaveAttribute('open', '');
    expect(media.answers()).toHaveLength(0);

    const response = page.waitForResponse(item => /\/carspotter-reveal-\d+\.webp$/.test(item.url()));
    await summary.focus();
    await page.keyboard.press('Enter');
    expect((await response).ok()).toBe(true);
    await expect(details).toHaveAttribute('open', '');
    await expect(details.getByText('Toyota Camry')).toBeVisible();
    await expect.poll(() => page.locator('.qh__window').evaluate(element => getComputedStyle(element, '::after').backgroundImage))
      .toContain('carspotter-reveal-');
    await page.keyboard.press('Space');
    await expect(details).not.toHaveAttribute('open', '');
  });

  test('P2-07 lightweight posters, captions and playback survive JavaScript being disabled', async ({ page }) => {
    const media = observeMedia(page);
    await page.goto(`${process.env.P1_CONFIGURED}${carSpotter}#campaign`);
    for (const film of films) {
      const video = page.locator(`#campaign video[aria-label*="${film.device}"]`);
      await expect(video).toHaveAttribute('poster', new RegExp(`${film.file}-poster-small\\.webp$`));
      await expect(video).toHaveAttribute('preload', 'none');
      await expect(video).toHaveAttribute('controls', '');
      await expect(video.locator('track[kind="captions"][default]')).toHaveCount(1);
    }
    expect(media.fullPosters()).toHaveLength(0);
    expect(media.films()).toHaveLength(0);

    const phone = page.locator('#campaign video[aria-label*="iPhone"]');
    const response = page.waitForResponse(item => /\/app-preview-iphone-720\.mp4$/.test(item.url()), { timeout: 8_000 });
    await phone.scrollIntoViewIfNeeded();
    const { height } = await phone.boundingBox();
    await phone.click({ position: { x: 25, y: height - 46 } });
    expect((await response).ok()).toBe(true);
    await expect.poll(() => phone.evaluate(video => video.currentTime)).toBeGreaterThan(0);
  });
});

test('P2-07 full posters load near their frames with stable dimensions and no MP4 requests', async ({ page, request }) => {
  const media = observeMedia(page);
  const origin = process.env.P1_CONFIGURED;
  await page.goto(`${origin}${carSpotter}`);
  const previews = [];
  for (const { device, file, aspect } of films) {
    const video = page.locator(`#campaign video[aria-label*="${device}"]`);
    await expect(video).toHaveAttribute('poster', new RegExp(`${file}-poster-small\\.webp$`));
    const placeholder = await request.get(`${origin}/media/car-spotter/app-preview-${file}-poster-small.webp`);
    expect(placeholder.ok()).toBe(true);
    const before = await video.boundingBox();
    expect(before.y).toBeGreaterThan(823 + 300);
    expect(before.width / before.height).toBeCloseTo(aspect, 2);
    previews.push({ video, file, before, bytes: (await placeholder.body()).length });
  }
  expect(previews.reduce((sum, preview) => sum + preview.bytes, 0)).toBeLessThanOrEqual(16 * 1024);
  expect(media.fullPosters()).toHaveLength(0);
  expect(media.films()).toHaveLength(0);

  for (const { video, file, before } of previews) {
    await video.scrollIntoViewIfNeeded();
    await expect(video).toHaveAttribute('poster', new RegExp(`${file}-poster\\.jpg$`));
    const after = await video.boundingBox();
    expect(Math.abs(after.height - before.height)).toBeLessThan(1);
    expect(Math.abs(after.width - before.width)).toBeLessThan(1);
  }
  await expect.poll(media.fullPosters).toHaveLength(2);
  expect(media.films()).toHaveLength(0);
});

test('P2-07 posters upgrade on a direct chapter visit and after navigation', async ({ page }) => {
  const origin = process.env.P1_CONFIGURED;
  await page.goto(`${origin}${carSpotter}#campaign`);
  await expect(page.locator('#campaign video[aria-label*="iPhone"]')).toHaveAttribute('poster', /iphone-poster\.jpg$/);

  await page.getByRole('link', { name: 'All projects' }).first().click();
  await expect(page).toHaveURL(`${origin}/work/`);
  await page.locator('main a[href="/work/car-spotter/"]').click();
  await expect(page).toHaveURL(`${origin}${carSpotter}`);
  const phone = page.locator('#campaign video[aria-label*="iPhone"]');
  await expect(phone).toHaveAttribute('poster', /iphone-poster-small\.webp$/);
  await phone.scrollIntoViewIfNeeded();
  await expect(phone).toHaveAttribute('poster', /iphone-poster\.jpg$/);
});

test('P2-07 poster fallback remains when the observer is unavailable', async ({ page }) => {
  await page.addInitScript(() => { window.IntersectionObserver = undefined; });
  const media = observeMedia(page);
  await page.goto(`${process.env.P1_CONFIGURED}${carSpotter}#campaign`);
  for (const { device, file } of films) {
    const video = page.locator(`#campaign video[aria-label*="${device}"]`);
    await video.scrollIntoViewIfNeeded();
    await expect(video).toHaveAttribute('poster', new RegExp(`${file}-poster-small\\.webp$`));
    await expect(video).toHaveAttribute('controls', '');
  }
  expect(media.fullPosters()).toHaveLength(0);
  expect(media.films()).toHaveLength(0);
});
