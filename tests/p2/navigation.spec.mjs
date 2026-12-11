import { expect, test } from '@playwright/test';

const caseActions = {
  'permit-path': /^https:\/\/apps\.apple\.com\/.*id6832799332$/,
  'car-spotter': /^https:\/\/apps\.apple\.com\/.*id6777868215$/,
  vinly: /^https:\/\/apps\.apple\.com\/.*id6774041303$/,
  vinplain: 'https://www.npmjs.com/package/vinplain',
  'smart-router': 'https://www.npmjs.com/package/@qadanm/opencode-smart-router',
  elmulator: 'https://github.com/qadanm/elmulator',
};

const galleryChapters = {
  'magtek-platform': ['product-pages', 'magensa'],
  'financial-platforms': ['institution-websites'],
  vinly: ['vin-safety-record', 'comparison', 'free-report', 'vin-lookup-web'],
  elmulator: ['bluetooth-tests', 'scenario-surfaces', 'ci-evidence'],
  'obd-reader': ['scan-coverage', 'live-readings', 'ipad-report'],
};

test.beforeEach(async ({ context, page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await context.route('**/*', route => new URL(route.request().url()).origin === process.env.P1_CONFIGURED
    ? route.continue()
    : route.abort());
});

async function expectHeaderClear(page, target) {
  await expect(target).toBeInViewport();
  await expect.poll(async () => {
    const header = await page.locator('#site-header').boundingBox();
    const box = await target.boundingBox();
    return box && header ? box.y >= header.y + header.height - 1 : false;
  }).toBe(true);
}

async function interceptHeaderModule(page, intercept) {
  await page.route('**/_astro/*.js', async route => {
    const response = await route.fetch();
    const script = await response.text();
    if (script.includes('__qadanHeaderBound') && script.includes('showModal')) {
      await intercept(route, response);
      return;
    }
    await route.fulfill({ response });
  });
}

for (const width of [390, 1440]) {
  test.describe(`entry at ${width}px`, () => {
    const mobile = width === 390;
    test.use({ viewport: { width, height: mobile ? 844 : 900 }, hasTouch: mobile });

    test('P2-01 reaches platform work directly from Home', async ({ page }) => {
      const origin = process.env.P1_CONFIGURED;
      await page.goto(`${origin}/`);
      const hero = page.locator('.qh__actions');
      const action = hero.getByRole('link', { name: 'Platform work' });
      await expect(action).toBeInViewport({ ratio: 1 });
      await expect(hero.getByRole('link', { name: 'See my work' })).toHaveAttribute('href', '/work/');
      await expect(hero.getByRole('link', { name: 'How I work' })).toHaveAttribute('href', '/approach/');
      if (mobile) {
        await action.tap();
      } else {
        await action.focus();
        await page.keyboard.press('Enter');
      }
      await expect(page).toHaveURL(`${origin}/work/#platform`);
      const platform = page.locator('#platform');
      await expectHeaderClear(page, platform.getByRole('heading', { name: 'Platform work' }));
      await expect(platform.locator('a[href="/work/magtek-platform/"]')).toBeInViewport();
      await expect(platform.locator('a[href="/work/financial-platforms/"]')).toBeInViewport();
    });

    test('P2-02 places one project action in the opening case header', async ({ page }) => {
      const origin = process.env.P1_CONFIGURED;
      for (const [slug, href] of Object.entries(caseActions)) {
        await test.step(slug, async () => {
          await page.goto(`${origin}/work/${slug}/`);
          const action = page.locator('.cs__header .cs__primary-action a');
          await expect(action).toHaveCount(1);
          await expect(action).toHaveAttribute('href', href);
          await expect(action).toBeInViewport({ ratio: 1 });
          const destination = await action.getAttribute('href');
          const repeated = await page.locator('.cs__links a').evaluateAll((links, url) => links.some(link => link.href === url), destination);
          expect(repeated).toBe(false);
          await page.locator('.cs__back').focus();
          await page.keyboard.press('Tab');
          await expect(action).toBeFocused();
        });
      }
      await page.goto(`${origin}/work/vinplain/`);
      await expect(page.locator('.cs__links a[href="https://github.com/qadanm/vinplain"]')).toBeVisible();
      await page.goto(`${origin}/work/permit-path/`);
      await expect(page.locator('.cs__download a[href*="id6832799332"]')).toBeVisible();
    });

    test('P2-03 MagTek attributes the Razor contribution in the opening view', async ({ page }) => {
      await page.goto(`${process.env.P1_CONFIGURED}/work/magtek-platform/`);
      const contribution = page.locator('.cs__header .cs__summary');
      await expect(contribution).toBeInViewport({ ratio: 1 });
      await expect(contribution).toContainText('I built more than 100 shared Razor partials');
      await expect(contribution).toContainText('about 30 pages');
      await expect(page.locator('.cs__header')).not.toContainText(/\$11 billion|99\.9%/);
      await expect(page.locator('.cs__prose')).toContainText('MagTek reports $11 billion');
    });

    for (const [slug, ids] of Object.entries(galleryChapters)) {
      test(`P2-09 ${slug} evidence is linked in document order and jumps below the header`, async ({ page }) => {
        const url = `${process.env.P1_CONFIGURED}/work/${slug}/`;
        await page.goto(url);
        const contents = page.locator('#case-contents');
        if (mobile) {
          await contents.focus();
          await page.keyboard.press('Enter');
        }
        const currentNav = page.getByRole('navigation', { name: 'Case study sections' });
        const allNavs = page.locator('nav[aria-label="Case study sections"]');
        const [desktopLinks, mobileLinks] = await allNavs.evaluateAll(navs => navs.map(nav => Array.from(nav.querySelectorAll('a'), link => link.hash)));
        expect(desktopLinks).toEqual(mobileLinks);
        expect(desktopLinks.filter(hash => ids.includes(hash.slice(1)))).toEqual(ids.map(id => `#${id}`));
        for (const id of ids) {
          const target = page.locator(`#${id}`);
          await expect(target).toHaveCount(1);
          const link = currentNav.locator(`a[href="#${id}"]`);
          await link.focus();
          await page.keyboard.press('Enter');
          await expect(page).toHaveURL(`${url}#${id}`);
          await expectHeaderClear(page, target);
        }
        const lastTarget = page.locator(`#${ids.at(-1)}`);
        await page.reload();
        await expectHeaderClear(page, lastTarget);
        if (mobile) {
          const returnLink = page.getByRole('link', { name: 'Back to contents', exact: true }).last();
          await returnLink.focus();
          const beforeReturn = await page.evaluate(() => scrollY);
          await page.keyboard.press('Enter');
          await expect(page).toHaveURL(`${url}#case-contents`);
          await expectHeaderClear(page, contents);
          await expect(contents).toBeFocused();
          await page.goBack();
          await expect(page).toHaveURL(`${url}#${ids.at(-1)}`);
          await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(beforeReturn, 0);
          await expect(returnLink).toBeInViewport();
        }
      });
    }
  });
}

test.describe('without JavaScript', () => {
  test.use({ viewport: { width: 320, height: 844 }, javaScriptEnabled: false });

  test('P2-09 Contents and return links work without JavaScript', async ({ page }) => {
    const url = `${process.env.P1_CONFIGURED}/work/magtek-platform/`;
    await page.goto(`${url}#magensa`);
    const magensa = page.locator('#magensa');
    await expect(magensa).toBeInViewport();
    await magensa.getByRole('link', { name: 'Back to contents' }).click();
    const contents = page.locator('#case-contents');
    await expect(contents).toBeFocused();
    await page.keyboard.press('Enter');
    await page.getByRole('navigation', { name: 'Case study sections' }).getByRole('link', { name: 'Product pages' }).click();
    await expect(page).toHaveURL(`${url}#product-pages`);
    await expect(page.locator('#product-pages')).toBeInViewport();
  });

  test('P2-12 the initial header links work without JavaScript', async ({ page }) => {
    await expectFallbackPaths(page);
  });
});

async function expectFallbackPaths(page) {
  const origin = process.env.P1_CONFIGURED;
  await page.goto(`${origin}/`);
  const header = page.getByRole('banner');
  const nav = header.getByRole('navigation', { name: 'Primary navigation' });
  await expect(nav.getByRole('link')).toHaveCount(4);
  await expect(header.getByRole('button', { name: 'Open menu' })).toHaveCount(0);
  await expect(header.getByRole('button', { name: /theme/i })).toHaveCount(0);
  await nav.getByRole('link', { name: 'Work' }).click();
  await expect(page).toHaveURL(`${origin}/work/`);
  await expect(nav.getByRole('link', { name: 'Work' })).toHaveAttribute('aria-current', 'page');
  await nav.getByRole('link', { name: 'Contact' }).click();
  await expect(page).toHaveURL(`${origin}/contact/`);
  await expect(nav.getByRole('link', { name: 'Contact' })).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('heading', { name: 'Contact', exact: true })).toBeInViewport();
}

for (const width of [320, 390]) {
  test(`P2-12 the ${width}px header stays useful when its module fails`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    let failedRequests = 0;
    await interceptHeaderModule(page, async route => {
      failedRequests++;
      await route.abort('failed');
    });
    await expectFallbackPaths(page);
    expect(failedRequests).toBeGreaterThan(0);
  });
}

test('P2-12 gives the fallback focus priority on delayed initialization', async ({ page }) => {
  const origin = process.env.P1_CONFIGURED;
  await page.setViewportSize({ width: 320, height: 844 });
  let releaseModule;
  const waiting = new Promise(resolve => { releaseModule = resolve; });
  await interceptHeaderModule(page, async (route, response) => {
    await waiting;
    await route.fulfill({ response });
  });
  try {
    await page.goto(`${origin}/`, { waitUntil: 'commit' });
    const fallback = page.locator('.nav-fallback');
    const contact = fallback.getByRole('link', { name: 'Contact' });
    await expect(contact).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    const contentPositions = () => page.evaluate(() => [
      document.getElementById('main-content').getBoundingClientRect().top + scrollY,
      document.querySelector('main h1').getBoundingClientRect().top + scrollY,
    ]);
    const initialPositions = await contentPositions();
    await contact.focus();
    releaseModule();
    await expect(page.locator('#site-header')).toHaveAttribute('data-theme-ready', '');
    await expect(contact).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'Open menu' })).toBeVisible();
    await expect(fallback).toBeHidden();
    expect(await contentPositions()).toEqual(initialPositions);
  } finally {
    releaseModule();
  }
});

test('P2-12 falls back when dialog support is unavailable', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => { HTMLDialogElement.prototype.showModal = undefined; });
  await expectFallbackPaths(page);
  await expect(page.locator('#site-header')).toHaveAttribute('data-theme-ready', '');
  await expect(page.locator('dialog#mobile-nav')).toBeHidden();
});

test.describe('enhanced mobile menu', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  test('P2-12 opens by touch and keyboard, closes, restores focus, and follows navigation', async ({ page }) => {
    const origin = process.env.P1_CONFIGURED;
    await page.goto(`${origin}/`);
    const toggle = page.getByRole('button', { name: 'Open menu' });
    const dialog = page.getByRole('dialog', { name: 'Site navigation' });
    const close = dialog.getByRole('button', { name: 'Close menu' });
    await expect(page.locator('.nav-fallback')).toBeHidden();
    await toggle.tap();
    await expect(dialog).toBeVisible();
    await expect(close).toBeFocused();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(toggle).toBeFocused();
    await page.keyboard.press('Enter');
    await close.click();
    await expect(toggle).toBeFocused();
    await page.keyboard.press('Enter');
    await dialog.getByRole('link', { name: 'Work' }).tap();
    await expect(page).toHaveURL(`${origin}/work/`);
    await expect(dialog).toBeHidden();
    await toggle.tap();
    await expect(dialog.getByRole('link', { name: 'Work' })).toHaveAttribute('aria-current', 'page');
    await page.setViewportSize({ width: 640, height: 844 });
    await expect(dialog).toBeHidden();
    await expect(page.locator('.nav-desktop a[href="/work/"]')).toBeFocused();
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goBack();
    await expect(page).toHaveURL(`${origin}/`);
    await toggle.tap();
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('link', { name: 'Work' })).not.toHaveAttribute('aria-current', 'page');
  });
});
