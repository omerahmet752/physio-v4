const { chromium } = require('playwright');

const URL = 'https://physio-v2.vercel.app';

async function run() {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: 'light' });
  const page = await ctx.newPage();
  await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(2000);
  
  const info = await page.evaluate(() => {
    const header = document.querySelector('header');
    const brandLink = header.querySelector('a[href="/"]');
    const brand = brandLink.querySelector('span');
    
    // Get ALL computed styles that might affect color
    const cs = window.getComputedStyle(brand);
    
    // Also check parent elements for color inheritance
    const parentColors = [];
    let el = brand.parentElement;
    while (el && el !== document.body) {
      const pcs = window.getComputedStyle(el);
      if (pcs.color !== 'rgb(0, 0, 0)' && pcs.color !== 'rgba(0, 0, 0, 0)') {
        parentColors.push({ tag: el.tagName, class: el.className, color: pcs.color });
      }
      el = el.parentElement;
    }
    
    return {
      brandColor: cs.color,
      brandClass: brand.className,
      parentColors: parentColors,
    };
  });
  console.log('BRAND INFO:', JSON.stringify(info, null, 2));
  
  await browser.close();
}
run();
