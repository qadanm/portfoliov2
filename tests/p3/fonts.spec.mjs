import { expect, test } from '@playwright/test';

function measureHero(page) {
  return page.evaluate(async () => {
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));

    const lead = document.querySelector('.qh__lead');
    const { fontFamily, fontSize, maxWidth } = getComputedStyle(lead);
    const localRules = Array.from(document.styleSheets)
      .filter(sheet => !sheet.href || new URL(sheet.href).origin === location.origin)
      .flatMap(sheet => Array.from(sheet.cssRules));
    const fallbackRule = localRules.find(rule => rule instanceof CSSFontFaceRule
      && rule.style.fontFamily.replace(/["']/g, '') === 'Inter Lead Fallback');
    const descriptors = ['size-adjust', 'ascent-override', 'descent-override', 'line-gap-override'];
    const fallbackMetrics = Object.fromEntries(descriptors.map(name => [name, fallbackRule?.style.getPropertyValue(name)]));
    const boxes = ['.qh__title', '.qh__lead', '.qh__actions', '.qh__proof'].map(selector => {
      const { x, y, width, height } = document.querySelector(selector).getBoundingClientRect();
      return { x, y, width, height };
    });
    const words = [];
    const walker = document.createTreeWalker(lead, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      for (const match of node.textContent.matchAll(/\S+/g)) {
        const range = document.createRange();
        range.setStart(node, match.index);
        range.setEnd(node, match.index + match[0].length);
        const top = range.getBoundingClientRect().top;
        words.push({ text: match[0], top });
      }
    }

    return {
      fontFamily,
      fallbackMetrics,
      measure: parseFloat(maxWidth) / parseFloat(fontSize),
      boxes,
      words,
      clipped: lead.scrollHeight > lead.clientHeight + 1 || lead.scrollWidth > lead.clientWidth + 1,
      overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    };
  });
}

for (const width of [320, 390, 412, 768, 1440]) {
  test(`P3-02 Home stays readable at ${width}px when its font stylesheet fails`, async ({ page }) => {
    const origin = process.env.P1_CONFIGURED;
    let failStylesheet;
    const held = new Promise(resolve => { failStylesheet = resolve; });
    let stylesheetRequests = 0;
    const fontBinaryRequests = [];

    await page.route('**/*', async route => {
      const url = new URL(route.request().url());
      if (url.origin === origin) return route.continue();
      if (url.hostname === 'fonts.googleapis.com' && url.pathname === '/css2') {
        stylesheetRequests++;
        await held;
      }
      if (route.request().resourceType() === 'font') fontBinaryRequests.push(url.href);
      return route.abort();
    });

    try {
      await page.setViewportSize({ width, height: 823 });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(`${origin}/`, { waitUntil: 'commit' });
      await expect.poll(() => stylesheetRequests).toBeGreaterThan(0);

      const hero = page.locator('.qh');
      const lead = hero.locator('.qh__lead');
      await expect(hero.getByRole('heading', { level: 1 })).toBeVisible();
      await expect(lead).toBeVisible();
      await expect(lead.getByRole('link', { name: 'MagTek' })).toBeVisible();
      await expect(hero.getByRole('link', { name: 'See my work' })).toBeVisible();
      await expect(hero.getByRole('link', { name: 'Platform work' })).toBeVisible();
      await expect.poll(() => hero.locator('.qh__photo').evaluate(image => image.naturalWidth)).toBeGreaterThan(0);

      const before = await measureHero(page);
      expect(before.fontFamily).toMatch(/^Inter, ["']Inter Lead Fallback["'], system-ui, sans-serif$/);
      expect(before.fallbackMetrics).toEqual({
        'size-adjust': '106%',
        'ascent-override': '91.39%',
        'descent-override': '22.76%',
        'line-gap-override': '0%',
      });
      expect(before.measure).toBeCloseTo(26.5);
      expect(before.words.length).toBeGreaterThan(0);
      expect(before.clipped).toBe(false);
      expect(before.overflow).toBe(false);

      const failedRequest = page.waitForEvent('requestfailed', {
        predicate: request => new URL(request.url()).hostname === 'fonts.googleapis.com',
      });
      failStylesheet();
      await failedRequest;
      await page.waitForLoadState('load');

      const after = await measureHero(page);
      expect(fontBinaryRequests).toHaveLength(0);
      expect(after).toEqual(before);
    } finally {
      failStylesheet();
    }
  });
}
