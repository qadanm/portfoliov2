import { expect, test } from '@playwright/test';
import { contactKey } from './preview.mjs';

const endpoint = 'https://api.web3forms.com/submit';
const formSelector = 'form[data-contact-form]';
const synthetic = { name: 'Test Visitor', email: 'visitor@example.test', message: 'A synthetic test message.' };

const contact = (origin = process.env.P1_CONFIGURED) => `${origin}/contact/`;
const respond = (route, success, status = 200) => route.fulfill({ status, json: { success } });

test.beforeEach(async ({ context }) => {
  // A test must register its own mock to receive provider traffic. All external traffic stays local.
  await context.route('**/*', route => {
    const origin = new URL(route.request().url()).origin;
    return [process.env.P1_CONFIGURED, process.env.P1_UNCONFIGURED].includes(origin)
      ? route.continue()
      : route.abort();
  });
});

async function fillForm(page) {
  await page.getByLabel('Your name').fill(synthetic.name);
  await page.getByLabel('Email address', { exact: true }).fill(synthetic.email);
  await page.getByLabel('Message', { exact: true }).fill(synthetic.message);
}

for (const state of ['no JavaScript', 'failed contact module', 'empty contact key']) {
  test(`P1-01 leaves email available with ${state}`, async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: state !== 'no JavaScript' });
    try {
      const page = await context.newPage();
      const url = contact(state === 'empty contact key' ? process.env.P1_UNCONFIGURED : undefined);
      const requests = [];
      const blockedModules = [];
      page.on('request', request => {
        if (request.isNavigationRequest() || request.url() === endpoint) {
          requests.push([request.method(), request.url()]);
        }
      });
      await page.route('**/*', async route => {
        const request = route.request();
        if (new URL(request.url()).origin !== new URL(url).origin) return route.abort();
        if (state === 'failed contact module' && request.resourceType() === 'script') {
          const response = await route.fetch();
          if ((await response.text()).includes(endpoint)) {
            blockedModules.push(request.url());
            return route.abort('failed');
          }
          return route.fulfill({ response });
        }
        return route.continue();
      });

      await page.goto(url);
      if (state === 'failed contact module') expect(blockedModules).toHaveLength(1);
      await expect(page.locator('[data-cf-fallback] a[href="mailto:moe@qadan.co"]')).toBeVisible();
      await expect(page.locator(formSelector)).toHaveCount(0);
      await expect(page.getByRole('button', { name: 'Send message' })).toHaveCount(0);
      await expect(page.getByLabel('Your name')).toHaveCount(0);
      await page.locator('body').click({ position: { x: 4, y: 4 } });
      await page.keyboard.press('Enter');
      await expect(page).toHaveURL(url);
      expect(requests).toEqual([['GET', url]]);
    } finally {
      await context.close();
    }
  });
}

test('P1-01 validates fields and ignores the honeypot', async ({ page }) => {
  let requests = 0;
  await page.route(endpoint, route => {
    requests++;
    return route.abort();
  });
  await page.goto(contact());
  await expect(page.locator(formSelector)).toHaveAttribute('method', 'post');
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.getByLabel('Your name')).toBeFocused();
  await page.getByLabel('Your name').fill(synthetic.name);
  await page.getByLabel('Email address', { exact: true }).fill('invalid');
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.getByLabel('Email address', { exact: true })).toBeFocused();
  await fillForm(page);
  const message = page.getByLabel('Message', { exact: true });
  await message.clear();
  await message.pressSequentially('Short');
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(message).toBeFocused();
  await message.fill(synthetic.message);
  await page.locator('[name=botcheck]').evaluate(input => { input.checked = true; });
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page).toHaveURL(contact());
  expect(requests).toBe(0);
});

test('P1-01 Enter sends one POST and focuses success once', async ({ page }) => {
  const submissions = [];
  let releaseResponse;
  const pending = new Promise(resolve => { releaseResponse = resolve; });
  await page.route(endpoint, async route => {
    const request = route.request();
    submissions.push({ method: request.method(), body: request.postDataJSON() });
    await pending;
    await respond(route, true);
  });
  await page.addInitScript(() => {
    window.contactEvents = [];
    window.plausible = (name, options) => window.contactEvents.push({ name, props: options?.props });
  });

  try {
    await page.goto(contact());
    await fillForm(page);
    await page.getByLabel('Email address', { exact: true }).press('Enter');
    await expect(page.getByRole('button', { name: 'Sending…' })).toBeDisabled();
    await expect(page.getByRole('button', { name: 'Sending…' })).toHaveAttribute('aria-busy', 'true');
    await page.getByLabel('Email address', { exact: true }).press('Enter');
    await page.evaluate(() => document.dispatchEvent(new Event('astro:page-load')));
    await expect(page.locator(formSelector)).toHaveCount(1);
    await expect.poll(() => submissions.length).toBe(1);
  } finally {
    releaseResponse();
  }

  const success = page.getByRole('status').filter({ hasText: 'Message sent' });
  await expect(success).toBeFocused();
  await page.evaluate(() => document.dispatchEvent(new Event('astro:page-load')));
  await expect(success).toHaveCount(1);
  await expect(page.locator(formSelector)).toHaveCount(0);
  await expect(page).toHaveURL(contact());
  expect(submissions).toHaveLength(1);
  expect(submissions[0]).toEqual({ method: 'POST', body: expect.objectContaining({ access_key: contactKey, ...synthetic }) });
  const events = await page.evaluate(() => window.contactEvents.filter(event => event.name.startsWith('form_submit_')));
  expect(events).toEqual(['attempt', 'success'].map(name => ({ name: `form_submit_${name}`, props: { form: 'contact-form-full' } })));

  await page.locator('header a[href="/work/"]:visible').first().click();
  await expect(page).toHaveURL(`${process.env.P1_CONFIGURED}/work/`);
  await page.locator('header a[href="/contact/"]:visible').first().click();
  await expect(page).toHaveURL(contact());
  await expect(page.locator(formSelector)).toHaveCount(1);
  await expect(page.getByLabel('Your name')).toHaveValue('');
});

for (const [failure, fail] of [
  ['provider rejection', route => respond(route, false)],
  ['HTTP failure', route => respond(route, true, 503)],
  ['network error', route => route.abort('failed')],
]) {
  test(`P1-01 announces ${failure}, preserves the draft, and allows retry`, async ({ page }) => {
    let attempts = 0;
    await page.route(endpoint, route => ++attempts === 1 ? fail(route) : respond(route, true));
    await page.goto(contact());
    await fillForm(page);
    const submit = page.getByRole('button', { name: 'Send message' });
    await submit.click();
    const status = page.locator('[data-cf-status]');
    await expect(status).toHaveAttribute('aria-live', 'polite');
    await expect(status).toHaveAttribute('aria-atomic', 'true');
    await expect(status).toContainText('Your message could not be sent');
    await expect(status.getByRole('link')).toHaveAttribute('href', 'mailto:moe@qadan.co');
    await expect(submit).toBeEnabled();
    await expect(page.getByLabel('Your name')).toHaveValue(synthetic.name);
    await expect(page.getByLabel('Email address', { exact: true })).toHaveValue(synthetic.email);
    await expect(page.getByLabel('Message', { exact: true })).toHaveValue(synthetic.message);
    await expect(page).toHaveURL(contact());
    await submit.click();
    await expect(page.getByRole('status').filter({ hasText: 'Message sent' })).toBeFocused();
    expect(attempts).toBe(2);
  });
}
