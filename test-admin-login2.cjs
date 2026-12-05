const { chromium } = require('playwright');

const PROD_URL = 'https://physio-v2.vercel.app';
const ADMIN_EMAIL = 'omerokcu2019@gmail.com';
const ADMIN_PASS = 'TempPass123!';
const SEC_EMAIL = 'sekreter@eminesevdecelenk.com';
const SEC_PASS = 'TempPass123!';

async function loginAndTest(page, email, password, roleName) {
  console.log(`\n=== Testing ${roleName} Login ===`);
  await page.goto(`${PROD_URL}/panel/admin`, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(2000);
  
  const url = page.url();
  console.log('Current URL:', url);
  
  // Check if redirected to signin (/giris is Turkish for signin)
  if (url.includes('/giris') || url.includes('/signin')) {
    console.log('Redirected to signin page, attempting login...');
    
    // Wait for signin form
    await page.waitForSelector('form', { timeout: 10000 });
    
    // Fill credentials - try different selectors
    const emailSelectors = ['input[type="email"]', 'input[name="email"]', 'input[id="email"]'];
    const passSelectors = ['input[type="password"]', 'input[name="password"]', 'input[id="password"]'];
    
    for (const sel of emailSelectors) {
      try {
        await page.fill(sel, email, { timeout: 2000 });
        break;
      } catch(e) {}
    }
    
    for (const sel of passSelectors) {
      try {
        await page.fill(sel, password, { timeout: 2000 });
        break;
      } catch(e) {}
    }
    
    // Submit
    await page.click('button[type="submit"]');
    await page.waitForTimeout(5000);
    
    const afterLoginUrl = page.url();
    console.log('After login URL:', afterLoginUrl);
    
    if (afterLoginUrl.includes('/panel/admin')) {
      console.log(`✅ ${roleName} login SUCCESSFUL`);
      
      // Check page content
      const content = await page.content();
      if (content.includes('Yönetici Paneli') || content.includes('Admin Panel') || content.includes('Panel')) {
        console.log('✅ Admin panel content loaded');
      }
      
      // Check for sidebar/menu items
      const sidebarItems = await page.$$eval('nav a, aside a, [role="navigation"] a', els => els.map(e => e.textContent.trim()));
      console.log('Sidebar items:', sidebarItems);
      
      return true;
    } else {
      console.log(`❌ ${roleName} login FAILED - URL: ${afterLoginUrl}`);
      // Check for error message
      const errorText = await page.textContent('body').catch(() => '');
      if (errorText.includes('Hata') || errorText.includes('Error') || errorText.includes('Invalid') || errorText.includes('Geçersiz')) {
        console.log('Error message detected:', errorText.substring(0, 200));
      }
      return false;
    }
  } else if (url.includes('/panel/admin')) {
    console.log(`✅ Already logged in as ${roleName}`);
    return true;
  } else {
    console.log(`❓ Unexpected URL: ${url}`);
    return false;
  }
}

async function run() {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  
  // Test Admin
  const adminPage = await ctx.newPage();
  const adminOk = await loginAndTest(adminPage, ADMIN_EMAIL, ADMIN_PASS, 'Admin');
  
  // Test Secretary
  const secPage = await ctx.newPage();
  const secOk = await loginAndTest(secPage, SEC_EMAIL, SEC_PASS, 'Secretary');
  
  await browser.close();
  
  console.log('\n=== SUMMARY ===');
  console.log(`Admin: ${adminOk ? '✅ PASS' : '❌ FAIL'}`);
  console.log(`Secretary: ${secOk ? '✅ PASS' : '❌ FAIL'}`);
}

run().catch(console.error);
