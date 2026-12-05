const { chromium } = require('playwright');

const URL = 'https://physio-v2.vercel.app';

async function run() {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: 'light' });
  const page = await ctx.newPage();
  await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(2000);
  
  const headerInfo = await page.evaluate(() => {
    const header = document.querySelector('header');
    if (!header) return { error: 'no header' };
    const cs = window.getComputedStyle(header);
    const brandLink = header.querySelector('a[href="/"]');
    if (!brandLink) return { error: 'no brand link' };
    const spans = brandLink.querySelectorAll('span');
    if (spans.length < 2) return { error: 'not enough spans', count: spans.length };
    const brand = spans[0];
    const subtitle = spans[1];
    const brandCs = window.getComputedStyle(brand);
    const subCs = window.getComputedStyle(subtitle);
    return {
      bg: cs.backgroundColor,
      backdrop: cs.backdropFilter,
      brandColor: brandCs.color,
      brandShadow: brandCs.textShadow,
      subColor: subCs.color,
      subShadow: subCs.textShadow,
      brandClass: brand.className,
      subClass: subtitle.className,
    };
  });
  console.log('HEADER INFO:', JSON.stringify(headerInfo, null, 2));
  
  await browser.close();
}
run();
