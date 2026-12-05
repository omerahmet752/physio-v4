const { chromium } = require('playwright');

const PREVIEW_URL = 'https://physio-v2-preview.vercel.app';
const ADMIN_EMAIL = 'omerokcu2019@gmail.com';
const ADMIN_PASS = 'TempPass123!';

async function run() {
  console.log(`\n=== Testing AI Assistant on Preview ===`);
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  
  // Login as admin
  await page.goto(`${PREVIEW_URL}/giris`, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(1000);
  await page.waitForSelector('form', { timeout: 10000 });
  await page.fill('input[type="email"]', ADMIN_EMAIL);
  await page.fill('input[type="password"]', ADMIN_PASS);
  await page.click('button[type="submit"]');
  await page.waitForTimeout(5000);
  
  // Go to AI Asistan page
  await page.goto(`${PREVIEW_URL}/panel/admin/ai-asistan`, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(3000);
  
  // Get page content
  const content = await page.content();
  
  // Check for model selector
  if (content.includes('Kimi K3.1 Pro')) {
    console.log('✅ Kimi K3.1 Pro model listed');
  }
  
  // Check for chat interface
  if (content.includes('textarea') || content.includes('placeholder') || content.includes('mesaj') || content.includes('soru')) {
    console.log('✅ Chat interface elements found');
  }
  
  // Check for NVIDIA config
  if (content.includes('NVIDIA') || content.includes('nvidia')) {
    console.log('✅ NVIDIA configuration present');
  }
  
  // Check for API endpoint
  if (content.includes('api.') || content.includes('endpoint') || content.includes('baseUrl')) {
    console.log('✅ API endpoint configuration present');
  }
  
  await browser.close();
  console.log('\n✅ AI Assistant preview test complete');
}

run().catch(console.error);
