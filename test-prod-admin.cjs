const { chromium } = require('playwright');

// Test the actual production deployment URL
const URL = 'https://physio-v2-1hqr9v41u-sanala.vercel.app';

async function run() {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  
  console.log('=== Testing Production Deployment Admin ===');
  await page.goto(URL + '/panel/admin', { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(2000);
  
  console.log('URL:', page.url());
  console.log('Title:', await page.title());
  
  const bodyText = await page.textContent('body').catch(() => '');
  if (bodyText.includes('Giriş') || bodyText.includes('Login')) {
    console.log('Shows login page');
    // Try login
    await page.fill('input[name="email"]', 'omerokcu2019@gmail.com');
    await page.fill('input[name="password"]', 'TempPass123!');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(3000);
    console.log('After login URL:', page.url());
    console.log('After login Title:', await page.title());
  } else {
    console.log('Already logged in or panel accessible');
    console.log('Content:', bodyText.slice(0, 300));
  }
  
  await browser.close();
}
run().catch(console.error);
