const { chromium } = require('playwright');

const PROD_URL = 'https://physio-v2.vercel.app';
const ADMIN_EMAIL = 'omerokcu2019@gmail.com';
const ADMIN_PASS = 'TempPass123!';

async function run() {
  console.log(`\n=== Testing Admin Panel Full ===`);
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  
  // Login
  await page.goto(`${PROD_URL}/giris`, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(1000);
  
  await page.waitForSelector('form', { timeout: 10000 });
  await page.fill('input[type="email"]', ADMIN_EMAIL);
  await page.fill('input[type="password"]', ADMIN_PASS);
  await page.click('button[type="submit"]');
  await page.waitForTimeout(5000);
  
  console.log('After login URL:', page.url());
  
  // Go to admin panel
  await page.goto(`${PROD_URL}/panel/admin`, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(2000);
  
  console.log('Admin Panel URL:', page.url());
  const bodyText = await page.textContent('body').catch(() => '');
  console.log('Admin Panel text (first 1500):', bodyText.substring(0, 1500));
  
  // Check for sidebar
  const sidebarItems = await page.$$eval('nav a, aside a, [role="navigation"] a', els => els.map(e => e.textContent.trim()));
  console.log('Sidebar items count:', sidebarItems.length);
  console.log('Unique sidebar items:', [...new Set(sidebarItems)]);
  
  // Test AI Asistan page
  console.log('\n--- Testing AI Asistan Page ---');
  await page.goto(`${PROD_URL}/panel/admin/ai-asistan`, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(2000);
  console.log('AI Asistan URL:', page.url());
  const aiText = await page.textContent('body').catch(() => '');
  console.log('AI Asistan text (first 1000):', aiText.substring(0, 1000));
  
  // Check if Kimi K3.1 Pro model is in the list
  if (aiText.includes('Kimi') || aiText.includes('kimi')) {
    console.log('✅ Kimi K3.1 Pro model found in AI Asistan');
  } else {
    console.log('❌ Kimi K3.1 Pro model NOT found in AI Asistan');
  }
  
  // Test CMS page
  console.log('\n--- Testing CMS Page ---');
  await page.goto(`${PROD_URL}/panel/admin/cms`, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(2000);
  console.log('CMS URL:', page.url());
  const cmsText = await page.textContent('body').catch(() => '');
  console.log('CMS text (first 1000):', cmsText.substring(0, 1000));
  
  // Test Users page
  console.log('\n--- Testing Users Page ---');
  await page.goto(`${PROD_URL}/panel/admin/users`, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(2000);
  console.log('Users URL:', page.url());
  const usersText = await page.textContent('body').catch(() => '');
  console.log('Users text (first 1000):', usersText.substring(0, 1000));
  
  await browser.close();
}

run().catch(console.error);
