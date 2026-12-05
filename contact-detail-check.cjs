const { chromium } = require('playwright');

const URL = 'https://physio-v2.vercel.app';

async function run() {
  const browser = await chromium.launch();
  
  for (const vp of [{ width: 320, height: 568, name: '320px' }, { width: 390, height: 844, name: '390px' }, { width: 412, height: 915, name: '412px' }]) {
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, colorScheme: 'light' });
    const page = await ctx.newPage();
    
    await page.goto(URL + '/iletisim', { waitUntil: 'networkidle', timeout: 60000 });
    await page.waitForTimeout(1500);
    
    const contactData = await page.evaluate(() => {
      const results = {};
      
      // Find all text content in main area
      const main = document.querySelector('main');
      const textElements = main?.querySelectorAll('p, h1, h2, h3, h4, span, a, address, li') || [];
      
      results.textContent = Array.from(textElements).map(el => {
        const cs = window.getComputedStyle(el);
        const rect = el.getBoundingClientRect();
        return {
          tag: el.tagName,
          class: el.className,
          color: cs.color,
          bg: cs.backgroundColor,
          fontSize: cs.fontSize,
          visible: rect.width > 0 && rect.height > 0 && cs.opacity !== '0' && cs.visibility !== 'hidden' && cs.display !== 'none',
          text: el.textContent?.trim().slice(0, 100),
          inViewport: rect.top < window.innerHeight && rect.bottom > 0,
        };
      }).filter(t => t.text.length > 0);
      
      // Check specific contact cards
      const cards = document.querySelectorAll('[class*="rounded"], [class*="card"], .surface-ivory, .surface-white');
      results.cards = Array.from(cards).map((card, i) => {
        const cs = window.getComputedStyle(card);
        const rect = card.getBoundingClientRect();
        return {
          index: i,
          bg: cs.backgroundColor,
          color: cs.color,
          class: card.className,
          rect: { top: rect.top, height: rect.height },
          text: card.textContent?.trim().slice(0, 120),
        };
      });
      
      return results;
    });
    
    console.log(`\n=== ${vp.name} CONTACT PAGE ===`);
    console.log('CARDS:');
    contactData.cards.forEach(c => {
      console.log(`  Card ${c.index}: bg=${c.bg} color=${c.color} top=${c.rect.top.toFixed(0)} h=${c.rect.height.toFixed(0)}`);
      console.log(`    "${c.text}"`);
    });
    
    console.log('\nTEXT ELEMENTS (first 20):');
    contactData.textContent.slice(0, 20).forEach(t => {
      if (t.visible) console.log(`  ✓ ${t.tag}.${t.class?.slice(0,30)}: ${t.color} on ${t.bg} - "${t.text}"`);
      else console.log(`  ✗ ${t.tag}.${t.class?.slice(0,30)}: HIDDEN - ${t.color} on ${t.bg} - "${t.text}"`);
    });
    
    await ctx.close();
  }
  
  await browser.close();
}

run().catch(console.error);
