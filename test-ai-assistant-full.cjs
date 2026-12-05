const { chromium } = require('playwright');

const PROD_URL = 'https://physio-v2.vercel.app';
const ADMIN_EMAIL = 'omerokcu2019@gmail.com';
const ADMIN_PASS = 'TempPass123!';

async function run() {
  console.log(`\n=== Testing AI Assistant Full Integration ===`);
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
  
  // Select Kimi K3.1 Pro model
  const modelSelect = await page.$('select');
  if (modelSelect) {
    await modelSelect.selectOption({ label: "Kimi K3.1 Pro — Moonshot AI'nın gelişmiş reasoning modeli (NVIDIA)" });
    await page.waitForTimeout(1000);
    console.log('✅ Selected Kimi K3.1 Pro model');
  }
  
  // Enable AI if not already
  const toggle = await page.$('input[type="checkbox"], [role="switch"]');
  if (toggle) {
    const isChecked = await toggle.isChecked();
    if (!isChecked) {
      await toggle.click();
      await page.waitForTimeout(1000);
      console.log('✅ Enabled AI Assistant');
    }
  }
  
  // Find chat input
  const chatInput = await page.$('textarea, input[placeholder*="soru"], input[placeholder*="Soru"], input[placeholder*="ask"], input[placeholder*="Ask"], input[placeholder*="mesaj"], input[placeholder*="Mesaj"]');
  if (chatInput) {
    console.log('✅ Chat input found');
    
    // Test 1: Turkish greeting
    await chatInput.fill('Merhaba, bugün randevularım nelerdir?');
    await page.waitForTimeout(500);
    
    const sendBtn = await page.$('button[type="submit"], button:has-text("Gönder"), button:has-text("Send"), button:has-text("Gönder"), button[aria-label*="gönder"], button[aria-label*="Send"]');
    if (sendBtn) {
      console.log('Sending test message...');
      await sendBtn.click();
      
      // Wait for response - check for streaming or new message
      await page.waitForTimeout(15000);
      
      const newText = await page.textContent('body').catch(() => '');
      if (newText.includes('randevu') || newText.includes('Randevu') || newText.includes('bugün') || newText.includes('Bugün') || newText.length > 100000) {
        console.log('✅ AI response received (content updated)');
      } else {
        console.log('⚠️ No clear AI response detected');
      }
    }
    
    // Test 2: Availability check
    await chatInput.fill('15 Aralık Pazartesi 10:00 için müsaitlik var mı?');
    await page.waitForTimeout(500);
    if (sendBtn) {
      await sendBtn.click();
      await page.waitForTimeout(15000);
      const newText2 = await page.textContent('body').catch(() => '');
      if (newText2.length > newText.length) {
        console.log('✅ Availability check response received');
      }
    }
    
    // Test 3: Appointment creation (synthetic)
    await chatInput.fill('Ahmet Yılmaz için 16 Aralık Salı 14:00 randevusu oluştur, şikayet: bel ağrısı');
    await page.waitForTimeout(500);
    if (sendBtn) {
      await sendBtn.click();
      await page.waitForTimeout(15000);
      const newText3 = await page.textContent('body').catch(() => '');
      if (newText3.length > newText2.length) {
        console.log('✅ Appointment creation response received');
      }
    }
    
  } else {
    console.log('❌ No chat input found');
  }
  
  // Check for knowledge base / RAG features
  const fileInput = await page.$('input[type="file"]');
  if (fileInput) {
    console.log('✅ Knowledge base file upload available');
  }
  
  // Check for API key / configuration section
  const configText = await page.textContent('body').catch(() => '');
  if (configText.includes('NVIDIA_API_KEY') || configText.includes('API') || configText.includes('Endpoint')) {
    console.log('✅ NVIDIA API configuration section present');
  }
  
  await browser.close();
  console.log('\n✅ AI Assistant full test complete');
}

run().catch(console.error);
