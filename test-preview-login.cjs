const { chromium } = require('playwright');

const URL = 'https://physio-v2-hdzvb9rv0-sanala.vercel.app';

async function run() {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  
  // Try to access preview
  console.log('=== Testing Preview Access ===');
  await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(2000);
  
  console.log('Page title:', await page.title());
  console.log('URL:', page.url());
  
  // Check if Vercel auth page
  const bodyText = await page.textContent('body').catch(() => '');
  if (bodyText.includes('Vercel') || bodyText.includes('Authentication')) {
    console.log('Preview has Vercel authentication protection');
  }
  
  await browser.close();
}
run().catch(console.error);
