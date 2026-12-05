const { chromium } = require('playwright');

const URL = 'https://physio-v2.vercel.app';
const PAGES = [
  { path: '/', name: 'home', wait: 2000 },
  { path: '/hizmetler', name: 'services', wait: 2000 },
  { path: '/hastaliklar', name: 'conditions', wait: 2000 },
  { path: '/iletisim', name: 'contact', wait: 2000 },
  { path: '/randevu', name: 'booking', wait: 2000 },
  { path: '/blog', name: 'blog', wait: 2000 },
  { path: '/#yaklasim', name: 'approach-section', wait: 2000 },
];

const VIEWPORTS = [
  { width: 320, height: 568, name: 'mobile-320' },
  { width: 390, height: 844, name: 'mobile-390' },
  { width: 412, height: 915, name: 'mobile-412' },
  { width: 1440, height: 900, name: 'desktop' },
];

async function run() {
  const browser = await chromium.launch();
  
  for (const vp of VIEWPORTS) {
    const ctx = await browser.newContext({ 
      viewport: { width: vp.width, height: vp.height },
      colorScheme: 'light'
    });
    const page = await ctx.newPage();
    
    for (const pg of PAGES) {
      try {
        await page.goto(URL + pg.path, { waitUntil: 'networkidle', timeout: 60000 });
        await page.waitForTimeout(pg.wait);
        
        // Full page screenshot
        await page.screenshot({ 
          path: `e2e/screenshots/prod-${pg.name}-${vp.name}-full.png`, 
          fullPage: true 
        });
        
        // Viewport screenshot
        await page.screenshot({ 
          path: `e2e/screenshots/prod-${pg.name}-${vp.name}-viewport.png`, 
          fullPage: false 
        });
        
        console.log(`✓ ${pg.name} @ ${vp.name}`);
      } catch (e) {
        console.log(`✗ ${pg.name} @ ${vp.name}: ${e.message}`);
      }
    }
    
    await ctx.close();
  }
  
  await browser.close();
  console.log('\nAll screenshots captured!');
}

run().catch(console.error);
