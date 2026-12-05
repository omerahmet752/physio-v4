import { test, expect } from '@playwright/test';

test('Contact page - actual pixel verification at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('http://localhost:3004/iletisim', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);
  
  // Full page screenshot
  await page.screenshot({ path: 'e2e/screenshots/contact-final-320px-full.png', fullPage: true });
  // Viewport screenshot (what user sees)
  await page.screenshot({ path: 'e2e/screenshots/contact-final-320px-viewport.png', fullPage: false });
  
  // Check specific text elements for computed styles
  const checks = await page.evaluate(() => {
    const results: Record<string, {visible: boolean, color: string, fontSize: string, text: string}> = {};
    
    // Address card
    const addrCard = document.querySelector('.surface-ivory.border.border-border.rounded-2xl');
    if (addrCard) {
      const addrText = addrCard.querySelector('address');
      const phoneLink = addrCard.querySelector('a[href^="tel:"]');
      const hoursText = addrCard.querySelector('p.text-xs');
      
      if (addrText) {
        const cs = window.getComputedStyle(addrText);
        results.address = {
          visible: cs.visibility !== 'hidden' && cs.opacity !== '0',
          color: cs.color,
          fontSize: cs.fontSize,
          text: addrText.textContent?.slice(0, 50) || ''
        };
      }
      if (phoneLink) {
        const cs = window.getComputedStyle(phoneLink);
        results.phone = {
          visible: cs.visibility !== 'hidden' && cs.opacity !== '0',
          color: cs.color,
          fontSize: cs.fontSize,
          text: phoneLink.textContent?.slice(0, 30) || ''
        };
      }
      if (hoursText) {
        const cs = window.getComputedStyle(hoursText);
        results.hours = {
          visible: cs.visibility !== 'hidden' && cs.opacity !== '0',
          color: cs.color,
          fontSize: cs.fontSize,
          text: hoursText.textContent?.slice(0, 50) || ''
        };
      }
    }
    
    // Email card
    const emailCard = document.querySelectorAll('.surface-ivory.border.border-border.rounded-2xl')[2];
    if (emailCard) {
      const emailLink = emailCard.querySelector('a[href^="mailto:"]');
      if (emailLink) {
        const cs = window.getComputedStyle(emailLink);
        results.email = {
          visible: cs.visibility !== 'hidden' && cs.opacity !== '0',
          color: cs.color,
          fontSize: cs.fontSize,
          text: emailLink.textContent?.slice(0, 50) || ''
        };
      }
    }
    
    return results;
  });
  
  console.log('\n=== CONTACT INFO VISIBILITY AT 320px ===');
  Object.entries(checks).forEach(([key, val]) => {
    console.log(`${key}: visible=${val.visible}, color=${val.color}, size=${val.fontSize}, text="${val.text}"`);
  });
});
