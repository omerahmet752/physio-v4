const { chromium } = require('playwright');

const URL = 'https://physio-v2.vercel.app';

async function run() {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  
  // Test admin login - with more debugging
  console.log('=== Testing Admin Login ===');
  await page.goto(URL + '/giris?callbackUrl=/panel/admin', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);
  
  // Check for error messages
  const errorBefore = await page.textContent('.text-red-500, .text-destructive, [role="alert"]').catch(() => '');
  console.log('Error before login:', errorBefore);
  
  await page.fill('input[name="email"]', 'omerokcu2019@gmail.com');
  await page.fill('input[name="password"]', 'TempPass123!');
  await page.click('button[type="submit"]');
  
  // Wait for either redirect or error
  try {
    await page.waitForURL('**/panel/admin**', { timeout: 10000 });
    console.log('SUCCESS: Redirected to admin panel');
    console.log('URL:', page.url());
  } catch (e) {
    await page.waitForTimeout(2000);
    const errorAfter = await page.textContent('.text-red-500, .text-destructive, [role="alert"]').catch(() => '');
    console.log('Error after login:', errorAfter);
    console.log('Current URL:', page.url());
    console.log('Page title:', await page.title());
  }
  
  await browser.close();
}
run().catch(console.error);
