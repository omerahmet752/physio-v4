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
        await page.waitForTimeout(2000);
        
        // Scroll to trigger animations
        await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
        await page.waitForTimeout(1000);
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.waitForTimeout(500);
        
        // Check header brand color
        const headerInfo = await page.evaluate(() => {
          const header = document.querySelector('header');
          const brandLink = header?.querySelector('a[href="/"]');
          const brand = brandLink?.querySelector('span');
          const brandCs = brand ? window.getComputedStyle(brand) : null;
          const headerCs = header ? window.getComputedStyle(header) : null;
          return {
            headerBg: headerCs?.backgroundColor,
            brandColor: brandCs?.color,
            brandClass: brand?.className,
            brandShadow: brandCs?.textShadow,
          };
        });
        
        // Check contact page readability
        let contactReadable = true;
        if (pg.name === 'Contact') {
          const contactInfo = await page.evaluate(() => {
            const elements = document.querySelectorAll('p, a, span, div');
            let issues = [];
            elements.forEach(el => {
              const cs = window.getComputedStyle(el);
              const bg = cs.backgroundColor;
              const color = cs.color;
              // Check if text on dark bg is dark (bad) or text on light bg is light (bad)
              if (bg.includes('20, 46, 39') || bg.includes('14, 36, 31') || bg.includes('0, 0, 0')) {
                if (color.includes('20, 46, 39') || color.includes('14, 36, 31') || color.includes('0, 0, 0')) {
                  issues.push({ tag: el.tagName, text: el.textContent?.trim()?.substring(0, 30), color, bg });
                }
              }
            });
            return issues;
          });
          contactReadable = contactInfo.length === 0;
          if (!contactReadable) console.log(`  ${pg.name}: CONTACT READABILITY ISSUES:`, contactInfo);
        }
        
        // Check spacing
        const spacingIssues = await page.evaluate(() => {
          const issues = [];
          const sections = document.querySelectorAll('section, main > div');
          sections.forEach(sec => {
            const cs = window.getComputedStyle(sec);
            const mt = parseFloat(cs.marginTop) || 0;
            const mb = parseFloat(cs.marginBottom) || 0;
            const pt = parseFloat(cs.paddingTop) || 0;
            const pb = parseFloat(cs.paddingBottom) || 0;
            if (mt > 100 || mb > 100 || pt > 100 || pb > 100) {
              issues.push({ tag: sec.tagName, className: sec.className, mt, mb, pt, pb });
            }
          });
          return issues;
        });
        
        // Check Turkish
        const turkish = await page.evaluate(() => {
          const bodyText = document.body.innerText;
          const hasLowercaseTurkish = /[ğüşıöç]/.test(bodyText);
          const hasUppercaseTurkish = /[ĞÜŞİÖÇ]/.test(bodyText);
          return { hasLowercaseTurkish, hasUppercaseTurkish };
        });
        
        console.log(`  ${pg.name}: Header brand=${headerInfo.brandColor}, bg=${headerInfo.headerBg}, ContactOK=${contactReadable}, SpacingIssues=${spacingIssues.length}, Turkish=${turkish.hasLowercaseTurkish && turkish.hasUppercaseTurkish ? 'OK' : 'ISSUE'}`);
        
        // Screenshot
        await page.screenshot({ path: `/tmp/preview-${vp.name.replace(' ', '-')}-${pg.name}.png`, fullPage: true });
        
      } catch (e) {
        console.log(`  ${pg.name}: ERROR - ${e.message}`);
      }
    }
    
    await ctx.close();
  }
  
  await browser.close();
  console.log('\n✅ Preview comprehensive audit complete');
}

run().catch(console.error);
