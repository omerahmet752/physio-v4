const { chromium } = require('playwright');

const PROD_URL = 'https://physio-v2.vercel.app';
const ADMIN_EMAIL = 'omerokcu2019@gmail.com';
const ADMIN_PASS = 'TempPass123!';

async function loginAndTest(email, password, roleName) {
  console.log(`\n=== Testing ${roleName} Login (Isolated) ===`);
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  
  await page.goto(`${PROD_URL}/panel/admin`, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(2000);
  
  const url = page.url();
  console.log('Current URL:', url);
  
  if (url.includes('/giris') || url.includes('/signin')) {
    console.log('Redirected to signin page, attempting login...');
    
    await page.waitForSelector('form', { timeout: 10000 });
    
    // Try different email selectors
    const emailSelectors = ['input[type="email"]', 'input[name="email"]', 'input[id="email"]', '#email'];
    for (const sel of emailSelectors) {
      try {
        await page.fill(sel, email, { timeout: 2000 });
        console.log('Filled email using:', sel);
        break;
      } catch(e) {}
    }
    
    const passSelectors = ['input[type="password"]', 'input[name="password"]', 'input[id="password"]', '#password'];
    for (const sel of passSelectors) {
      try {
        await page.fill(sel, password, { timeout: 2000 });
        console.log('Filled password using:', sel);
        break;
      } catch(e) {}
    }
    
    // Submit
    await page.click('button[type="submit"]');
    await page.waitForTimeout(5000);
    
    const afterLoginUrl = page.url();
    console.log('After login URL:', afterLoginUrl);
    
    // Check page content for errors
    const bodyText = await page.textContent('body').catch(() => '');
    console.log('Page text (first 500):', bodyText.substring(0, 500));
    
    if (afterLoginUrl.includes('/panel/admin')) {
      console.log(`✅ ${roleName} login SUCCESSFUL`);
      
      // Check for sidebar
      const sidebarItems = await page.$$eval('nav a, aside a, [role="navigation"] a', els => els.map(e => e.textContent.trim()));
      console.log('Sidebar items:', sidebarItems);
      
      await browser.close();
      return true;
    } else {
      console.log(`❌ ${roleName} login FAILED`);
      await browser.close();
      return false;
    }
  } else if (url.includes('/panel/admin')) {
    console.log(`✅ Already logged in as ${roleName}`);
    await browser.close();
    return true;
  } else {
    console.log(`❓ Unexpected URL: ${url}`);
    await browser.close();
    return false;
  }
}

async function run() {
  const adminOk = await loginAndTest(ADMIN_EMAIL, ADMIN_PASS, 'Admin');
  console.log('\n=== RESULT ===');
  console.log(`Admin: ${adminOk ? '✅ PASS' : '❌ FAIL'}`);
}

run().catch(console.error);
