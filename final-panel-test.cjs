const { chromium } = require('playwright');

const URL = 'https://physio-v2.vercel.app';

async function run() {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  
  // Test admin login
  console.log('=== ADMIN LOGIN TEST ===');
  await page.goto(URL + '/giris?callbackUrl=/panel/admin', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1000);
  
  await page.fill('input[name="email"]', 'omerokcu2019@gmail.com');
  await page.fill('input[name="password"]', 'TempPass123!');
  await page.click('button[type="submit"]');
  await page.waitForTimeout(3000);
  
  console.log('URL:', page.url());
  console.log('Title:', await page.title());
  
  if (page.url().includes('/panel/admin')) {
    console.log('✓ Admin login SUCCESS');
    const adminTitle = await page.textContent('h1, h2').catch(() => '');
    console.log('Panel title:', adminTitle);
    
    const navItems = await page.evaluate(() => {
      const links = document.querySelectorAll('nav a[href^="/panel/admin"]');
      return Array.from(links).map(l => l.textContent.trim());
    });
    console.log('Admin nav:', navItems);
    
    // Test AI assistant page
    await page.goto(URL + '/panel/admin/ai-asistan', { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(1500);
    console.log('AI page URL:', page.url());
    const aiContent = await page.textContent('body').catch(() => '');
    console.log('AI page loaded:', aiContent.includes('AI') || aiContent.includes('Asistan') || aiContent.includes('Kimi'));
  } else {
    console.log('✗ Admin login failed - still on login page');
    const error = await page.textContent('.text-red-500, .text-destructive, [role="alert"]').catch(() => '');
    console.log('Error:', error);
  }
  
  await browser.close();
}

run().catch(console.error);
