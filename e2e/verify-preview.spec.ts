import { test, expect } from '@playwright/test';

const PREVIEW_URL = 'https://physio-v2.vercel.app'; // This was deployed as production alias

const VIEWPORTS = [
  { width: 320, height: 568, name: '320px' },
  { width: 390, height: 844, name: '390px' },
  { width: 412, height: 915, name: '412px' },
];

test.describe('Preview Visual Verification', () => {
  for (const viewport of VIEWPORTS) {
    test(`Contact page readability at ${viewport.name}`, async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto(`${PREVIEW_URL}/iletisim`, { waitUntil: 'networkidle' });
      await page.waitForTimeout(1500);

      // Check each contact card for actual rendered visibility
      const cards = page.locator('.surface-ivory.border.border-border.rounded-2xl');
      const cardCount = await cards.count();

      for (let i = 0; i < cardCount; i++) {
        const card = cards.nth(i);
        const visible = await card.isVisible();
        const box = await card.boundingBox();
        
        if (visible && box && box.height > 10) {
          // Check text content is actually readable
          const text = await card.textContent();
          const styles = await card.evaluate((el) => {
            const cs = window.getComputedStyle(el);
            return { color: cs.color, bg: cs.backgroundColor, fontSize: cs.fontSize };
          });
          console.log(`  Card ${i}: visible=${visible}, height=${box.height}px, text="${text?.slice(0,60)}", color=${styles.color}, bg=${styles.bg}, font=${styles.fontSize}`);
        }
      }

      // Verify all contact info present
      const mainText = await page.locator('main').textContent();
      console.log(`  Phone: ${mainText?.includes('+90 535 684 23 81')}`);
      console.log(`  Email: ${mainText?.includes('merhaba@eminesevdecelenk.com')}`);
      console.log(`  Address: ${mainText?.includes('Tınaztepe Sk. No:24 D:1')}`);
      console.log(`  Hours: ${mainText?.includes('09:00') && mainText?.includes('18:00')}`);

      await page.screenshot({ path: `e2e/screenshots/preview-contact-${viewport.name}.png`, fullPage: false });
    });

    test(`Header scrolled readability at ${viewport.name}`, async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto(PREVIEW_URL, { waitUntil: 'networkidle' });
      await page.waitForTimeout(1500);

      // Before scroll
      const headerBefore = await page.locator('header').evaluate((el) => {
        const cs = window.getComputedStyle(el);
        return { bg: cs.backgroundColor, backdrop: cs.backdropFilter };
      });

      // Scroll to trigger glassmorphism
      await page.evaluate(() => window.scrollTo(0, 400));
      await page.waitForTimeout(800);

      const headerAfter = await page.locator('header').evaluate((el) => {
        const cs = window.getComputedStyle(el);
        return { bg: cs.backgroundColor, backdrop: cs.backdropFilter, shadow: cs.boxShadow };
      });

      // Brand and subtitle styles on scrolled header
      const brand = await page.locator('header a[href="/"] span').first().evaluate((el) => {
        const cs = window.getComputedStyle(el);
        return { color: cs.color, textShadow: cs.textShadow, fontSize: cs.fontSize };
      });
      const subtitle = await page.locator('header a[href="/"] span').nth(1).evaluate((el) => {
        const cs = window.getComputedStyle(el);
        return { color: cs.color, textShadow: cs.textShadow, fontSize: cs.fontSize };
      });

      // Nav links
      const navLink = await page.locator('header nav a[href="/hizmetler"]').first().evaluate((el) => {
        const cs = window.getComputedStyle(el);
        return { color: cs.color, textShadow: cs.textShadow };
      });

      console.log(`\n${viewport.name} Header:`);
      console.log(`  Before: bg=${headerBefore.bg}, backdrop=${headerBefore.backdrop}`);
      console.log(`  After: bg=${headerAfter.bg}, backdrop=${headerAfter.backdrop}, shadow=${headerAfter.shadow}`);
      console.log(`  Brand: color=${brand.color}, textShadow=${brand.textShadow}`);
      console.log(`  Subtitle: color=${subtitle.color}, textShadow=${subtitle.textShadow}`);
      console.log(`  Nav link: color=${navLink.color}, textShadow=${navLink.textShadow}`);

      await page.screenshot({ path: `e2e/screenshots/preview-header-${viewport.name}.png`, fullPage: false });
    });

    test(`Scroll animations at ${viewport.name}`, async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto(PREVIEW_URL, { waitUntil: 'networkidle' });
      await page.waitForTimeout(1500);

      // Slow scroll to trigger animations
      await page.evaluate(() => new Promise(r => {
        let pos = 0;
        const step = () => { pos += 100; window.scrollTo(0, pos);
          if (pos < document.body.scrollHeight) requestAnimationFrame(step); else r(true); };
        step();
      }));
      await page.waitForTimeout(2000);

      // Check all sections visible
      const sections = page.locator('section');
      const count = await sections.count();
      let allVisible = true;
      for (let i = 0; i < count; i++) {
        const sec = sections.nth(i);
        const visible = await sec.isVisible();
        const box = await sec.boundingBox();
        if (box && box.height > 50) {
          const styles = await sec.evaluate((el) => {
            const cs = window.getComputedStyle(el);
            return { opacity: cs.opacity, transform: cs.transform };
          });
          if (!visible || styles.opacity !== '1') allVisible = false;
          console.log(`  Section ${i}: visible=${visible}, opacity=${styles.opacity}, height=${box.height}px`);
        }
      }
      console.log(`  All sections visible with opacity=1: ${allVisible}`);

      await page.screenshot({ path: `e2e/screenshots/preview-home-${viewport.name}.png`, fullPage: false });
    });

    test(`AI Bubble at ${viewport.name}`, async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto(PREVIEW_URL, { waitUntil: 'networkidle' });
      await page.waitForTimeout(1500);

      const bubble = page.locator('button[aria-label*="Asistanı aç"]').first();
      if (await bubble.count() === 0) { console.log(`  AI Bubble: NOT FOUND`); return; }

      const box = await bubble.boundingBox();
      const styles = await bubble.evaluate((el) => {
        const cs = window.getComputedStyle(el);
        return { bottom: cs.bottom, left: cs.left, right: cs.right, width: cs.width, height: cs.height, boxShadow: cs.boxShadow, zIndex: cs.zIndex };
      });

      // Check overlap with main
      const main = page.locator('main');
      const mainBox = await main.boundingBox();
      let overlaps = false;
      if (box && mainBox) overlaps = box.bottom > mainBox.y && box.y < mainBox.y + mainBox.height;

      console.log(`\n${viewport.name} AI Bubble:`);
      console.log(`  Box: ${JSON.stringify(box)}`);
      console.log(`  Styles: ${JSON.stringify(styles)}`);
      console.log(`  Overlaps main: ${overlaps}`);

      await page.screenshot({ path: `e2e/screenshots/preview-bubble-${viewport.name}.png`, fullPage: false });
    });
  }
});
