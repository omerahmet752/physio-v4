import { chromium } from 'playwright';

async function debug() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.goto('http://localhost:3004/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);
  
  const sections = await page.locator('main section[id]').all();
  console.log(`Found ${sections.length} sections`);
  
  for (let i = 0; i < sections.length; i++) {
    const section = sections[i];
    const id = await section.getAttribute('id');
    const box = await section.boundingBox();
    
    const textHeight = await section.evaluate((el) => {
      const texts = Array.from(el.querySelectorAll('p, h1, h2, h3, h4, li, span'));
      let total = 0;
      for (const t of texts) {
        const rect = t.getBoundingClientRect();
        if (rect.height > 0 && rect.width > 0) total += rect.height;
      }
      return total;
    });
    
    console.log(`Section #${i} (id="${id}"): height=${box?.height?.toFixed(2)}, textHeight=${textHeight.toFixed(2)}, ratio=${box && textHeight > 0 ? (box.height / textHeight).toFixed(2) : 'N/A'}`);
    
    if (box && textHeight > 100 && box.height >= textHeight * 4) {
      console.log(`  *** FAILS: ${box.height} >= ${textHeight * 4}`);
    }
  }
  
  await browser.close();
}

debug().catch(console.error);
