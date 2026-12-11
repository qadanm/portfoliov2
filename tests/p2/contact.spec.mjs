import { expect, test } from '@playwright/test';

const provider = 'https://api.web3forms.com/submit';
const draft = { name: 'Test Visitor', email: 'visitor@example.test', message: 'A synthetic test message.' };

for (const stage of ['headers', 'body']) {
  test(`P2-04 recovers when the provider stalls at ${stage}`, async ({ context, page }) => {
    const origin = process.env.P1_CONFIGURED;
    const url = `${origin}/contact/`;
    const forwarded = [];
    await context.route('**/*', route => new URL(route.request().url()).origin === origin
      ? route.continue()
      : route.abort());
    let releaseRetry;
    const retryResponse = new Promise(resolve => { releaseRetry = resolve; });
    await page.route(provider, async route => {
      forwarded.push({ method: route.request().method(), data: route.request().postDataJSON() });
      await retryResponse;
      await route.fulfill({ json: { success: true } });
    });

    await page.addInitScript(({ provider, stage }) => {
      const fetchReal = window.fetch.bind(window);
      const state = { attempts: 0, signal: undefined, finish: undefined, bodyStarted: false, events: [] };
      window.p2Contact = state;
      window.plausible = (name, options) => state.events.push({ name, props: options?.props });
      window.fetch = (input, init) => {
        if (input !== provider || ++state.attempts > 1) return fetchReal(input, init);
        state.signal = init.signal;
        // Let the first response arrive late even after abort, to verify it cannot become success.
        if (stage === 'headers') {
          return new Promise(resolve => { state.finish = () => resolve(Response.json({ success: true })); });
        }
        return Promise.resolve({
          ok: true,
          json: () => new Promise(resolve => {
            state.bodyStarted = true;
            state.finish = () => resolve({ success: true });
          }),
        });
      };
    }, { provider, stage });

    try {
      const date = new Date('2026-12-10T12:00:00Z');
      await page.clock.install({ time: date });
      await page.clock.pauseAt(new Date(date.getTime() + 1000));
      await page.goto(url);
      const name = page.getByLabel('Your name');
      const email = page.getByLabel('Email address', { exact: true });
      const message = page.getByLabel('Message', { exact: true });
      await name.fill(draft.name);
      await email.fill(draft.email);
      await message.fill(draft.message);
      const send = page.getByRole('button', { name: 'Send message' });
      const waiting = page.getByRole('button', { name: 'Sending…' });
      const status = page.locator('[data-cf-status]');
      const emailFallback = status.getByRole('link', { name: 'Email me instead' });

      await send.click();
      await expect(waiting).toBeDisabled();
      await expect(status).toHaveAttribute('aria-live', 'polite');
      await expect(emailFallback).toHaveAttribute('href', 'mailto:moe@qadan.co');
      await expect.poll(() => page.evaluate(() => ({ attempts: window.p2Contact.attempts, body: window.p2Contact.bodyStarted })))
        .toEqual({ attempts: 1, body: stage === 'body' });
      await email.press('Enter');
      await emailFallback.focus();
      await page.clock.runFor(9_999);
      await expect(waiting).toBeDisabled();
      await page.clock.runFor(1);
      await expect(status).toContainText('confirm your message was sent');
      await expect(send).toBeEnabled();
      await expect(emailFallback).toBeFocused();
      await expect(name).toHaveValue(draft.name);
      await expect(email).toHaveValue(draft.email);
      await expect(message).toHaveValue(draft.message);
      expect(await page.evaluate(() => window.p2Contact.signal.aborted)).toBe(true);
      expect(forwarded).toHaveLength(0);
      await expect(page).toHaveURL(url);

      await send.click();
      await expect.poll(() => forwarded.length).toBe(1);
      await page.evaluate(() => window.p2Contact.finish());
      await expect(waiting).toBeDisabled();
      const success = page.getByRole('status').filter({ hasText: 'Message sent' });
      await expect(success).toHaveCount(0);
      releaseRetry();
      await expect(success).toBeFocused();
      expect(forwarded).toEqual([{ method: 'POST', data: expect.objectContaining(draft) }]);
      const events = await page.evaluate(() => window.p2Contact.events.filter(event => event.name.startsWith('form_submit_')));
      expect(events).toEqual([
        { name: 'form_submit_attempt', props: { form: 'contact-form-full' } },
        { name: 'form_submit_error', props: { form: 'contact-form-full', reason: 'timeout' } },
        { name: 'form_submit_attempt', props: { form: 'contact-form-full' } },
        { name: 'form_submit_success', props: { form: 'contact-form-full' } },
      ]);
    } finally {
      releaseRetry();
    }
  });
}
