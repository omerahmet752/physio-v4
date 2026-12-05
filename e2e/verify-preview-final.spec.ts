import { test, expect } from '@playwright/test';

const PREVIEW_URL = 'http://localhost:3004';

const VIEWPORTS = [
  { width: 320, height: 568, name: '320px' },
  { width: 390, height: 844, name: '390px' },
  { width: 412, height: 915, name: '412px' },
];

test.describe('Final Preview Verification', () => {
  for (const viewport of VIEWPORTS) {
    test(`Contact page readability at ${viewport.name}`, async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto(`${PREVIEW_URL}/iletisim`, { waitUntil: 'networkidle' });
      await page.waitForTimeout(1500);

      const mainText = await page.locator('main').textContent();
      console.log(`\n${viewport.name} Contact:`);
      console.log(`  Phone: ${mainText?.includes('+90 535 684 23 81')}`);
      console.log(`  Email: ${mainText?.includes('merhaba@eminesevdecelenk.com')}`);
      console.log(`  Address: ${mainText?.includes('Tınaztepe Sk. No:24 D:1')}`);
      console.log(`  Hours: ${mainText?.includes('09:00') && mainText?.includes('18:00')}`);

      // Check header on contact page (light variant)
      const brand = await page.locator('header a[href="/"] span').first().evaluate((el) => {
        const cs = window.getComputedStyle(el);
        return { color: cs.color, textShadow: cs.textShadow };
      });
      const subtitle = await page.locator('header a[href="/"] span').nth(1).evaluate((el) => {
        const cs = window.getComputedStyle(el);
        return { color: cs.color, textShadow: cs.textShadow };
      });
      console.log(`  Brand color: ${brand.color}, textShadow: ${brand.textShadow}`);
      console.log(`  Subtitle color: ${subtitle.color}, textShadow: ${subtitle.textShadow}`);

      await page.screenshot({ path: `e2e/screenshots/final-contact-${viewport.name}.png`, fullPage: false });
    });

    test(`Home page header dark variant at ${viewport.name}`, async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto(PREVIEW_URL, { waitUntil: 'networkidle' });
      await page.waitForTimeout(1500);

      // Before scroll
      const brandBefore = await page.locator('header a[href="/"] span').first().evaluate((el) => {
        const cs = window.getComputedStyle(el);
        return { color: cs.color, textShadow: cs.textShadow };
      });
      const subtitleBefore = await page.locator('header a[href="/"] span').nth(1).evaluate((el) => {
        const cs = window.getComputedStyle(el);
        return { color: cs.color, textShadow: cs.textShadow };
      });

      // Scroll to trigger glassmorphism
      await page.evaluate(() => window.scrollTo(0, 400));
      await page.waitForTimeout(800);

      const brandAfter = await page.locator('header a[href="/"] span').first().evaluate((el) => {
        const cs = window.getComputedStyle(el);
        return { color: cs.color, textShadow: cs.textShadow };
      });
      const subtitleAfter = await page.locator('header a[href="/"] span').nth(1).evaluate((el) => {
        const cs = window.getComputedStyle(el);
        return { color: cs.color, textShadow: cs.textShadow };
      });
      const headerAfter = await page.locator('header').evaluate((el) => {
        const cs = window.getComputedStyle(el);
        return { backdrop: cs.backdropFilter };
      });

      console.log(`\n${viewport.name} Home Header:`);
      console.log(`  Brand before: ${brandBefore.color}, shadow: ${brandBefore.textShadow}`);
      console.log(`  Brand after: ${brandAfter.color}, shadow: ${brandAfter.textShadow}`);
      console.log(`  Subtitle before: ${subtitleBefore.color}, shadow: ${subtitleBefore.textShadow}`);
      console.log(`  Subtitle after: ${subtitleAfter.color}, shadow: ${subtitleAfter.textShadow}`);
      console.log(`  Backdrop: ${headerAfter.backdrop}`);

      await page.screenshot({ path: `e2e/screenshots/final-home-${viewport.name}.png`, fullPage: false });
    });

    test(`Scroll animations at ${viewport.name}`, async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto(PREVIEW_URL, { waitUntil: 'networkidle' });
      await page.waitForTimeout(1500);

      await page.evaluate(() => new Promise(r => {
        let pos = 0;
        const step = () => { pos += 100; window.scrollTo(0, pos);
          if (pos < document.body.scrollHeight) requestAnimationFrame(step); else r(true); };
        step();
      }));
      await page.waitForTimeout(2000);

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
            return { opacity: cs.opacity };
          });
          if (!visible || styles.opacity !== '1') allVisible = false;
        }
      }
      console.log(`\n${viewport.name} Scroll animations: all sections visible with opacity=1: ${allVisible}`);

      await page.screenshot({ path: `e2e/screenshots/final-home-scroll-${viewport.name}.png`, fullPage: false });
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
        return { bottom: cs.bottom, left: cs.left, right: cs.right, width: cs.width, height: cs.height, boxShadow: cs.boxShadow };
      });

      const main = page.locator('main');
      const mainBox = await main.boundingBox();
      let overlaps = false;
      if (box && mainBox) overlaps = box.bottom > mainBox.y && box.y < mainBox.y + mainBox.height;

      console.log(`\n${viewport.name} AI Bubble:`);
      console.log(`  Box: ${JSON.stringify(box)}`);
      console.log(`  Styles: ${JSON.stringify(styles)}`);
      console.log(`  Overlaps main: ${overlaps}`);

      await page.screenshot({ path: `e2e/screenshots/final-bubble-${viewport.name}.png`, fullPage: false });
    });
  }
});
