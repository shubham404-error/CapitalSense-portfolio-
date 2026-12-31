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
  let failGoal = true, goal = null, savedFoundation = null;
  await page.route(`${project.url}/**`, async route => {
    const request = route.request(), path = new URL(request.url()).pathname;
    let status = 200, body = [];
    if (path.endsWith('/auth/v1/user')) body = user;
    else if (path.includes('/stride_financial_profiles')) {
      if (request.method() === 'POST') { savedFoundation = request.postDataJSON(); body = savedFoundation; }
      else body = savedFoundation;
    } else if (path.includes('/stride_goals')) {
      if (request.method() === 'POST') {
        if (failGoal) { status = 400; body = { code: 'P0001', message: 'Simulated save failure' }; }
        else { goal = request.postDataJSON(); body = goal; }
      } else body = goal ? [goal] : [];
    }
    await route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body), headers: { 'Access-Control-Allow-Origin': '*' } });
  });
  await page.goto(base);
  await page.evaluate(([key, value]) => localStorage.setItem(key, value), [`sb-${ref}-auth-token`, JSON.stringify(session)]);
  await page.reload();
  await page.locator('.mobile-nav').getByRole('button', { name: 'Goals' }).click();
  await page.getByRole('heading', { name: 'What are you building towards?' }).waitFor();
  await page.getByLabel('Goal name').fill('Rainy-day reserve');
  await page.getByLabel('Target amount').fill('200000');
  await page.getByLabel('Already set aside').fill('10000');
  await page.getByLabel('Monthly amount now').fill('1000');
  await page.getByRole('button', { name: 'Build my path' }).click();
  await page.getByRole('status').filter({ hasText: 'Simulated save failure' }).waitFor();
  assert.equal(await page.getByRole('heading', { name: 'What are you building towards?' }).count(), 1);
  await page.locator('.mobile-nav').getByRole('button', { name: 'Journey' }).click();
  await page.getByRole('heading', { name: 'Start with one meaningful goal.' }).waitFor();
  failGoal = false;
  await page.locator('.mobile-nav').getByRole('button', { name: 'Goals' }).click();
  await page.getByLabel('Goal name').fill('Rainy-day reserve');
  await page.getByLabel('Target amount').fill('200000');
  await page.getByLabel('Already set aside').fill('10000');
  await page.getByLabel('Monthly amount now').fill('1000');
  await page.getByRole('button', { name: 'Build my path' }).click();
  await page.getByText('Goal saved.').waitFor();
  await page.getByRole('heading', { name: 'Rainy-day reserve', exact: true }).waitFor();
  await page.getByRole('button', { name: 'Edit inputs' }).click();
  assert.equal(await page.getByLabel('Goal name').inputValue(), 'Rainy-day reserve');
  await page.getByLabel('Monthly amount now').fill('2000');
  await page.getByRole('button', { name: 'Save changes' }).click();
  await page.getByText('Goal saved.').waitFor();
  assert.equal(goal.monthly_contribution, 2000);
  await page.reload();
  await page.locator('.mobile-nav').getByRole('button', { name: 'Journey' }).click();
  await page.getByRole('heading', { name: /Rainy-day reserve:/ }).waitFor();
  await page.locator('.mobile-nav').getByRole('button', { name: 'Goals' }).click();
  await page.getByRole('heading', { name: 'Rainy-day reserve', exact: true }).waitFor();
  await page.getByRole('button', { name: /Financial foundation/ }).click();
  await page.getByRole('button', { name: 'Save foundation' }).click();
  await page.getByText('Foundation saved.').waitFor();
  for (const field of ['monthly_income', 'essentials', 'debt_emi', 'liquid_savings', 'dependants', 'income_stability']) assert.equal(savedFoundation[field], null, `${field} must remain unknown`);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
  assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), 'dark');
  await browser.close();
  console.log('PASS: signed-in mock goal failure stays unsaved, successful save and edit survive reload, Journey reflects the goal, and blank foundation fields stay unknown.');
})().catch(error => { console.error(error); process.exit(1); });
