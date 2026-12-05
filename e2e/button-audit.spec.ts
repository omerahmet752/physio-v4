import { test, expect } from '@playwright/test';

test('Champagne buttons text color - Home', async ({ page }) => {
  await page.goto('http://localhost:3004', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);
  
  const buttons = await page.evaluate(() => {
    const results = [];
    const btns = document.querySelectorAll('a[href="/randevu"], button, a[class*="bg-champagne"]');
    btns.forEach(btn => {
      const cs = window.getComputedStyle(btn);
      const bg = cs.backgroundColor;
      const color = cs.color;
      const text = btn.textContent?.trim().slice(0, 30) || '';
      
      const parseRGB = (s: string) => {
        const m = s.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
        return m ? [parseInt(m[1]), parseInt(m[2]), parseInt(m[3])] : null;
      };
      
      const bgCol = parseRGB(bg);
      const fg = parseRGB(color);
      
      // Check if background is champagne-ish
      const isChampagne = bgCol && bgCol[0] > 180 && bgCol[1] > 150 && bgCol[2] < 120;
      
      if (isChampagne) {
        results.push({
          text,
          fg: fg ? `rgb(${fg.join(',')})` : color,
          bg: bgCol ? `rgb(${bgCol.join(',')})` : bg,
          isDeepForest: fg && fg[0] < 50 && fg[1] < 60 && fg[2] < 50,
        });
      }
    });
    return results;
  });
  
  console.log('\n=== CHAMPAGNE BUTTONS HOME ===');
  buttons.forEach(b => {
    const status = b.isDeepForest ? '✅' : '❌';
    console.log(`  ${status} "${b.text}" - text: ${b.fg}, bg: ${b.bg}`);
  });
});

test('Champagne buttons text color - Contact', async ({ page }) => {
  await page.goto('http://localhost:3004/iletisim', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);
  
  const buttons = await page.evaluate(() => {
    const results = [];
    const btns = document.querySelectorAll('a[href="/randevu"], button, a[class*="bg-champagne"]');
    btns.forEach(btn => {
      const cs = window.getComputedStyle(btn);
      const bg = cs.backgroundColor;
      const color = cs.color;
      const text = btn.textContent?.trim().slice(0, 30) || '';
      
      const parseRGB = (s: string) => {
        const m = s.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
        return m ? [parseInt(m[1]), parseInt(m[2]), parseInt(m[3])] : null;
      };
      
      const bgCol = parseRGB(bg);
      const fg = parseRGB(color);
      
      const isChampagne = bgCol && bgCol[0] > 180 && bgCol[1] > 150 && bgCol[2] < 120;
      
      if (isChampagne) {
        results.push({
          text,
          fg: fg ? `rgb(${fg.join(',')})` : color,
          bg: bgCol ? `rgb(${bgCol.join(',')})` : bg,
          isDeepForest: fg && fg[0] < 50 && fg[1] < 60 && fg[2] < 50,
        });
      }
    });
    return results;
  });
  
  console.log('\n=== CHAMPAGNE BUTTONS CONTACT ===');
  buttons.forEach(b => {
    const status = b.isDeepForest ? '✅' : '❌';
    console.log(`  ${status} "${b.text}" - text: ${b.fg}, bg: ${b.bg}`);
  });
});

test('Champagne buttons text color - Randevu', async ({ page }) => {
  await page.goto('http://localhost:3004/randevu', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);
  
  const buttons = await page.evaluate(() => {
    const results = [];
    const btns = document.querySelectorAll('a[href="/randevu"], button, a[class*="bg-champagne"]');
    btns.forEach(btn => {
      const cs = window.getComputedStyle(btn);
      const bg = cs.backgroundColor;
      const color = cs.color;
      const text = btn.textContent?.trim().slice(0, 30) || '';
      
      const parseRGB = (s: string) => {
        const m = s.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
        return m ? [parseInt(m[1]), parseInt(m[2]), parseInt(m[3])] : null;
      };
      
      const bgCol = parseRGB(bg);
      const fg = parseRGB(color);
      
      const isChampagne = bgCol && bgCol[0] > 180 && bgCol[1] > 150 && bgCol[2] < 120;
      
      if (isChampagne) {
        results.push({
          text,
          fg: fg ? `rgb(${fg.join(',')})` : color,
          bg: bgCol ? `rgb(${bgCol.join(',')})` : bg,
          isDeepForest: fg && fg[0] < 50 && fg[1] < 60 && fg[2] < 50,
        });
      }
    });
    return results;
  });
  
  console.log('\n=== CHAMPAGNE BUTTONS RANDEVU ===');
  buttons.forEach(b => {
    const status = b.isDeepForest ? '✅' : '❌';
    console.log(`  ${status} "${b.text}" - text: ${b.fg}, bg: ${b.bg}`);
  });
});
