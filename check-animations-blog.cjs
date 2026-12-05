const { chromium } = require('playwright');

const PROD_URL = 'https://physio-v2.vercel.app';

async function run() {
  const browser = await chromium.launch({ headless: true });
  
  // Check blog page for Turkish capitalization
  console.log('=== Blog Page Turkish Check ===');
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(`${PROD_URL}/blog`, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(2000);
  
  const blogText = await page.textContent('body');
  
  // Check for lowercase Turkish words that should be capitalized
  const checks = [
    'spor-yaralanmaları', 'bel-ağrısı', 'fizyoterapi',
    'ortopedik', 'nörolojik', 'spor', 'rehabilitasyon'
  ];
  
  checks.forEach(word => {
    const regex = new RegExp(`\\b${word}\\b`, 'gi');
    const matches = blogText.match(regex);
    if (matches) {
      matches.forEach(m => {
        if (m === m.toLowerCase() && m !== 've' && m !== 'ile' && m !== 'için') {
          console.log(`  LOWERCASE ISSUE: "${m}" should be capitalized`);
        }
      });
    }
  });
  
  // Check for proper capitalized versions
  const proper = ['Spor Yaralanmaları', 'Bel Ağrısı', 'Fizyoterapi', 'Ortopedik', 'Nörolojik', 'Spor', 'Rehabilitasyon'];
  proper.forEach(w => {
    if (blogText.includes(w)) {
      console.log(`  ✅ Found proper: ${w}`);
    }
  });
  
  await ctx.close();
  
  // Check V10 animations on Home page
  console.log('\n=== V10 Animations Check ===');
  const ctx2 = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page2 = await ctx2.newPage();
  await page2.goto(PROD_URL, { waitUntil: 'networkidle', timeout: 60000 });
  await page2.waitForTimeout(2000);
  
  // Check for GSAP ScrollTrigger
  const gsapInfo = await page2.evaluate(() => {
    return {
      gsap: typeof window.gsap !== 'undefined',
      scrollTrigger: typeof window.ScrollTrigger !== 'undefined',
      gsapVersion: window.gsap?.version,
    };
  });
  console.log('GSAP:', gsapInfo);
  
  // Check for animated elements
  const animatedElements = await page2.evaluate(() => {
    const elements = document.querySelectorAll('[style*="transform"], [style*="opacity"], [class*="animate"], [class*="reveal"]');
    return elements.length;
  });
  console.log('Elements with transform/opacity/animate classes:', animatedElements);
  
  // Scroll and check for animation triggers
  for (let i = 0; i < 5; i++) {
    await page2.evaluate((y) => window.scrollTo({ top: y, behavior: 'smooth' }), i * 800);
    await page2.waitForTimeout(800);
    
    const animated = await page2.evaluate(() => {
      const elements = document.querySelectorAll('[style*="transform"], [style*="opacity"]');
      let count = 0;
      elements.forEach(el => {
        const cs = window.getComputedStyle(el);
        if (cs.transform !== 'none' || cs.opacity !== '1') count++;
      });
      return count;
    });
    console.log(`  Scroll ${i*800}px: ${animated} animated elements`);
  }
  
  await ctx2.close();
  
  // Check for hidden content from animations (opacity 0 elements with content)
  console.log('\n=== Hidden Content Check ===');
  const ctx3 = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page3 = await ctx3.newPage();
  await page3.goto(PROD_URL, { waitUntil: 'networkidle', timeout: 60000 });
  await page3.waitForTimeout(3000); // Wait for animations to complete
  
  const hiddenContent = await page3.evaluate(() => {
    const issues = [];
    const elements = document.querySelectorAll('*');
    elements.forEach(el => {
      const cs = window.getComputedStyle(el);
      if (cs.opacity === '0' && cs.display !== 'none' && cs.visibility !== 'hidden') {
        const text = el.textContent?.trim();
        if (text && text.length > 10) {
          issues.push({ tag: el.tagName, class: el.className, text: text.substring(0, 100), opacity: cs.opacity });
        }
      }
    });
    return issues;
  });
  
  console.log('Hidden content (opacity 0):', hiddenContent.length);
  hiddenContent.slice(0, 5).forEach(h => console.log(`  ${h.tag}.${h.class}: "${h.text}"`));
  
  await ctx3.close();
  await browser.close();
  console.log('\n✅ Animations & blog check complete');
}

run().catch(console.error);
