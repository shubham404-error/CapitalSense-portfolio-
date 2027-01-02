const { chromium } = require('@playwright/test');
const assert = require('node:assert/strict');
const project = require('../config/supabase-public.json');
const ref = new URL(project.url).hostname.split('.')[0];
const encode = value => Buffer.from(JSON.stringify(value)).toString('base64url');
const user = { id: '11111111-1111-1111-1111-111111111111', email: 'test@example.com', aud: 'authenticated', role: 'authenticated', app_metadata: { provider: 'email' }, user_metadata: {}, created_at: new Date().toISOString() };
const session = { access_token: `${encode({ alg: 'HS256' })}.${encode({ sub: user.id, exp: Math.floor(Date.now() / 1000) + 3600 })}.fake`, refresh_token: 'fake', expires_at: Math.floor(Date.now() / 1000) + 3600, expires_in: 3600, token_type: 'bearer', user };
const base = process.env.BASE_URL || 'http://127.0.0.1:3000/';
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  page.setDefaultTimeout(10000);
  await page.addInitScript(() => localStorage.setItem('stride-theme', 'dark'));
  const messages = [
    { id: 'u1', role: 'user', content: 'How do my goals and habits connect?', context_version: null, created_at: new Date().toISOString() },
    { id: 'b1', role: 'bucks', content: 'Review the saved goal and habit.', context_version: 'stride:test', created_at: new Date().toISOString() },
  ];
  await page.route(`${project.url}/**`, async route => {
    const request = route.request(), path = new URL(request.url()).pathname;
    let body = [];
    if (path.endsWith('/auth/v1/user')) body = user;
    else if (path.includes('/onboarding')) body = { display_name: 'Tester', answers: [], preferences: [] };
    else if (path.includes('/functions/v1/guide')) {
      const input = request.postDataJSON();
      if (input.action === 'history') body = { thread_id: 'test-thread', consented: true, messages };
      else {
        messages.push({ id: `u${messages.length}`, role: 'user', content: input.question, context_version: null, created_at: new Date().toISOString() });
        messages.push({ id: `b${messages.length}`, role: 'bucks', content: 'Checked your saved context.', context_version: 'stride:test', created_at: new Date().toISOString() });
        body = { text: 'Checked your saved context.', thread_id: 'test-thread', context_version: 'stride:test', as_of_date: '2026-12-30' };
      }
    }
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body), headers: { 'Access-Control-Allow-Origin': '*' } });
  });
  await page.goto(base);
  await page.evaluate(([key, value]) => localStorage.setItem(key, value), [`sb-${ref}-auth-token`, JSON.stringify(session)]);
  await page.reload();
  await page.getByRole('button', { name: 'Ask Bucks' }).click();
  const suggestions = page.locator('.bucks-followups button');
  await suggestions.first().waitFor();
  assert.equal(await suggestions.count(), 3);
  assert.equal(await suggestions.first().textContent(), 'Which saved goal has the nearest deadline?');
  assert.equal(await page.getByText('Based on your saved Stride context').count(), 1);
  await page.getByRole('button', { name: 'What does my emergency buffer show for planning?' }).click();
  await page.getByText('Checked your saved context.').waitFor();
  assert.equal(await suggestions.count(), 3);
  assert.equal(await suggestions.first().textContent(), 'What does my emergency buffer show?');
  await page.reload();
  await page.getByRole('button', { name: 'Ask Bucks' }).click();
  await suggestions.first().waitFor();
  assert.equal(await suggestions.first().textContent(), 'What does my emergency buffer show?');
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
  }
  await browser.close();
  console.log('PASS: signed-in mock Bucks follow-ups adapt to the latest topic, send a question, persist after reload, and fit mobile and desktop dark mode.');
})().catch(error => { console.error(error); process.exit(1); });
