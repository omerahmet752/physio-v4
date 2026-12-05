const { chromium } = require('playwright');

const URL = 'https://physio-v2.vercel.app';

async function run() {
  const browser = await chromium.launch();
  
  for (const vp of [{ width: 320, height: 568, name: '320px' }, { width: 390, height: 844, name: '390px' }]) {
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, colorScheme: 'light' });
    const page = await ctx.newPage();
    
    await page.goto(URL, { waitUntil: 'networkidle', timeout: 60000 });
    await page.waitForTimeout(2000);
    
    // Check initial state of mobile approach section
    const initial = await page.evaluate(() => {
      const approach = document.querySelector('#yaklasim');
      if (!approach) return { error: 'No approach section' };
      const articles = approach.querySelectorAll('article');
      return Array.from(articles).map((art, i) => {
        const cs = window.getComputedStyle(art);
        const rect = art.getBoundingClientRect();
        return {
          index: i,
          opacity: cs.opacity,
          transform: cs.transform,
          inViewport: rect.top < window.innerHeight && rect.bottom > 0,
          class: art.className,
        };
      });
    });
    console.log(`${vp.name} INITIAL:`, JSON.stringify(initial, null, 2));
    
    // Scroll to approach section
    await page.evaluate(() => {
      const el = document.querySelector('#yaklasim');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    });
    await page.waitForTimeout(1500);
    
    const afterScroll = await page.evaluate(() => {
      const approach = document.querySelector('#yaklasim');
      if (!approach) return { error: 'No approach section' };
      const articles = approach.querySelectorAll('article');
      return Array.from(articles).map((art, i) => {
        const cs = window.getComputedStyle(art);
        const rect = art.getBoundingClientRect();
        return {
          index: i,
          opacity: cs.opacity,
          transform: cs.transform,
          inViewport: rect.top < window.innerHeight && rect.bottom > 0,
        };
      });
    });
    console.log(`${vp.name} AFTER SCROLL:`, JSON.stringify(afterScroll, null, 2));
    
    // Check header scroll behavior
    const headerScroll = await page.evaluate(() => {
      const header = document.querySelector('header');
      const cs = window.getComputedStyle(header);
      return { bg: cs.backgroundColor, backdrop: cs.backdropFilter };
    });
    console.log(`${vp.name} HEADER:`, JSON.stringify(headerScroll, null, 2));
    
    await ctx.close();
  }
  
  await browser.close();
}

run().catch(console.error);
