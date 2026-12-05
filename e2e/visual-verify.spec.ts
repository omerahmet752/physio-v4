import { test, expect } from '@playwright/test';

const VIEWPORTS = [
  { width: 320, height: 568, name: '320px' },
  { width: 390, height: 844, name: '390px' },
  { width: 412, height: 915, name: '412px' },
];

test.describe('Post-fix visual verification', () => {
  for (const viewport of VIEWPORTS) {
    test(`Header scrolled + AI bubble at ${viewport.name}`, async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto('/', { waitUntil: 'networkidle' });
      await page.waitForTimeout(1200);

      // ---- AI Bubble (unscrolled, fixed position) ----
      const bubble = page.locator('button[aria-label*="Asistanı aç"]').first();
      const bubbleBox = await bubble.boundingBox();
      const bubbleStyles = await bubble.evaluate((el) => {
        const cs = window.getComputedStyle(el);
        return {
          bottom: cs.bottom, left: cs.left, right: cs.right,
          width: cs.width, height: cs.height,
          boxShadow: cs.boxShadow, zIndex: cs.zIndex,
        };
      });
      console.log(`\n=== ${viewport.name} AI Bubble ===`);
      console.log(`  box: ${JSON.stringify(bubbleBox)}`);
      console.log(`  styles: ${JSON.stringify(bubbleStyles)}`);

      // ---- Header before scroll ----
      const headerBefore = await page.locator('header').evaluate((el) => {
        const cs = window.getComputedStyle(el);
        return { bg: cs.backgroundColor, backdrop: cs.backdropFilter, shadow: cs.boxShadow };
      });
      console.log(`  Header BEFORE scroll: bg=${headerBefore.bg} backdrop=${headerBefore.backdrop}`);

      // ---- Scroll to trigger header glassmorphism ----
      await page.evaluate(() => window.scrollTo(0, 400));
      await page.waitForTimeout(900);

      const headerAfter = await page.locator('header').evaluate((el) => {
        const cs = window.getComputedStyle(el);
        return { bg: cs.backgroundColor, backdrop: cs.backdropFilter, shadow: cs.boxShadow };
      });
      console.log(`  Header AFTER scroll: bg=${headerAfter.bg} backdrop=${headerAfter.backdrop}`);
      console.log(`  Glassmorphism active: ${headerAfter.backdrop !== 'none' && headerAfter.backdrop !== ''}`);

      // ---- Brand readability on scrolled header over varied content ----
      const brand = page.locator('header a[href="/"] span').first();
      const brandStyles = await brand.evaluate((el) => {
        const cs = window.getComputedStyle(el);
        return { color: cs.color, textShadow: cs.textShadow, fontSize: cs.fontSize };
      });
      const subtitle = page.locator('header a[href="/"] span').nth(1);
      const subStyles = await subtitle.evaluate((el) => {
        const cs = window.getComputedStyle(el);
        return { color: cs.color, textShadow: cs.textShadow, fontSize: cs.fontSize };
      });
      console.log(`  Brand: color=${brandStyles.color} size=${brandStyles.fontSize}`);
      console.log(`  Subtitle: color=${subStyles.color} size=${subStyles.fontSize}`);

      // ---- Contact page: verify info above the fold at 320px ----
      await page.goto('/iletisim', { waitUntil: 'networkidle' });
      await page.waitForTimeout(1200);

      const contactChecks = await page.evaluate(() => {
        const main = document.querySelector('main');
        if (!main) return null;
        const text = main.textContent || '';
        const phone = text.includes('+90 535 684 23 81');
        const email = text.includes('merhaba@eminesevdecelenk.com');
        const address = text.includes('Tınaztepe Sk. No:24 D:1');
        const hours = text.includes('09:00') && text.includes('18:00');
        // find first card's vertical offset
        const cards = document.querySelectorAll('.surface-ivory.border.border-border.rounded-2xl');
        const firstCard = cards[0] as HTMLElement | undefined;
        const cardTop = firstCard ? firstCard.getBoundingClientRect().top + window.scrollY : -1;
        return { phone, email, address, hours, cardTop, cardCount: cards.length };
    });
      console.log(`  Contact info: ${JSON.stringify(contactChecks)}`);

      await page.screenshot({
        path: `e2e/screenshots/verify-${viewport.name}-contact.png`,
        fullPage: false,
      });
    });
  }
});
