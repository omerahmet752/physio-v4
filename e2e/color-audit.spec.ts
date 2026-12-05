import { test, expect } from '@playwright/test';

const PAGES = [
  { url: '/', name: 'Home' },
  { url: '/iletisim', name: 'Contact' },
  { url: '/hizmetler', name: 'Services' },
  { url: '/randevu', name: 'Randevu' },
  { url: '/hastaliklar', name: 'Conditions' },
  { url: '/blog', name: 'Blog' },
  { url: '/#yaklasim', name: 'Approach' },
];

test.describe('Color Contrast Audit', () => {
  for (const page of PAGES) {
    test(`${page.name} - text on light backgrounds`, async ({ page: p }) => {
      await p.goto(page.url, { waitUntil: 'networkidle' });
      await p.waitForTimeout(1000);
      
      // Find all text elements on light backgrounds
      const issues = await p.evaluate(() => {
        const results: Array<{el: string, color: string, bg: string, contrast: number, text: string}> = [];
        const elements = document.querySelectorAll('p, h1, h2, h3, h4, h5, h6, span, a, button, label, li, dt, dd');
        
        elements.forEach(el => {
          const cs = window.getComputedStyle(el);
          const color = cs.color;
          const bg = cs.backgroundColor;
          
          // Parse RGB
          const parseRGB = (s: string) => {
            const m = s.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
            return m ? [parseInt(m[1]), parseInt(m[2]), parseInt(m[3])] : null;
          };
          
          const fg = parseRGB(color);
          const bgCol = parseRGB(bg);
          
          if (fg && bgCol && bgCol[0] > 200 && bgCol[1] > 200 && bgCol[2] > 200) {
            // Light background - check if text is dark enough
            const luminance = (r: number, g: number, b: number) => {
              const rsrgb = r/255, gsrgb = g/255, bsrgb = b/255;
              const rlin = rsrgb <= 0.03928 ? rsrgb/12.92 : Math.pow((rsrgb+0.055)/1.055, 2.4);
              const glin = gsrgb <= 0.03928 ? gsrgb/12.92 : Math.pow((gsrgb+0.055)/1.055, 2.4);
              const blin = bsrgb <= 0.03928 ? bsrgb/12.92 : Math.pow((bsrgb+0.055)/1.055, 2.4);
              return 0.2126*rlin + 0.7152*glin + 0.0722*blin;
            };
            
            const L1 = luminance(fg[0], fg[1], fg[2]);
            const L2 = luminance(bgCol[0], bgCol[1], bgCol[2]);
            const contrast = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
            
            if (contrast < 4.5) { // WCAG AA
              results.push({
                el: el.tagName.toLowerCase() + (el.className ? '.' + el.className.split(' ')[0] : ''),
                color: `rgb(${fg.join(',')})`,
                bg: `rgb(${bgCol.join(',')})`,
                contrast: Math.round(contrast * 100) / 100,
                text: el.textContent?.slice(0, 60) || ''
              });
            }
          }
        });
        return results;
      });
      
      if (issues.length > 0) {
        console.log(`\n=== ${page.name} LOW CONTRAST ON LIGHT BG ===`);
        issues.forEach(i => console.log(`  ${i.contrast}: ${i.el} - "${i.text}" (fg=${i.color} bg=${i.bg})`));
      } else {
        console.log(`\n=== ${page.name} - No low contrast issues on light BG ===`);
      }
    });
    
    test(`${page.name} - text on dark backgrounds`, async ({ page: p }) => {
      await p.goto(page.url, { waitUntil: 'networkidle' });
      await p.waitForTimeout(1000);
      
      const issues = await p.evaluate(() => {
        const results: Array<{el: string, color: string, bg: string, contrast: number, text: string}> = [];
        const elements = document.querySelectorAll('p, h1, h2, h3, h4, h5, h6, span, a, button, label, li, dt, dd');
        
        elements.forEach(el => {
          const cs = window.getComputedStyle(el);
          const color = cs.color;
          const bg = cs.backgroundColor;
          
          const parseRGB = (s: string) => {
            const m = s.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
            return m ? [parseInt(m[1]), parseInt(m[2]), parseInt(m[3])] : null;
          };
          
          const fg = parseRGB(color);
          const bgCol = parseRGB(bg);
          
          if (fg && bgCol && bgCol[0] < 100 && bgCol[1] < 100 && bgCol[2] < 100) {
            // Dark background - check if text is light enough
            const luminance = (r: number, g: number, b: number) => {
              const rsrgb = r/255, gsrgb = g/255, bsrgb = b/255;
              const rlin = rsrgb <= 0.03928 ? rsrgb/12.92 : Math.pow((rsrgb+0.055)/1.055, 2.4);
              const glin = gsrgb <= 0.03928 ? gsrgb/12.92 : Math.pow((gsrgb+0.055)/1.055, 2.4);
              const blin = bsrgb <= 0.03928 ? bsrgb/12.92 : Math.pow((bsrgb+0.055)/1.055, 2.4);
              return 0.2126*rlin + 0.7152*glin + 0.0722*blin;
            };
            
            const L1 = luminance(fg[0], fg[1], fg[2]);
            const L2 = luminance(bgCol[0], bgCol[1], bgCol[2]);
            const contrast = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
            
            if (contrast < 4.5) {
              results.push({
                el: el.tagName.toLowerCase() + (el.className ? '.' + el.className.split(' ')[0] : ''),
                color: `rgb(${fg.join(',')})`,
                bg: `rgb(${bgCol.join(',')})`,
                contrast: Math.round(contrast * 100) / 100,
                text: el.textContent?.slice(0, 60) || ''
              });
            }
          }
        });
        return results;
      });
      
      if (issues.length > 0) {
        console.log(`\n=== ${page.name} LOW CONTRAST ON DARK BG ===`);
        issues.forEach(i => console.log(`  ${i.contrast}: ${i.el} - "${i.text}" (fg=${i.color} bg=${i.bg})`));
      } else {
        console.log(`\n=== ${page.name} - No low contrast issues on dark BG ===`);
      }
    });
  }
});
