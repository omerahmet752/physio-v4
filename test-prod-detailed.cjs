const { chromium } = require('playwright');

const PROD_URL = 'https://physio-v2.vercel.app';

const pages = [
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
    // Check all text elements for contrast on dark backgrounds
    const allText = document.querySelectorAll('p, span, a, h1, h2, h3, h4, h5, h6, li, button, label');
    allText.forEach(el => {
      const cs = window.getComputedStyle(el);
      const color = cs.color;
      const bg = cs.backgroundColor;
      const parentBg = el.parentElement ? window.getComputedStyle(el.parentElement).backgroundColor : 'transparent';
      
      // Check for dark text on dark bg or light text on light bg
      // Dark colors: rgb(0,0,0), rgb(20,46,39) #142E27, rgb(14,36,31) #0E241F
      // Light colors: rgb(255,255,255), rgb(245,242,235) #F5F2EB
      const isDarkColor = (c) => c.includes('rgb(0, 0, 0') || c.includes('rgb(20, 46, 39') || c.includes('rgb(14, 36, 31') || c.includes('rgb(10, 30, 26');
      const isLightColor = (c) => c.includes('rgb(255, 255, 255') || c.includes('rgb(245, 242, 235') || c.includes('rgb(255, 255, 255');
      
      const effectiveBg = bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent' ? bg : parentBg;
      const isDarkBg = isDarkColor(effectiveBg);
      const isLightBg = isLightColor(effectiveBg);
      
      if ((isDarkColor(color) && isDarkBg) || (isLightColor(color) && isLightBg)) {
        issues.push({
          tag: el.tagName,
          text: el.textContent?.trim()?.substring(0, 50),
          color,
          bg: effectiveBg,
          className: el.className
        });
      }
    });
    return issues;
  });
}

async function checkSpacing(page) {
  return await page.evaluate(() => {
    const issues = [];
    // Check for excessive margins/padding
    const all = document.querySelectorAll('*');
    all.forEach(el => {
      const cs = window.getComputedStyle(el);
      const mt = cs.marginTop;
      const mb = cs.marginBottom;
      const pt = cs.paddingTop;
      const pb = cs.paddingBottom;
      
      // Check for values > 100px (likely excessive)
      const parsePx = (v) => parseFloat(v) || 0;
      if (parsePx(mt) > 100 || parsePx(mb) > 100 || parsePx(pt) > 100 || parsePx(pb) > 100) {
        issues.push({
          tag: el.tagName,
          className: el.className,
          marginTop: mt,
          marginBottom: mb,
          paddingTop: pt,
          paddingBottom: pb
        });
      }
    });
    return issues;
  });
}

async function checkTurkishText(page) {
  return await page.evaluate(() => {
    const errors = [];
    // Common Turkish errors to check
    const checks = [
      { wrong: 'fizyoterapi sürecim', correct: 'Fizyoterapi sürecim' },
      { wrong: 'iletişime geçin', correct: 'İletişime geçin' },
      { wrong: 'hakkımızda', correct: 'Hakkımızda' },
      { wrong: 'hizmetlerimiz', correct: 'Hizmetlerimiz' },
      { wrong: 'randevu al', correct: 'Randevu al' },
      { wrong: 'iletişim', correct: 'İletişim' },
    ];
    
    const bodyText = document.body.innerText.toLowerCase();
    checks.forEach(c => {
      if (bodyText.includes(c.wrong.toLowerCase()) && !bodyText.includes(c.correct.toLowerCase())) {
        errors.push({ found: c.wrong, expected: c.correct });
      }
    });
    
    // Check for missing Turkish characters
    const turkishChars = 'ğüşıöçĞÜŞİÖÇ';
    const hasTurkish = [...turkishChars].some(c => bodyText.includes(c.toLowerCase()));
    
    return { errors, hasTurkish };
  });
}

async function run() {
  const browser = await chromium.launch({ headless: true });
  
  for (const vp of viewports) {
    console.log(`\n========== ${vp.name} (${vp.width}x${vp.height}) ==========`);
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
    const page = await ctx.newPage();
    
    for (const pg of pages) {
      try {
        await page.goto(`${PROD_URL}${pg.path}`, { waitUntil: 'networkidle', timeout: 60000 });
        await page.waitForTimeout(2000);
        
        // Scroll to trigger animations
        await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
        await page.waitForTimeout(1000);
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.waitForTimeout(500);
        
        // Check contrast
        const contrastIssues = await checkContrast(page);
        
        // Check spacing
        const spacingIssues = await checkSpacing(page);
        
        // Check Turkish
        const turkish = await checkTurkishText(page);
        
        console.log(`  ${pg.name}: Contrast issues=${contrastIssues.length}, Spacing issues=${spacingIssues.length}, Turkish errors=${turkish.errors.length}, Has Turkish chars=${turkish.hasTurkish}`);
        
        if (contrastIssues.length > 0) {
          console.log('    Contrast:', contrastIssues.slice(0, 3).map(i => `${i.tag}.${i.className}: ${i.color} on ${i.bg}`).join('; '));
        }
        if (spacingIssues.length > 0) {
          console.log('    Spacing:', spacingIssues.slice(0, 3).map(i => `${i.tag}.${i.className}: mt=${i.marginTop} mb=${i.marginBottom}`).join('; '));
        }
        if (turkish.errors.length > 0) {
          console.log('    Turkish:', turkish.errors.map(e => `${e.found}→${e.expected}`).join('; '));
        }
        
      } catch (e) {
        console.log(`  ${pg.name}: ERROR - ${e.message}`);
      }
    }
    
    await ctx.close();
  }
  
  await browser.close();
  console.log('\n✅ Detailed audit complete');
}

run().catch(console.error);
