import { test, expect } from '@playwright/test';

const MOBILE_VIEWPORTS = [
  { width: 320, height: 568, name: '320px' },
  { width: 390, height: 844, name: '390px' },
  { width: 412, height: 915, name: '412px' },
];

const EXPECTED_CONTACT_INFO = {
  phone: '+90 535 684 23 81',
  email: 'merhaba@eminesevdecelenk.com',
  address: 'Tınaztepe Sk. No:24 D:1',
  hours: '09:00 – 18:00',
};

test.describe('Contact Page Visual Diagnostic', () => {
  for (const viewport of MOBILE_VIEWPORTS) {
    test(`Contact page at ${viewport.name}`, async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto('/iletisim', { waitUntil: 'networkidle' });

      // Wait for fonts and any animations
      await page.waitForTimeout(1000);

      // Capture full page screenshot
      await page.screenshot({
        path: `e2e/screenshots/contact-${viewport.name}-full.png`,
        fullPage: true,
      });

      // Check computed styles for contact cards
      const contactCards = page.locator('.surface-ivory.border.border-border.rounded-2xl');
      const cardCount = await contactCards.count();

      console.log(`\n=== ${viewport.name} - Contact Cards Found: ${cardCount} ===`);

      for (let i = 0; i < cardCount; i++) {
        const card = contactCards.nth(i);
        const isVisible = await card.isVisible();
        const boundingBox = await card.boundingBox();

        if (!isVisible) {
          console.log(`  Card ${i}: NOT VISIBLE`);
          continue;
        }

        if (!boundingBox || boundingBox.height < 10) {
          console.log(`  Card ${i}: ZERO/NEAR-ZERO HEIGHT (${boundingBox?.height}px)`);
          continue;
        }

        // Get computed styles
        const styles = await card.evaluate((el) => {
          const cs = window.getComputedStyle(el);
          return {
            opacity: cs.opacity,
            visibility: cs.visibility,
            display: cs.display,
            color: cs.color,
            backgroundColor: cs.backgroundColor,
            fontSize: cs.fontSize,
            lineHeight: cs.lineHeight,
            height: cs.height,
            minHeight: cs.minHeight,
            overflow: cs.overflow,
            clipPath: cs.clipPath,
            transform: cs.transform,
          };
        });

        console.log(`  Card ${i}: visible=${isVisible}, height=${boundingBox.height}px, opacity=${styles.opacity}, color=${styles.color}, bg=${styles.backgroundColor}`);

        // Check child elements
        const children = card.locator('*');
        const childCount = await children.count();
        for (let j = 0; j < Math.min(childCount, 10); j++) {
          const child = children.nth(j);
          const childVisible = await child.isVisible();
          const childBox = await child.boundingBox();
          if (childVisible && childBox && childBox.height > 0) {
            const text = await child.textContent();
            if (text && text.trim().length > 0) {
              const childStyles = await child.evaluate((el) => {
                const cs = window.getComputedStyle(el);
                return {
                  color: cs.color,
                  opacity: cs.opacity,
                  visibility: cs.visibility,
                  display: cs.display,
                  fontSize: cs.fontSize,
                };
              });
              console.log(`    Child ${j}: "${text.trim().slice(0,50)}" color=${childStyles.color} opacity=${childStyles.opacity} fontSize=${childStyles.fontSize}`);
            }
          }
        }
      }

      // Check for expected contact info text content
      const pageText = await page.locator('main').textContent();
      console.log(`\n  Page text contains:`);
      console.log(`    Phone: ${pageText?.includes(EXPECTED_CONTACT_INFO.phone)}`);
      console.log(`    Email: ${pageText?.includes(EXPECTED_CONTACT_INFO.email)}`);
      console.log(`    Address: ${pageText?.includes(EXPECTED_CONTACT_INFO.address)}`);
      console.log(`    Hours: ${pageText?.includes(EXPECTED_CONTACT_INFO.hours)}`);

      // Check header
      const header = page.locator('header');
      const headerStyles = await header.evaluate((el) => {
        const cs = window.getComputedStyle(el);
        return {
          backgroundColor: cs.backgroundColor,
          backdropFilter: cs.backdropFilter,
          boxShadow: cs.boxShadow,
        };
      });
      console.log(`\n  Header: bg=${headerStyles.backgroundColor}, backdrop=${headerStyles.backdropFilter}`);

      const brandName = page.locator('header a[href="/"] span').first();
      const brandStyles = await brandName.evaluate((el) => {
        const cs = window.getComputedStyle(el);
        return {
          color: cs.color,
          textShadow: cs.textShadow,
          fontSize: cs.fontSize,
        };
      });
      const subtitle = page.locator('header a[href="/"] span').nth(1);
      const subtitleStyles = await subtitle.evaluate((el) => {
        const cs = window.getComputedStyle(el);
        return {
          color: cs.color,
          textShadow: cs.textShadow,
          fontSize: cs.fontSize,
        };
      });
      console.log(`  Brand: color=${brandStyles.color}, textShadow=${brandStyles.textShadow}`);
      console.log(`  Subtitle: color=${subtitleStyles.color}, textShadow=${subtitleStyles.textShadow}`);

      // Check AI bubble
      const bubble = page.locator('button:has(svg[data-testid="message-square"])').first();
      if (await bubble.count() > 0) {
        const bubbleStyles = await bubble.evaluate((el) => {
          const cs = window.getComputedStyle(el);
          return {
            position: cs.position,
            bottom: cs.bottom,
            left: cs.left,
            width: cs.width,
            height: cs.height,
            boxShadow: cs.boxShadow,
            zIndex: cs.zIndex,
          };
        });
        console.log(`\n  AI Bubble: ${JSON.stringify(bubbleStyles)}`);
      }

      // Scroll to trigger animations and re-check
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await page.waitForTimeout(1000);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(500);

      // Final screenshot after scroll
      await page.screenshot({
        path: `e2e/screenshots/contact-${viewport.name}-after-scroll.png`,
        fullPage: true,
      });
    });
  }
});

test.describe('Home Page Visual Diagnostic', () => {
  for (const viewport of MOBILE_VIEWPORTS) {
    test(`Home page scroll animations at ${viewport.name}`, async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto('/', { waitUntil: 'networkidle' });
      await page.waitForTimeout(1000);

      // Check hero
      const hero = page.locator('section').first();
      const heroVisible = await hero.isVisible();
      console.log(`\n${viewport.name} Hero visible: ${heroVisible}`);

      // Scroll down slowly to trigger animations
      await page.evaluate(() => {
        return new Promise(resolve => {
          let pos = 0;
          const step = () => {
            pos += 100;
            window.scrollTo(0, pos);
            if (pos < document.body.scrollHeight) {
              requestAnimationFrame(step);
            } else {
              resolve(true);
            }
          };
          step();
        });
      });
      await page.waitForTimeout(1500);

      await page.screenshot({
        path: `e2e/screenshots/home-${viewport.name}-after-scroll.png`,
        fullPage: true,
      });

      // Check sections for visibility
      const sections = page.locator('section');
      const sectionCount = await sections.count();
      for (let i = 0; i < sectionCount; i++) {
        const section = sections.nth(i);
        const visible = await section.isVisible();
        const box = await section.boundingBox();
        if (box && box.height > 50) {
          const styles = await section.evaluate((el) => {
            const cs = window.getComputedStyle(el);
            return { opacity: cs.opacity, transform: cs.transform };
          });
          console.log(`  Section ${i}: visible=${visible}, height=${box.height}px, opacity=${styles.opacity}`);
        }
      }
    });
  }
});

test.describe('AI Assistant Bubble Diagnostic', () => {
  for (const viewport of MOBILE_VIEWPORTS) {
    test(`AI Bubble at ${viewport.name}`, async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto('/', { waitUntil: 'networkidle' });
      await page.waitForTimeout(1000);

      const bubble = page.locator('button[aria-label*="Asistanı aç"]').first();
      if (await bubble.count() === 0) {
        console.log(`\n${viewport.name}: AI Bubble NOT FOUND`);
        return;
      }

      const box = await bubble.boundingBox();
      const styles = await bubble.evaluate((el) => {
        const cs = window.getComputedStyle(el);
        return {
          position: cs.position,
          bottom: cs.bottom,
          left: cs.left,
          right: cs.right,
          width: cs.width,
          height: cs.height,
          boxShadow: cs.boxShadow,
          zIndex: cs.zIndex,
          borderRadius: cs.borderRadius,
        };
      });

      console.log(`\n${viewport.name} AI Bubble:`);
      console.log(`  Box: ${JSON.stringify(box)}`);
      console.log(`  Styles: ${JSON.stringify(styles)}`);

      // Check if it overlaps content
      const main = page.locator('main');
      const mainBox = await main.boundingBox();
      if (box && mainBox) {
        const overlaps = box.bottom > mainBox.y && box.y < mainBox.y + mainBox.height;
        console.log(`  Overlaps main content: ${overlaps}`);
      }

      await page.screenshot({
        path: `e2e/screenshots/ai-bubble-${viewport.name}.png`,
        fullPage: true,
      });
    });
  }
});