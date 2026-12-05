const { chromium } = require('playwright');

const URL = 'https://physio-v2.vercel.app';
const PAGES = [
  { path: '/', name: 'home', scroll: 0 },
  { path: '/', name: 'home-scrolled', scroll: 800 },
  { path: '/', name: 'home-approach', scroll: 3500 },
  { path: '/iletisim', name: 'contact', scroll: 0 },
  { path: '/iletisim', name: 'contact-scrolled', scroll: 800 },
  { path: '/hizmetler', name: 'services', scroll: 0 },
  { path: '/hastaliklar', name: 'conditions', scroll: 0 },
  { path: '/randevu', name: 'booking', scroll: 0 },
  { path: '/blog', name: 'blog', scroll: 0 },
];

const VIEWPORTS = [
  { width: 320, height: 568, name: '320px' },
  { width: 390, height: 844, name: '390px' },
  { width: 412, height: 915, name: '412px' },
  { width: 1440, height: 900, name: 'desktop' },
];

async function run() {
  const browser = await chromium.launch();
  
  for (const vp of VIEWPORTS) {
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, colorScheme: 'light' });
    const page = await ctx.newPage();
    
    for (const pg of PAGES) {
      try {
        await page.goto(URL + pg.path, { waitUntil: 'networkidle', timeout: 60000 });
        await page.waitForTimeout(1000);
        
        if (pg.scroll > 0) {
          await page.evaluate((y) => window.scrollTo(0, y), pg.scroll);
          await page.waitForTimeout(800);
        }
        
        await page.screenshot({ path: `e2e/screenshots/final-${pg.name}-${vp.name}-full.png`, fullPage: true });
        await page.screenshot({ path: `e2e/screenshots/final-${pg.name}-${vp.name}-viewport.png`, fullPage: false });
        console.log(`✓ ${pg.name} @ ${vp.name}`);
      } catch (e) {
        console.log(`✗ ${pg.name} @ ${vp.name}: ${e.message}`);
      }
    }
    
    await ctx.close();
  }
  
  await browser.close();
  console.log('\nAll final screenshots captured!');
}

run().catch(console.error);
