const { chromium } = require('playwright');

const URL = 'https://physio-v2.vercel.app';

async function run() {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: 'light' });
  const page = await ctx.newPage();
  await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(2000);
  
  const vars = await page.evaluate(() => {
    const html = document.documentElement;
    const cs = window.getComputedStyle(html);
    return {
      dataTheme: html.getAttribute('data-theme'),
      colorWhiteRgb: cs.getPropertyValue('--color-white-rgb'),
      colorWhite: cs.getPropertyValue('--color-white'),
      colorText: cs.getPropertyValue('--color-text'),
      colorDeepForest: cs.getPropertyValue('--color-deep-forest'),
    };
  });
  console.log('CSS VARS:', JSON.stringify(vars, null, 2));
  
  await browser.close();
}
run();
