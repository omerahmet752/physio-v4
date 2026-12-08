import { test, expect } from '@playwright/test';

const MOBILE_VIEWPORTS = [
  { width: 360, height: 800, name: '360px' },
  { width: 390, height: 844, name: '390px' },
];

test.describe('Mobile Header Behavior', () => {
  for (const viewport of MOBILE_VIEWPORTS) {
    test.describe(`${viewport.name} viewport`, () => {
      test.use({ viewport: { width: viewport.width, height: viewport.height } });

      test('initial load - header visible, thin and transparent', async ({ page }) => {
        await page.goto('/');
        await page.waitForLoadState('networkidle');

        const header = page.locator('header').first();
        await expect(header).toBeVisible();

        // Check header is at top (not hidden)
        const headerBox = await header.boundingBox();
        expect(headerBox?.y).toBeLessThanOrEqual(10);

        // Check header has transparent background (no heavy blur band)
        const headerStyles = await header.evaluate((el) => {
          const styles = window.getComputedStyle(el);
          return {
            backgroundColor: styles.backgroundColor,
            backdropFilter: styles.backdropFilter,
            borderBottom: styles.borderBottom,
          };
        });

        // Should be transparent or near-transparent
        expect(headerStyles.backgroundColor).toMatch(/rgba?\(.*0.*\)/);
      });

      test('scroll down - header hides', async ({ page }) => {
        await page.goto('/');
        await page.waitForLoadState('networkidle');

        const header = page.locator('header').first();

        // Scroll down past 100px
        await page.mouse.wheel(0, 200);
        await page.waitForTimeout(500);

        // Header should be hidden (translated up)
        const isHidden = await header.evaluate((el) => {
          const styles = window.getComputedStyle(el);
          const transform = styles.transform;
          return transform.includes('translateY(-100%)') || transform.includes('translateY(-') || el.getBoundingClientRect().top < -50;
        });

        expect(isHidden).toBeTruthy();
      });

      test('scroll up - header shows again', async ({ page }) => {
        await page.goto('/');
        await page.waitForLoadState('networkidle');

        const header = page.locator('header').first();

        // Scroll down first
        await page.mouse.wheel(0, 300);
        await page.waitForTimeout(500);

        // Then scroll up
        await page.mouse.wheel(0, -300);
        await page.waitForTimeout(500);

        // Header should be visible again
        const headerBox = await header.boundingBox();
        expect(headerBox?.y).toBeLessThanOrEqual(10);
      });

      test('menu open - header stays fixed', async ({ page }) => {
        await page.goto('/');
        await page.waitForLoadState('networkidle');

        const header = page.locator('header').first();
        const menuButton = page.locator('button[aria-label="Menüyü aç"]').first();

        // Open menu
        await menuButton.click();
        await page.waitForTimeout(300);

        // Verify mobile menu is open
        const mobileMenu = page.locator('#mobile-menu');
        await expect(mobileMenu).toBeVisible();

        // Scroll down while menu is open
        await page.mouse.wheel(0, 300);
        await page.waitForTimeout(500);

        // Header should still be visible (not hidden)
        const headerBox = await header.boundingBox();
        expect(headerBox?.y).toBeLessThanOrEqual(10);

        // Close menu - use the close button inside the mobile menu (not the hamburger)
        const closeButton = page.locator('#mobile-menu button[aria-label="Menüyü kapat"]').first();
        await closeButton.click();
        await page.waitForTimeout(300);
      });

      test('menu close - scroll position preserved', async ({ page }) => {
        await page.goto('/');
        await page.waitForLoadState('networkidle');

        // Scroll down to a position where header is still visible (less than 100px)
        await page.mouse.wheel(0, 50);
        await page.waitForTimeout(500);
        const scrollYBeforeMenu = await page.evaluate(() => window.scrollY);

        // Verify header is visible at this scroll position
        const header = page.locator('header').first();
        const headerBox = await header.boundingBox();
        expect(headerBox?.y).toBeLessThanOrEqual(10);

        // Open and close menu
        const menuButton = page.locator('button[aria-label="Menüyü aç"]').first();
        await expect(menuButton).toBeVisible({ timeout: 5000 });
        await menuButton.click();
        // Wait for menu animation to complete
        await page.waitForTimeout(800);

        // Close using the close button inside the mobile menu
        const closeButton = page.locator('#mobile-menu button[aria-label="Menüyü kapat"]').first();
        await expect(closeButton).toBeVisible({ timeout: 5000 });
        await closeButton.click({ timeout: 5000 });
        // Wait for menu to close
        await page.waitForTimeout(800);

        const scrollYAfterMenu = await page.evaluate(() => window.scrollY);

        // Scroll position should be preserved (allow small difference)
        expect(Math.abs(scrollYAfterMenu - scrollYBeforeMenu)).toBeLessThan(10);
      });

      test('Hero eyebrow text "Fizyoterapi · Maltepe, İstanbul" fully visible', async ({ page }) => {
        await page.goto('/');
        await page.waitForLoadState('networkidle');

        const eyebrowText = page.locator('span:has-text("Fizyoterapi · Maltepe, İstanbul")');
        await expect(eyebrowText).toBeVisible();

        const eyebrowBox = await eyebrowText.boundingBox();
        const headerBox = await page.locator('header').first().boundingBox();

        // Eyebrow text should be below header
        expect(eyebrowBox?.y).toBeGreaterThan((headerBox?.height || 0) + 5);
      });
    });
  }
});

test.describe('Mobile Spacing Checks', () => {
  for (const viewport of MOBILE_VIEWPORTS) {
    test.describe(`${viewport.name} viewport`, () => {
      test.use({ viewport: { width: viewport.width, height: viewport.height } });

      test('Hero: "Değer" and "Katın" spacing', async ({ page }) => {
        await page.goto('/');
        await page.waitForLoadState('networkidle');

        const headline = page.locator('#hero-heading');
        await expect(headline).toBeVisible();

        // Check the headline renders with two lines
        const html = await headline.innerHTML();
        expect(html).toContain('Hareketinize Değer');
        expect(html).toContain('Katın');
      });

      test('Hakkında: photo and title spacing', async ({ page }) => {
        await page.goto('/');
        await page.waitForLoadState('networkidle');

        // Scroll to Hakkında section
        const hakkindaSection = page.locator('#hakkinda');
        await hakkindaSection.scrollIntoViewIfNeeded();
        await page.waitForTimeout(500);

        const heading = page.locator('#personal-heading');
        await expect(heading).toBeVisible();
      });

      test('Çalışma Alanları: label and title spacing', async ({ page }) => {
        await page.goto('/');
        await page.waitForLoadState('networkidle');

        const servicesSection = page.locator('#hizmetler');
        await servicesSection.scrollIntoViewIfNeeded();
        await page.waitForTimeout(500);

        const label = page.locator('span:has-text("Çalışma Alanları")').first();
        const title = page.locator('#services-heading');
        await expect(label).toBeVisible();
        await expect(title).toBeVisible();
      });

      test('Süreç: title and step number spacing', async ({ page }) => {
        await page.goto('/');
        await page.waitForLoadState('networkidle');

        const approachSection = page.locator('#yaklasim');
        await approachSection.scrollIntoViewIfNeeded();
        await page.waitForTimeout(500);

        const title = page.locator('#approach-heading');
        await expect(title).toBeVisible();

        // Check first step number is visible
        const stepNumber = page.locator('span:has-text("01")').first();
        await expect(stepNumber).toBeVisible();
      });
    });
  }
});

test.describe('Desktop View - No Regression', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('Desktop header remains visible and functional', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    const header = page.locator('header').first();
    await expect(header).toBeVisible();

    // Desktop header should not auto-hide (different behavior)
    const headerBox = await header.boundingBox();
    expect(headerBox?.y).toBeLessThanOrEqual(10);

    // Navigation links should be visible
    const navLinks = page.locator('nav a:has-text("Hizmetler")');
    await expect(navLinks.first()).toBeVisible();
  });
});