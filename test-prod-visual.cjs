const { chromium } = require('playwright');

const PROD_URL = 'https://physio-v2.vercel.app';

const pages = [
  { name: 'Home', path: '/' },
  { name: 'Services', path: '/hizmetler' },
  { name: 'Conditions', path: '/hastaliklar' },
  { name: 'Approach', path: '/#yaklasim' },
  { name: 'Blog', path: '/blog' },
  { name: 'Contact', path: '/iletisim' },
  { name: 'Booking', path: '/randevu' },
];

const viewports = [
  { name: 'Mobile 320', width: 320, height: 568 },
  { name: 'Mobile 390', width: 390, height: 844 },
  { name: 'Mobile 412', width: 412, height: 915 },
  { name: 'Desktop', width: 1440, height: 900 },
];

async function run() {
  const browser = await chromium.launch({ headless: true });
  
  for (const vp of viewports) {
    console.log(`\n========== ${vp.name} (${vp.width}x${vp.height}) ==========`);
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
    const page = await ctx.newPage();
    
    for (const pg of pages) {
      try {
        await page.goto(`${PROD_URL}${pg.path}`, { waitUntil: 'networkidle', timeout: 60000 });
        await page.waitForTimeout(1500);
        
        // Check header brand color
        const headerInfo = await page.evaluate(() => {
          const header = document.querySelector('header');
          const brandLink = header?.querySelector('a[href="/"]');
          const brand = brandLink?.querySelector('span');
          const brandCs = brand ? window.getComputedStyle(brand) : null;
          return {
            bg: header ? window.getComputedStyle(header).backgroundColor : 'none',
            brandColor: brandCs?.color,
            brandClass: brand?.className,
            brandShadow: brandCs?.textShadow,
          };
        });
        
        console.log(`  ${pg.name}: Header brand=${headerInfo.brandColor}, bg=${headerInfo.bg}`);
        
        // Screenshot
        await page.screenshot({ path: `/tmp/prod-${vp.name.replace(' ', '-')}-${pg.name}.png`, fullPage: true });
        
      } catch (e) {
        console.log(`  ${pg.name}: ERROR - ${e.message}`);
      }
    }
    
    await ctx.close();
  }
  
  await browser.close();
  console.log('\n✅ Screenshots saved to /tmp/');
}

run().catch(console.error);
