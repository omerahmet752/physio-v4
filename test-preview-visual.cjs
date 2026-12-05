const { chromium } = require('playwright');

const PREVIEW_URL = 'https://physio-v2-preview.vercel.app';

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
        await page.goto(`${PREVIEW_URL}${pg.path}`, { waitUntil: 'networkidle', timeout: 60000 });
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
        
        // Check for contrast issues on dark backgrounds
        const issues = await page.evaluate(() => {
          const darkBgElements = document.querySelectorAll('[style*="deep-forest"], [class*="deep-forest"], [class*="bg-deep-forest"], header');
          let problems = [];
          darkBgElements.forEach(el => {
            const cs = window.getComputedStyle(el);
            const bg = cs.backgroundColor;
            // Check text children
            const texts = el.querySelectorAll('p, span, a, h1, h2, h3, h4, h5, h6');
            texts.forEach(t => {
              const tc = window.getComputedStyle(t);
              if (tc.color && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') {
                // Simple check - if both are dark-ish
                if (tc.color.includes('rgb(0, 0, 0') || tc.color.includes('rgb(20, 46, 39') || tc.color.includes('rgb(14, 36, 31')) {
                  problems.push({ element: t.tagName, color: tc.color, bg });
                }
              }
            });
          });
          return problems;
        });
        
        console.log(`  ${pg.name}: Header brand=${headerInfo.brandColor}, bg=${headerInfo.bg}${issues.length > 0 ? ` [${issues.length} contrast issues]` : ''}`);
        
        // Screenshot
        await page.screenshot({ path: `/tmp/preview-${vp.name.replace(' ', '-')}-${pg.name}.png`, fullPage: true });
        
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
