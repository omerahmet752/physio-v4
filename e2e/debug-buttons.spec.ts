import { test, expect } from '@playwright/test';

test('Debug buttons', async ({ page }) => {
  await page.goto('http://localhost:3004', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);
  
  const buttons = await page.evaluate(() => {
    const results = [];
    const btns = document.querySelectorAll('a, button');
    btns.forEach(btn => {
      const cs = window.getComputedStyle(btn);
      const bg = cs.backgroundColor;
      const color = cs.color;
      const text = btn.textContent?.trim().slice(0, 30) || '';
      if (bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent' && text) {
        results.push({ text, bg, color });
      }
    });
    return results;
  });
  
  console.log('\n=== ALL BUTTONS WITH BG ===');
  buttons.forEach(b => console.log(`  "${b.text}" - bg: ${b.bg}, color: ${b.color}`));
});
