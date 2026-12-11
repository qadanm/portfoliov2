import { expect, test } from '@playwright/test';

const elmulatorRun = 'https://github.com/qadanm/elmulator/actions/runs/47515922393';
const carSpotter = '/work/car-spotter/';

test.beforeEach(async ({ context }) => {
  await context.route('**/*', route => new URL(route.request().url()).origin === process.env.P1_CONFIGURED
    ? route.continue()
    : route.abort());
});

for (const reducedMotion of ['no-preference', 'reduce']) {
  test(`P1-02 and P1-04 show static Elmulator proof with motion ${reducedMotion}`, async ({ page, request }) => {
    await page.emulateMedia({ reducedMotion, colorScheme: reducedMotion === 'reduce' ? 'dark' : 'light' });
    await page.goto(`${process.env.P1_CONFIGURED}/work/elmulator/#ci-evidence`);
    const figure = page.locator('#ci-evidence');
    await expect(figure).toBeVisible();
    await expect(figure).toContainText('73 tests passed');
    await expect(figure).toContainText('December 5, 2026');
    await expect(figure).toContainText('f79d0ef');
    const runLink = figure.getByRole('link', { name: 'View the run on GitHub' });
    await expect(runLink).toHaveAttribute('href', elmulatorRun);
    await runLink.focus();
    await expect(runLink).toBeFocused();
    await page.evaluate(() => document.fonts.ready);
    const initial = await figure.screenshot();
    await expect.poll(() => figure.evaluate(element => element.getAnimations({ subtree: true }).length)).toBe(0);
    await page.waitForTimeout(1_100);
    expect(await figure.screenshot()).toEqual(initial);
    const svg = await request.get(`${process.env.P1_CONFIGURED}/images/elmulator/demo.svg`);
    expect(svg.ok()).toBe(true);
    const svgText = await svg.text();
    expect(svgText).not.toMatch(/<animate\w*\b|@keyframes|\banimation\s*:/i);
    expect(svgText).not.toMatch(/\b3 tests passed\b/i);
  });
}

test('P1-04 Elmulator proof and artwork work at direct and card entry points', async ({ page, request }) => {
  await page.setViewportSize({ width: 320, height: 844 });
  const origin = process.env.P1_CONFIGURED;
  for (const path of ['/', '/work/', '/work/financial-platforms/']) {
    await page.goto(`${origin}${path}`);
    const image = page.locator('img[src="/images/work-thumbs/elmulator.webp"]').first();
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate(element => element.naturalWidth)).toBeGreaterThan(0);
  }
  await page.goto(`${origin}/work/elmulator/#ci-evidence`);
  const social = await page.locator('meta[property="og:image"]').getAttribute('content');
  expect(new URL(social).pathname).toBe('/brand-system/open_graph/elmulator_light.png');
  const preview = await request.get(`${origin}${new URL(social).pathname}`);
  expect(preview.ok()).toBe(true);
  expect(preview.headers()['content-type']).toContain('image/png');
  await expect(page.locator('main')).not.toContainText(/\b3 tests passed\b|recorded CI run/i);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

for (const width of [390, 1440]) {
  test.describe(`CarSpotter screenshots at ${width}px`, () => {
    test.use({ viewport: { width, height: 900 }, deviceScaleFactor: width === 390 ? 1 : 2 });

    test('P1-03 copy matches the responsive screenshots', async ({ page, request }) => {
      const origin = process.env.P1_CONFIGURED;
      await page.goto(`${origin}${carSpotter}#loop`);
      const loop = page.locator('#loop');
      await expect(loop).toContainText(/Ram 1500 TRX round/);
      await expect(loop).toContainText(/separate Progress screen/);
      await expect(loop).not.toContainText('Toyota Camry');
      const views = [
        ['question', /headlight detail above four car choices/],
        ['reveal', /Ram 1500 TRX reveal, marked Spotted, with 100 points/],
        ['progress', /Progress screen: current rank, the last seven days and XP/],
      ];
      for (const [name, alt] of views) {
        const image = loop.getByRole('img', { name: alt });
        await image.scrollIntoViewIfNeeded();
        const variants = `/images/car-spotter/v1.4/iphone-${name}`;
        await expect.poll(() => image.evaluate(element => new URL(element.currentSrc).pathname))
          .toBe(`${variants}-${width === 390 ? 480 : 720}.webp`);
        await expect.poll(() => image.evaluate(element => element.naturalWidth)).toBeGreaterThan(0);
        const fullSize = `${variants}-720.webp`;
        await expect(image.locator('..')).toHaveAttribute('href', fullSize);
        expect((await request.get(`${origin}${fullSize}`)).ok()).toBe(true);
      }
      await expect(loop.getByRole('img', { name: views[0][1] })).not.toHaveAttribute('alt', /Ram|TRX/);
      await expect(loop.locator('figcaption').filter({ hasText: 'Progress: Daily Driver rank' })).toBeVisible();
    });
  });

  test(`P1-05 Smart Router matches the published manifest at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const url = `${process.env.P1_CONFIGURED}/work/smart-router/#installation-and-updates`;
    await page.goto(url);
    await expect(page).toHaveURL(url);
    await expect(page.getByRole('heading', { name: 'Installation and updates' })).toHaveAttribute('id', 'installation-and-updates');
    const main = page.locator('main');
    await expect(main).toContainText('declares @opencode/plugin 2.2.5 as a runtime dependency');
    await expect(main).toContainText('@qadanm/opencode-smart-router/allowance');
    await expect(main).toContainText('passed 822 tests across 75 files');
    await expect(main).toContainText('{ "plugin": ["@qadanm/opencode-smart-router"] }');
    await expect(main).not.toContainText(/759 tests|63 files|no runtime dependencies/i);
    await expect(main.getByRole('link', { name: '0.6.1 release run' })).toHaveAttribute('href', /42343333964$/);
    await expect(main.getByRole('link', { name: '0.6.1 npm package' })).toHaveAttribute('href', /opencode-smart-router\/0\.6\.1$/);
  });
}

const cuts = [
  { device: 'iPhone', file: 'iphone', revealAt: 7.5, score: '954 points', correct: '4 of 5', extras: 'Hyundai Tucson' },
  { device: 'iPad', file: 'ipad', revealAt: 7.8, score: '607 points', correct: '3 of 5' },
];

async function expectCaptionAt(video, seconds, text) {
  await video.evaluate((element, time) => { element.currentTime = time; }, seconds);
  await expect.poll(() => video.evaluate(element => !element.seeking && element.readyState >= 2)).toBe(true);
  await expect.poll(() => video.evaluate(element => Array.from(element.textTracks[0].activeCues ?? [], cue => cue.text).join('\n')))
    .toMatch(text);
}

test('P1-06 selects separate captions and defers both videos', async ({ page, request }) => {
  const videosRequested = [];
  page.on('request', req => {
    if (req.url().match(/\/media\/car-spotter\/app-preview-.*\.mp4$/)) videosRequested.push(req.url());
  });
  const origin = process.env.P1_CONFIGURED;
  await page.goto(`${origin}${carSpotter}#campaign`);
  const campaign = page.locator('#campaign');
  await expect(campaign.locator('video')).toHaveCount(2);

  for (const cut of cuts) {
    const video = campaign.locator(`video[aria-label*="${cut.device}"]`);
    await video.scrollIntoViewIfNeeded();
    await expect(video).toHaveAttribute('preload', 'none');
    await expect(video).toHaveAttribute('controls', '');
    await expect(video).not.toHaveAttribute('autoplay');
    await expect(video).toHaveAttribute('poster', new RegExp(`${cut.file}-poster\\.jpg$`));
    const track = video.locator('track[kind="captions"][srclang="en"][label="English"]');
    const captionPath = `/media/car-spotter/app-preview-${cut.file}.vtt`;
    await expect(track).toHaveAttribute('src', captionPath);
    await expect(track).toHaveAttribute('default', '');
    await expect.poll(() => video.evaluate(element => element.textTracks[0].mode)).toBe('showing');
    const captions = await request.get(`${origin}${captionPath}`);
    expect(captions.ok()).toBe(true);
    expect(captions.headers()['content-type']).toContain('text/vtt');
    expect(await captions.text()).toMatch(/^WEBVTT\s/);

    const summary = campaign.locator('summary').filter({ hasText: `Read the ${cut.device} preview description` });
    await summary.focus();
    await page.keyboard.press('Enter');
    const description = summary.locator('..');
    await expect(description).toHaveAttribute('open', '');
    await expect(description).toContainText('Ford F-150');
    await expect(description).toContainText(cut.correct);
    await expect(description).toContainText(cut.score);
    if (cut.extras) await expect(description).toContainText(cut.extras);
  }
  expect(videosRequested).toEqual([]);

  for (const cut of cuts) {
    const video = campaign.locator(`video[aria-label*="${cut.device}"]`);
    await video.evaluate(element => {
      element.muted = true;
      element.load();
    });
    await expect.poll(() => video.evaluate(element => element.querySelector('track').readyState)).toBe(2);
    await expect.poll(() => video.evaluate(element => element.readyState)).toBeGreaterThanOrEqual(1);
    const { cues, duration } = await video.evaluate(element => ({
      cues: Array.from(element.textTracks[0].cues, cue => [cue.startTime, cue.endTime]), duration: element.duration,
    }));
    expect(cues.length).toBeGreaterThan(10);
    let end = 0;
    for (const [start, stop] of cues) {
      expect(start).toBeGreaterThanOrEqual(end);
      expect(stop).toBeGreaterThan(start);
      expect(stop).toBeLessThanOrEqual(duration);
      end = stop;
    }
    await expectCaptionAt(video, cut.revealAt, /Lock click, reveal swoosh[\s\S]*Correct-answer chime/);
    await expectCaptionAt(video, 12.6, cut.extras ? /Combo chime/ : /Result flourish/);
  }
  expect(videosRequested.some(url => url.includes('iphone-720.mp4'))).toBe(true);
  expect(videosRequested.some(url => url.includes('ipad-960.mp4'))).toBe(true);

  const phone = campaign.locator('video[aria-label*="iPhone"]');
  const tablet = campaign.locator('video[aria-label*="iPad"]');
  await phone.evaluate(element => element.play());
  await expect.poll(() => phone.evaluate(element => element.paused)).toBe(false);
  await tablet.evaluate(element => element.play());
  await expect.poll(() => phone.evaluate(element => element.paused)).toBe(true);
  await expect.poll(() => tablet.evaluate(element => element.paused)).toBe(false);
});

test.describe('public evidence without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('P1-02 and P1-06 Elmulator proof and CarSpotter descriptions stay readable', async ({ page }) => {
    const origin = process.env.P1_CONFIGURED;
    await page.goto(`${origin}/work/elmulator/#ci-evidence`);
    await expect(page.locator('#ci-evidence')).toContainText('73 tests passed');
    await expect(page.getByRole('link', { name: 'View the run on GitHub' })).toHaveAttribute('href', elmulatorRun);
    await page.goto(`${origin}${carSpotter}#campaign`);
    for (const { device, score } of cuts) {
      const summary = page.locator('#campaign summary').filter({ hasText: `Read the ${device} preview description` });
      await summary.click();
      await expect(summary.locator('..')).toHaveAttribute('open', '');
      await expect(summary.locator('..')).toContainText(score);
      const video = page.locator(`#campaign video[aria-label*="${device}"]`);
      await expect(video).toHaveAttribute('controls', '');
      await expect(video.locator('track[kind="captions"]')).toHaveCount(1);
    }
  });
});
