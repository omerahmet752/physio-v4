import { test, expect } from '@playwright/test';

const BASE_URL = process.env.BASE_URL || 'http://localhost:3004';
const VIEWPORTS = [
  { width: 320, height: 568, name: '320px' },
  { width: 390, height: 844, name: '390px' },
  { width: 412, height: 915, name: '412px' },
];

test.describe('Visual Audit - Real Pixel Verification', () => {
  for (const viewport of VIEWPORTS) {
    test(`Contact page - fold visibility at ${viewport.name}`, async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto(`${BASE_URL}/iletisim`, { waitUntil: 'networkidle' });
      await page.waitForTimeout(1000);

      await page.screenshot({ path: `e2e/screenshots/audit-contact-${viewport.name}-full.png`, fullPage: true });
      await page.screenshot({ path: `e2e/screenshots/audit-contact-${viewport.name}-viewport.png`, fullPage: false });

      const foldCheck = await page.evaluate(({ vh }) => {
        const cards = document.querySelectorAll('.surface-ivory.border.border-border.rounded-2xl');
        const results = [];
        cards.forEach((card, i) => {
          const rect = card.getBoundingClientRect();
          results.push({
            index: i,
            top: rect.top,
            bottom: rect.bottom,
            height: rect.height,
            inViewport: rect.top < vh && rect.bottom > 0,
            text: card.textContent?.slice(0, 100)
          });
        });
        return results;
      }, { vh: viewport.height });

      console.log(`\n=== ${viewport.name} CONTACT FOLD CHECK ===`);
      foldCheck.forEach(c => console.log(`  Card ${c.index}: top=${c.top.toFixed(0)}, inViewport=${c.inViewport}, text="${c.text}"`));
    });

    test(`Randevu page - spacing at ${viewport.name}`, async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto(`${BASE_URL}/randevu`, { waitUntil: 'networkidle' });
      await page.waitForTimeout(1000);

      await page.screenshot({ path: `e2e/screenshots/audit-randevu-${viewport.name}-full.png`, fullPage: true });
      await page.screenshot({ path: `e2e/screenshots/audit-randevu-${viewport.name}-viewport.png`, fullPage: false });

      const gaps = await page.evaluate(() => {
        const sections = document.querySelectorAll('main section');
        const results = [];
        sections.forEach((sec, i) => {
          const rect = sec.getBoundingClientRect();
          const styles = window.getComputedStyle(sec);
          results.push({
            index: i,
            top: rect.top,
            height: rect.height,
            pt: styles.paddingTop,
            pb: styles.paddingBottom,
            mt: styles.marginTop,
            mb: styles.marginBottom,
            bg: styles.backgroundColor
          });
        });
        return results;
      });

      console.log(`\n=== ${viewport.name} RANDEVU SPACING ===`);
      gaps.forEach(g => console.log(`  Section ${g.index}: top=${g.top.toFixed(0)}, pt=${g.pt}, pb=${g.pb}, mt=${g.mt}, mb=${g.mb}, bg=${g.bg}`));
    });

    test(`Home page - process section & header green check at ${viewport.name}`, async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto(`${BASE_URL}`, { waitUntil: 'networkidle' });
      await page.waitForTimeout(1000);

      const headerBefore = await page.evaluate(() => {
        const header = document.querySelector('header');
        const cs = window.getComputedStyle(header!);
        const brand = header!.querySelector('a[href="/"] span') as HTMLElement;
        const brandCs = window.getComputedStyle(brand);
        const subtitle = header!.querySelector('a[href="/"] span:nth-child(2)') as HTMLElement;
        const subCs = window.getComputedStyle(subtitle);
        return {
          bg: cs.backgroundColor,
          backdrop: cs.backdropFilter,
          brandColor: brandCs.color,
          brandShadow: brandCs.textShadow,
          subColor: subCs.color,
          subShadow: subCs.textShadow,
        };
      });

      await page.evaluate(() => window.scrollTo(0, 400));
      await page.waitForTimeout(800);

      const headerAfter = await page.evaluate(() => {
        const header = document.querySelector('header');
        const cs = window.getComputedStyle(header!);
        const brand = header!.querySelector('a[href="/"] span') as HTMLElement;
        const brandCs = window.getComputedStyle(brand);
        const subtitle = header!.querySelector('a[href="/"] span:nth-child(2)') as HTMLElement;
        const subCs = window.getComputedStyle(subtitle);
        const overlay = header!.querySelector('[aria-hidden="true"]') as HTMLElement;
        const overlayCs = overlay ? window.getComputedStyle(overlay) : null;
        return {
          bg: cs.backgroundColor,
          backdrop: cs.backdropFilter,
          brandColor: brandCs.color,
          brandShadow: brandCs.textShadow,
          subColor: subCs.color,
          subShadow: subCs.textShadow,
          overlayBg: overlayCs?.background,
        };
      });

      const approachData = await page.evaluate(() => {
        const approach = document.querySelector('#yaklasim') as HTMLElement;
        if (!approach) return null;
        const rect = approach.getBoundingClientRect();
        const cs = window.getComputedStyle(approach);
        const cards = approach.querySelectorAll('[class*="rounded"], [class*="card"]');
        return {
          top: rect.top,
          height: rect.height,
          pt: cs.paddingTop,
          pb: cs.paddingBottom,
          bg: cs.backgroundColor,
          cardCount: cards.length
        };
      });

      await page.screenshot({ path: `e2e/screenshots/audit-home-${viewport.name}-scrolled.png`, fullPage: false });

      console.log(`\n=== ${viewport.name} HOME HEADER ===`);
      console.log(`  BEFORE: bg=${headerBefore.bg}, backdrop=${headerBefore.backdrop}`);
      console.log(`  AFTER:  bg=${headerAfter.bg}, backdrop=${headerAfter.backdrop}`);
      console.log(`  OVERLAY: ${headerAfter.overlayBg}`);
      console.log(`  Brand after: ${headerAfter.brandColor}, shadow: ${headerAfter.brandShadow}`);
      console.log(`  Sub after: ${headerAfter.subColor}, shadow: ${headerAfter.subShadow}`);
      console.log(`  GREEN TINT? ${headerAfter.overlayBg?.includes('20, 46, 39') || headerAfter.bg?.includes('20, 46, 39') ? 'YES - PROBLEM' : 'No'}`);
      console.log(`  Approach:`, approachData);
    });
  }
});