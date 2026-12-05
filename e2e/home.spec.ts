import { test, expect } from '@playwright/test';

test.describe('Ana Sayfa', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should load successfully', async ({ page }) => {
    await expect(page).toHaveTitle(/Emine Sevde Çelenk/);
  });

  test('should have hero section with CTA', async ({ page }) => {
    const hero = page.locator('section').first();
    await expect(hero).toBeVisible();

    const ctaLink = hero.getByRole('link', { name: /Randevu Al/i });
    await expect(ctaLink).toBeVisible();
  });

  test('should navigate to appointment page on CTA click', async ({ page }) => {
    const hero = page.locator('section').first();
    await hero.getByRole('link', { name: /Randevu Al/i }).click();
    await expect(page).toHaveURL(/.*randevu/);
  });

  test('should have services section', async ({ page }) => {
    const servicesSection = page.locator('#hizmetler');
    await expect(servicesSection).toBeVisible();
    await expect(servicesSection).toContainText(/Çalışma/);
  });

  test('should have footer with verified contact info', async ({ page }) => {
    const footer = page.locator('footer');
    await expect(footer).toBeVisible();
    // Verified contact info should be displayed
    await expect(footer).toContainText('Tınaztepe Sk. No:24 D:1');
    await expect(footer).toContainText('Cevizli');
    await expect(footer).toContainText('Maltepe');
    await expect(footer).toContainText('+90 535 684 23 81');
  });
});

test.describe('Navigation', () => {
  async function navigateTo(page: import('@playwright/test').Page, linkName: string) {
    const viewport = page.viewportSize();
    // lg breakpoint is 1024px - below this, mobile menu is shown
    const isMobile = viewport && viewport.width < 1024;

    if (isMobile) {
      // Open mobile menu first - scope to mobile menu by ID to avoid strict mode violations
      await page.getByRole('button', { name: /Menü/i }).click();
      // Wait for mobile menu panel to appear and link to be visible
      await page.locator('#mobile-menu').getByRole('link', { name: linkName, exact: true }).waitFor({ state: 'visible', timeout: 10000 });
      await page.locator('#mobile-menu').getByRole('link', { name: linkName, exact: true }).click();
    } else {
      // On desktop, scope to main navigation to avoid footer duplicates
      await page.getByRole('navigation', { name: /Ana navigasyon/i }).getByRole('link', { name: linkName, exact: true }).click();
    }
  }

  test('should navigate to services page', async ({ page }) => {
    await page.goto('/');
    await navigateTo(page, 'Hizmetler');
    await expect(page).toHaveURL(/.*hizmetler/);
  });

  test('should navigate to conditions page', async ({ page }) => {
    await page.goto('/');
    await navigateTo(page, 'Hastalıklar');
    await expect(page).toHaveURL(/.*hastaliklar/);
  });

  test('should navigate to blog page', async ({ page }) => {
    await page.goto('/');
    await navigateTo(page, 'Blog');
    await expect(page).toHaveURL(/.*blog/);
  });
});

test.describe('Responsive Design', () => {
  test('should work on mobile viewport', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/');

    const hero = page.locator('section').first();
    await expect(hero).toBeVisible();

    // Mobile menu button should be visible
    const menuButton = page.getByRole('button', { name: /Menü/i });
    await expect(menuButton).toBeVisible();
  });

  test('should work on tablet viewport', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto('/');

    const hero = page.locator('section').first();
    await expect(hero).toBeVisible();
  });
});
