const { chromium } = require('playwright');

const URL = 'https://physio-v2.vercel.app';
const VIEWPORTS = [
  { width: 320, height: 568, name: '320px' },
  { width: 390, height: 844, name: '390px' },
  { width: 412, height: 915, name: '412px' },
  { width: 1440, height: 900, name: 'desktop' },
];

const PAGES = [
  { path: '/', name: 'home' },
  { path: '/iletisim', name: 'contact' },
  { path: '/hizmetler', name: 'services' },
  { path: '/hastaliklar', name: 'conditions' },
  { path: '/randevu', name: 'booking' },
  { path: '/blog', name: 'blog' },
];

async function run() {
  const browser = await chromium.launch();
  const allResults = [];

  for (const vp of VIEWPORTS) {
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, colorScheme: 'light' });
    const page = await ctx.newPage();
    const viewportResults = { viewport: vp.name, pages: [] };

    for (const pg of PAGES) {
      try {
        await page.goto(URL + pg.path, { waitUntil: 'networkidle', timeout: 60000 });
        await page.waitForTimeout(1500);
        
        // Capture screenshot
        await page.screenshot({ path: `e2e/screenshots/audit-${pg.name}-${vp.name}-full.png`, fullPage: true });
        await page.screenshot({ path: `e2e/screenshots/audit-${pg.name}-${vp.name}-viewport.png`, fullPage: false });

        // Get computed styles for critical elements - pass page path
        const styles = await page.evaluate((pagePath) => {
          const results = {};
          
          // Header brand
          const header = document.querySelector('header');
          const brandLink = header?.querySelector('a[href="/"]');
          const brandSpans = brandLink?.querySelectorAll('span');
          if (brandSpans?.length >= 2) {
            const brandCs = window.getComputedStyle(brandSpans[0]);
            const subCs = window.getComputedStyle(brandSpans[1]);
            results.brand = {
              color: brandCs.color,
              fontSize: brandCs.fontSize,
              textShadow: brandCs.textShadow,
              className: brandSpans[0].className,
            };
            results.subtitle = {
              color: subCs.color,
              fontSize: subCs.fontSize,
              className: brandSpans[1].className,
            };
          }
          
          // Header nav links
          const navLinks = header?.querySelectorAll('nav a:not([href="/"])');
          if (navLinks?.length) {
            results.navLinks = Array.from(navLinks).slice(0, 3).map((el, i) => {
              const cs = window.getComputedStyle(el);
              return { index: i, color: cs.color, className: el.className, text: el.textContent?.trim() };
            });
          }
          
          // Header CTA button
          const cta = header?.querySelector('a[href="/randevu"]');
          if (cta) {
            const cs = window.getComputedStyle(cta);
            results.cta = { color: cs.color, bg: cs.backgroundColor, className: cta.className };
          }
          
          // Hero section (home page)
          if (pagePath === '/') {
            const hero = document.querySelector('main section:first-of-type, [id="hero"], section:has(h1)');
            if (hero) {
              const heroCs = window.getComputedStyle(hero);
              const h1 = hero.querySelector('h1');
              const h1Cs = h1 ? window.getComputedStyle(h1) : null;
              results.hero = {
                bg: heroCs.backgroundColor,
                h1Color: h1Cs?.color,
                h1Class: h1?.className,
              };
            }
          }
          
          // Approach section
          const approach = document.querySelector('#yaklasim');
          if (approach) {
            const cs = window.getComputedStyle(approach);
            results.approach = {
              pt: cs.paddingTop,
              pb: cs.paddingBottom,
              bg: cs.backgroundColor,
              height: approach.getBoundingClientRect().height,
            };
          }
          
          // Contact section cards
          const contactCards = document.querySelectorAll('.surface-ivory, .surface-white, [class*="surface"]');
          if (contactCards.length) {
            results.contactCards = Array.from(contactCards).slice(0, 6).map((card, i) => {
              const cs = window.getComputedStyle(card);
              return { index: i, bg: cs.backgroundColor, color: cs.color, className: card.className, text: card.textContent?.trim().slice(0, 80) };
            });
          }
          
          // Footer
          const footer = document.querySelector('footer');
          if (footer) {
            const cs = window.getComputedStyle(footer);
            const footerLinks = footer.querySelectorAll('a');
            results.footer = {
              bg: cs.backgroundColor,
              linkColors: Array.from(footerLinks).slice(0, 4).map(l => ({ color: window.getComputedStyle(l).color, text: l.textContent?.trim() })),
            };
          }
          
          // Button contrast check
          const buttons = document.querySelectorAll('button, a[class*="bg-champagne"], a[class*="bg-primary"]');
          results.buttons = Array.from(buttons).slice(0, 3).map(btn => {
            const cs = window.getComputedStyle(btn);
            return { color: cs.color, bg: cs.backgroundColor, className: btn.className, text: btn.textContent?.trim() };
          });
          
          // Check for content clipping/hiding
          const allText = document.querySelectorAll('p, h1, h2, h3, h4, span, a, button');
          let hiddenCount = 0;
          allText.forEach(el => {
            const cs = window.getComputedStyle(el);
            const rect = el.getBoundingClientRect();
            if (cs.opacity === '0' || cs.visibility === 'hidden' || cs.display === 'none' || rect.width === 0 || rect.height === 0) {
              hiddenCount++;
            }
          });
          results.hiddenElements = hiddenCount;
          
          return results;
        }, pg.path);
        
        viewportResults.pages.push({ page: pg.name, styles });
        console.log(`✓ ${pg.name} @ ${vp.name}`);
      } catch (e) {
        console.log(`✗ ${pg.name} @ ${vp.name}: ${e.message}`);
        viewportResults.pages.push({ page: pg.name, error: e.message });
      }
    }
    
    await ctx.close();
    allResults.push(viewportResults);
  }
  
  await browser.close();
  
  // Save full results
  const fs = require('fs');
  fs.writeFileSync('e2e/audit-results.json', JSON.stringify(allResults, null, 2));
  console.log('\n=== AUDIT COMPLETE ===');
  console.log('Results saved to e2e/audit-results.json');
  
  // Print summary
  allResults.forEach(vr => {
    console.log(`\n--- ${vr.viewport} ---`);
    vr.pages.forEach(pr => {
      if (pr.error) { console.log(`  ${pr.page}: ERROR - ${pr.error}`); return; }
      const s = pr.styles;
      console.log(`  ${pr.page}:`);
      if (s.brand) console.log(`    Brand: ${s.brand.color} (class: ${s.brand.className})`);
      if (s.navLinks) console.log(`    Nav: ${s.navLinks.map(n => n.color).join(', ')}`);
      if (s.cta) console.log(`    CTA: color=${s.cta.color} bg=${s.cta.bg}`);
      if (s.hero) console.log(`    Hero: bg=${s.hero.bg} h1=${s.hero.h1Color}`);
      if (s.approach) console.log(`    Approach: pt=${s.approach.pt} pb=${s.approach.pb} h=${s.approach.height}`);
      if (s.footer) console.log(`    Footer: bg=${s.footer.bg} links=${s.footer.linkColors.map(l => l.color).join(', ')}`);
      if (s.buttons) console.log(`    Buttons: ${s.buttons.map(b => `${b.color} on ${b.bg}`).join(', ')}`);
      console.log(`    Hidden: ${s.hiddenElements}`);
    });
  });
}

run().catch(console.error);
