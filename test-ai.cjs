const { chromium } = require('playwright');

const URL = 'https://physio-v2.vercel.app';

async function run() {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  
  // Test AI assistant page (public)
  console.log('=== Testing AI Assistant Page ===');
  await page.goto(URL + '/panel/admin/ai-asistan', { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(2000);
  
  console.log('URL:', page.url());
  console.log('Title:', await page.title());
  
  const bodyText = await page.textContent('body').catch(() => '');
  if (bodyText.includes('Giriş') || bodyText.includes('Login')) {
    console.log('Redirected to login (expected for admin page)');
  } else {
    console.log('AI page content:', bodyText.slice(0, 200));
  }
  
  await browser.close();
}
run().catch(console.error);
