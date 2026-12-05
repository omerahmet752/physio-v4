import { test, expect } from '@playwright/test';

const viewports = [
  { name: 'mobile-320x568', width: 320, height: 568 },
  { name: 'mobile-360x800', width: 360, height: 800 },
  { name: 'mobile-375x812', width: 375, height: 812 },
  { name: 'mobile-390x844', width: 390, height: 844 },
  { name: 'mobile-412x915', width: 412, height: 915 },
  { name: 'mobile-430x932', width: 430, height: 932 },
  { name: 'tablet-768x1024', width: 768, height: 1024 },
  { name: 'desktop-1440x900', width: 1440, height: 900 },
  { name: 'desktop-1920x1080', width: 1920, height: 1080 },
];

// Test horizontal overflow programmatically
async function checkHorizontalOverflow(page: any) {
  const overflow = await page.evaluate(() => {
    const doc = document.documentElement;
    const body = document.body;
    const scrollWidth = Math.max(doc.scrollWidth, body.scrollWidth);
    const clientWidth = Math.max(doc.clientWidth, body.clientWidth);
    return { scrollWidth, clientWidth, hasOverflow: scrollWidth > clientWidth + 1 };
  });
  return overflow;
}

for (const vp of viewports) {
  test.describe(`Visual QA - ${vp.name}`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } });

    test('Homepage full page screenshot', async ({ page }) => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      // Wait for animations to settle
      await page.waitForTimeout(2000);

      // Full page screenshot
      await expect(page).toHaveScreenshot(`homepage-full-${vp.name}.png`, {
        fullPage: true,
        maxDiffPixels: 1000,
        threshold: 0.2,
      });
    });

    test('Hero section screenshot', async ({ page }) => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(1000);

      const hero = page.locator('section').first();
      await expect(hero).toHaveScreenshot(`hero-${vp.name}.png`, {
        maxDiffPixels: 500,
        threshold: 0.2,
      });
    });

    test('Header screenshot', async ({ page }) => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');

      const header = page.locator('header');
      await expect(header).toHaveScreenshot(`header-${vp.name}.png`, {
        maxDiffPixels: 500,
        threshold: 0.2,
      });
    });

    test('Footer screenshot', async ({ page }) => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(500);

      // Scroll to footer
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await page.waitForTimeout(500);

      const footer = page.locator('footer');
      await expect(footer).toHaveScreenshot(`footer-${vp.name}.png`, {
        maxDiffPixels: 500,
        threshold: 0.2,
      });
    });

    test('No horizontal overflow', async ({ page }) => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(1000);

      const overflow = await checkHorizontalOverflow(page);
      expect(overflow.hasOverflow).toBeFalsy();
    });
  });
}

test.describe('Cross-page visual consistency', () => {
  const routes = [
    '/',
    '/hastaliklar',
    '/hastaliklar/bel-agrisi',
    '/hizmetler',
    '/randevu',
    '/iletisim',
    '/blog',
    '/fiyatlar',
  ];

  for (const vp of viewports) {
    test.describe(`${vp.name} - All routes`, () => {
      test.use({ viewport: { width: vp.width, height: vp.height } });

      for (const route of routes) {
        test(`Route ${route} loads without errors`, async ({ page }) => {
          await page.goto(route);
          await page.waitForLoadState('networkidle');
          // Check for console errors
          const errors: string[] = [];
          page.on('console', (msg) => {
            if (msg.type() === 'error') errors.push(msg.text());
          });
          expect(errors.length).toBe(0);
        });

        test(`Route ${route} no horizontal overflow`, async ({ page }) => {
          await page.goto(route);
          await page.waitForLoadState('networkidle');
          await page.waitForTimeout(500);

          const overflow = await checkHorizontalOverflow(page);
          expect(overflow.hasOverflow).toBeFalsy();
        });
      }
    });
  }
});