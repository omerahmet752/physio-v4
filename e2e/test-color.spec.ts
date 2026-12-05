import { test, expect } from '@playwright/test';

test.use({ baseURL: 'http://localhost:3000' });

test('Color contrast test on port 3000', async ({ page }) => {
  await page.goto('/iletisim', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  const issues = await page.evaluate(() => {
    const results = [];
    const elements = document.querySelectorAll('p, h1, h2, h3, h4, h5, h6, span, a, button, label, li, dt, dd');
    
    const parseRGB = (s) => {
      const m = s.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
      return m ? [parseInt(m[1]), parseInt(m[2]), parseInt(m[3])] : null;
    };
    
    const getEffectiveBg = (el) => {
      let current = el;
      while (current && current !== document.body) {
        const cs = window.getComputedStyle(current);
        const bg = cs.backgroundColor;
        const m = bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)/);
        if (m && parseFloat(m[4]) > 0) {
          return [parseInt(m[1]), parseInt(m[2]), parseInt(m[3])];
        }
        const m2 = bg.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
        if (m2) {
          return [parseInt(m2[1]), parseInt(m2[2]), parseInt(m2[3])];
        }
        current = current.parentElement;
      }
      return [245, 242, 235];
    };
    
    elements.forEach(el => {
      const cs = window.getComputedStyle(el);
      const color = cs.color;
      const fg = parseRGB(color);
      const bgCol = getEffectiveBg(el);
      
      if (fg && bgCol) {
        const luminance = (r, g, b) => {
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

  console.log('LOW CONTRAST ISSUES:');
  issues.forEach(i => console.log(`  ${i.contrast}: ${i.el} - "${i.text}" (fg=${i.color} bg=${i.bg})`));
  console.log(`Total: ${issues.length} issues`);
});
