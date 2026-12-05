const { chromium } = require('playwright');

const PROD_URL = 'https://physio-v2.vercel.app';

async function run() {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  
  // Test Turkish routes
  const routes = [
    { name: 'Home', path: '/' },
    { name: 'Services', path: '/hizmetler' },
    { name: 'Conditions', path: '/hastaliklar' },
    { name: 'Approach', path: '/#yaklasim' },
    { name: 'Blog', path: '/blog' },
    { name: 'Contact', path: '/iletisim' },
    { name: 'Booking', path: '/randevu' },
  ];
  
  for (const route of routes) {
    await page.goto(`${PROD_URL}${route.path}`, { waitUntil: 'networkidle', timeout: 60000 });
    await page.waitForTimeout(2000);
    
    // Check header brand at top
    const headerTop = await page.evaluate(() => {
      const header = document.querySelector('header');
      const brandLink = header?.querySelector('a[href="/"]');
      const brand = brandLink?.querySelector('span');
      const headerCs = header ? window.getComputedStyle(header) : null;
      const brandCs = brand ? window.getComputedStyle(brand) : null;
      return {
        headerBg: headerCs?.backgroundColor,
        brandColor: brandCs?.color,
        brandShadow: brandCs?.textShadow,
        brandClass: brand?.className,
        brandText: brand?.textContent,
      };
    });
    
    // Scroll down
    await page.evaluate(() => window.scrollTo({ top: 500, behavior: 'smooth' }));
    await page.waitForTimeout(1000);
    
    const headerScrolled = await page.evaluate(() => {
      const header = document.querySelector('header');
      const brandLink = header?.querySelector('a[href="/"]');
      const brand = brandLink?.querySelector('span');
      const headerCs = header ? window.getComputedStyle(header) : null;
      const brandCs = brand ? window.getComputedStyle(brand) : null;
      return {
        headerBg: headerCs?.backgroundColor,
        brandColor: brandCs?.color,
      };
    });
    
    console.log(`${route.name}: TOP: brand=${headerTop.brandColor}, headerBg=${headerTop.headerBg} | SCROLLED: brand=${headerScrolled.brandColor}, headerBg=${headerScrolled.headerBg}`);
  }
  
  await browser.close();
}

run().catch(console.error);
