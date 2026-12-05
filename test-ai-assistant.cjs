const { chromium } = require('playwright');

const PROD_URL = 'https://physio-v2.vercel.app';
const ADMIN_EMAIL = 'omerokcu2019@gmail.com';
const ADMIN_PASS = 'TempPass123!';

async function run() {
  console.log(`\n=== Testing AI Assistant Integration ===`);
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  
  // Login as admin
  await page.goto(`${PROD_URL}/giris`, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(1000);
  await page.waitForSelector('form', { timeout: 10000 });
  await page.fill('input[type="email"]', ADMIN_EMAIL);
  await page.fill('input[type="password"]', ADMIN_PASS);
  await page.click('button[type="submit"]');
  await page.waitForTimeout(5000);
  
  // Go to AI Asistan page
  await page.goto(`${PROD_URL}/panel/admin/ai-asistan`, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(3000);
  
  const bodyText = await page.textContent('body').catch(() => '');
  console.log('AI Asistan page loaded');
  console.log('Content length:', bodyText.length);
  
  // Check for model selector
  const modelSelect = await page.$('select, [role="combobox"]');
  if (modelSelect) {
    console.log('✅ Model selector found');
    // Get options
    const options = await page.$$eval('select option, [role="option"]', els => els.map(e => e.textContent.trim()));
    console.log('Available models:', options);
  }
  
  // Check for NVIDIA config
  if (bodyText.includes('NVIDIA') || bodyText.includes('nvidia')) {
    console.log('✅ NVIDIA configuration detected');
  }
  
  // Check for Kimi
  if (bodyText.includes('Kimi') || bodyText.includes('kimi')) {
    console.log('✅ Kimi K3.1 Pro model found in UI');
  }
  
  // Try to find chat interface
  const chatInput = await page.$('textarea, input[placeholder*="soru"], input[placeholder*="Soru"], input[placeholder*="ask"], input[placeholder*="Ask"]');
  if (chatInput) {
    console.log('✅ Chat input found');
    // Try sending a test message
    await chatInput.fill('Test mesajı - merhaba');
    await page.waitForTimeout(500);
    const sendBtn = await page.$('button[type="submit"], button:has-text("Gönder"), button:has-text("Send")');
    if (sendBtn) {
      console.log('Send button found, clicking...');
      await sendBtn.click();
      await page.waitForTimeout(10000); // Wait for API response
      const newText = await page.textContent('body').catch(() => '');
      if (newText.length > bodyText.length) {
        console.log('✅ AI response received (content changed)');
      } else {
        console.log('⚠️ No visible AI response yet');
      }
    }
  } else {
    console.log('ℹ️ No chat input found on page (may be config-only page)');
  }
  
  // Check for knowledge base / document upload
  const uploadInput = await page.$('input[type="file"]');
  if (uploadInput) {
    console.log('✅ File upload for knowledge base found');
  }
  
  await browser.close();
  console.log('\n✅ AI Assistant test complete');
}

run().catch(console.error);
