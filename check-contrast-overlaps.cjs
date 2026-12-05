const { chromium } = require('playwright');

const PROD_URL = 'https://physio-v2.vercel.app';

const routes = [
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

async function checkContrast(page) {
  return await page.evaluate(() => {
    const issues = [];
    const allText = document.querySelectorAll('p, span, a, h1, h2, h3, h4, h5, h6, li, button, label, div');
    allText.forEach(el => {
      const cs = window.getComputedStyle(el);
      const color = cs.color;
      const bg = cs.backgroundColor;
      // Only check elements with actual text content
      const text = el.textContent?.trim();
      if (!text || text.length > 200) return;
      
      // Check for dark text on dark bg
      const isDarkColor = (c) => c.includes('rgb(0, 0, 0') || c.includes('rgb(20, 46, 39') || c.includes('rgb(14, 36, 31') || c.includes('rgb(10, 30, 26') || c.includes('rgb(32, 40, 36');
      const isLightColor = (c) => c.includes('rgb(255, 255, 255') || c.includes('rgb(245, 242, 235') || c.includes('rgba(255, 255, 255');
      
      // Get effective background (check parents if transparent)
      let effectiveBg = bg;
      let parent = el.parentElement;
      let depth = 0;
      while ((effectiveBg === 'rgba(0, 0, 0, 0)' || effectiveBg === 'transparent') && parent && depth < 5) {
        effectiveBg = window.getComputedStyle(parent).backgroundColor;
        parent = parent.parentElement;
        depth++;
      }
      
      const isDarkBg = isDarkColor(effectiveBg);
      const isLightBg = isLightColor(effectiveBg);
      
      if ((isDarkColor(color) && isDarkBg) || (isLightColor(color) && isLightBg)) {
        issues.push({
          tag: el.tagName,
          className: el.className,
          text: text.substring(0, 50),
          color,
          bg: effectiveBg
        });
      }
    });
    return issues;
  });
}

async function checkOverlaps(page) {
  return await page.evaluate(() => {
    const issues = [];
    const elements = document.querySelectorAll('body *');
    const rects = [];
    elements.forEach(el => {
      const cs = window.getComputedStyle(el);
      // Skip invisible elements
      if (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0') return;
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        rects.push({ el, rect, className: el.className, tagName: el.tagName });
      }
    });
    
    // Check for overlaps
    for (let i = 0; i < rects.length; i++) {
      for (let j = i + 1; j < rects.length; j++) {
        const a = rects[i];
        const b = rects[j];
        // Skip if one contains the other (parent-child)
        if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
        
        const overlap = !(a.rect.right <= b.rect.left || 
                         a.rect.left >= b.rect.right || 
                         a.rect.bottom <= b.rect.top || 
                         a.rect.top >= b.rect.bottom);
        
        if (overlap) {
          // Calculate overlap area
          const overlapWidth = Math.min(a.rect.right, b.rect.right) - Math.max(a.rect.left, b.rect.left);
          const overlapHeight = Math.min(a.rect.bottom, b.rect.bottom) - Math.max(a.rect.top, b.rect.top);
          const overlapArea = overlapWidth * overlapHeight;
          
          // Only report significant overlaps (>100px²)
          if (overlapArea > 100) {
            issues.push({
              a: { tag: a.tagName, class: a.className, rect: { x: a.rect.x, y: a.rect.y, w: a.rect.width, h: a.rect.height } },
              b: { tag: b.tagName, class: b.className, rect: { x: b.rect.x, y: b.rect.y, w: b.rect.width, h: b.rect.height } },
              overlapArea
            });
          }
        }
      }
    }
    return issues.slice(0, 10); // Limit
  });
}

async function run() {
  const browser = await chromium.launch({ headless: true });
  
  for (const vp of viewports) {
    console.log(`\n========== ${vp.name} (${vp.width}x${vp.height}) ==========`);
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
    const page = await ctx.newPage();
    
    for (const route of routes) {
      try {
        await page.goto(`${PROD_URL}${route.path}`, { waitUntil: 'networkidle', timeout: 60000 });
        await page.waitForTimeout(2000);
        
        // Scroll to trigger animations
        await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
        await page.waitForTimeout(1000);
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.waitForTimeout(500);
        
        const contrastIssues = await checkContrast(page);
        const overlapIssues = await checkOverlaps(page);
        
        console.log(`  ${route.name}: Contrast=${contrastIssues.length}, Overlaps=${overlapIssues.length}`);
        
        if (contrastIssues.length > 0) {
          console.log('    Contrast samples:', contrastIssues.slice(0, 3).map(i => `${i.tag}.${i.className}: "${i.text}" ${i.color} on ${i.bg}`).join('; '));
        }
        if (overlapIssues.length > 0) {
          console.log('    Overlaps:', overlapIssues.slice(0, 3).map(i => `${i.a.tag}.${i.a.class} ↔ ${i.b.tag}.${i.b.class} (${i.overlapArea}px²)`).join('; '));
        }
        
      } catch (e) {
        console.log(`  ${route.name}: ERROR - ${e.message}`);
      }
    }
    
    await ctx.close();
  }
  
  await browser.close();
  console.log('\n✅ Contrast & overlap check complete');
}

run().catch(console.error);
