const { chromium } = require('playwright');

const PROD_URL = 'https://physio-v2.vercel.app';
const SEC_EMAIL = 'sekreter@eminesevdecelenk.com';
const SEC_PASS = 'TempPass123!';

async function loginAndTest(email, password, roleName) {
  console.log(`\n=== Testing ${roleName} Panel ===`);
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  
  // First login
  await page.goto(`${PROD_URL}/giris`, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(2000);
  
  await page.waitForSelector('form', { timeout: 10000 });
  
  await page.fill('input[type="email"]', email);
  await page.fill('input[type="password"]', password);
  await page.click('button[type="submit"]');
  await page.waitForTimeout(5000);
  
  console.log('After login URL:', page.url());
  
  // Now go to secretary panel
  await page.goto(`${PROD_URL}/panel`, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(2000);
  
  console.log('Panel URL:', page.url());
  const bodyText = await page.textContent('body').catch(() => '');
  console.log('Panel text (first 800):', bodyText.substring(0, 800));
  
  // Check for sidebar
  const sidebarItems = await page.$$eval('nav a, aside a, [role="navigation"] a', els => els.map(e => e.textContent.trim()));
  console.log('Sidebar items:', sidebarItems);
  
  // Check if we see secretary-specific content
  if (bodyText.includes('Sekreter') || bodyText.includes('Randevular') || bodyText.includes('Hasta')) {
    console.log('✅ Secretary panel content detected');
  }
  
  await browser.close();
  return page.url().includes('/panel');
}

async function run() {
  const ok = await loginAndTest(SEC_EMAIL, SEC_PASS, 'Secretary');
  console.log('\n=== RESULT ===');
  console.log(`Secretary Panel: ${ok ? '✅ PASS' : '❌ FAIL'}`);
}

run().catch(console.error);
