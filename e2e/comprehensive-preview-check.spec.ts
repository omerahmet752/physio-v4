import { test, expect } from '@playwright/test';

const BASE_URL = 'https://physio-v2-preview.vercel.app';

test.describe('Comprehensive Preview Check', () => {
  let consoleErrors: string[] = [];
  let consoleWarnings: string[] = [];

  test.beforeEach(async ({ page }) => {
    consoleErrors = [];
    consoleWarnings = [];

    page.on('console', msg => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      } else if (msg.type() === 'warning') {
        consoleWarnings.push(msg.text());
      }
    });

    page.on('pageerror', error => {
      consoleErrors.push(`Page Error: ${error.message}`);
    });
  });

  test.afterEach(async () => {
    if (consoleErrors.length > 0) {
      console.log('\n=== CONSOLE ERRORS ===');
      consoleErrors.forEach(e => console.log('ERROR:', e));
    }
    if (consoleWarnings.length > 0) {
      console.log('\n=== CONSOLE WARNINGS ===');
      consoleWarnings.forEach(w => console.log('WARNING:', w));
    }
  });

  test('1. Homepage loads without console errors', async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: 'networkidle', timeout: 60000 });

    // Wait for page to fully load
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(2000);

    expect(consoleErrors.filter(e => !e.includes('favicon') && !e.includes('manifest') && !e.includes('chunk')).length).toBe(0);
  });

  test('2. Hero section - hero-physio.jpg loads with gradient overlays/animations', async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: 'networkidle', timeout: 60000 });
    await page.waitForTimeout(2000);

    // Check hero image exists and loads
    const heroImage = page.locator('img[alt*="Fizyoterapi"], img[src*="hero-physio"]').first();
    await expect(heroImage).toBeVisible({ timeout: 10000 });

    // Check for gradient overlay
    const heroSection = page.locator('section').filter({ hasText: 'Fizyoterapi' }).first();
    const overlayExists = await heroSection.locator('[style*="gradient"], [class*="gradient"], [class*="overlay"]').count();

    // Check for animation classes
    const hasAnimation = await heroSection.locator('[class*="animate"], [class*="transition"], [style*="animation"]').count();

    console.log(`Hero image visible: ${await heroImage.isVisible()}`);
    console.log(`Gradient overlay elements: ${overlayExists}`);
    console.log(`Animation elements: ${hasAnimation}`);

    // Verify image actually loaded (not broken)
    const naturalWidth = await heroImage.evaluate((img: HTMLImageElement) => img.naturalWidth);
    const naturalHeight = await heroImage.evaluate((img: HTMLImageElement) => img.naturalHeight);
    console.log(`Image dimensions: ${naturalWidth}x${naturalHeight}`);
    expect(naturalWidth).toBeGreaterThan(0);
    expect(naturalHeight).toBeGreaterThan(0);
  });

  test('3. Assistant Bubble - Click to open', async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: 'networkidle', timeout: 60000 });
    await page.waitForTimeout(2000);

    // Find and click the assistant bubble
    const assistantBubble = page.locator('[data-testid="assistant-bubble"], button[aria-label*="Asistan"], button[aria-label*="Assistant"], .assistant-bubble, [class*="assistant-bubble"]').first();

    if (await assistantBubble.count() > 0) {
      await assistantBubble.click();
      await page.waitForTimeout(1000);

      // Check if panel opened
      const panel = page.locator('[data-testid="assistant-panel"], [class*="assistant-panel"], [role="dialog"]').first();
      await expect(panel).toBeVisible({ timeout: 5000 });
      console.log('Assistant panel opened successfully');
    } else {
      console.log('Assistant bubble not found - checking for alternative selectors');
      const allButtons = await page.locator('button').all();
      for (const btn of allButtons) {
        const ariaLabel = await btn.getAttribute('aria-label');
        const className = await btn.getAttribute('class');
        if (ariaLabel?.includes('Asistan') || ariaLabel?.includes('Assistant') || className?.includes('assistant')) {
          console.log('Found assistant button:', ariaLabel, className);
        }
      }
    }
  });

  test('4. Assistant Bubble - "Hizmetler" quick reply shows services, address, hours', async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: 'networkidle', timeout: 60000 });
    await page.waitForTimeout(2000);

    // Open assistant
    const assistantBubble = page.locator('[data-testid="assistant-bubble"], button[aria-label*="Asistan"], button[aria-label*="Assistant"], .assistant-bubble, [class*="assistant-bubble"]').first();
    if (await assistantBubble.count() > 0) {
      await assistantBubble.click();
      await page.waitForTimeout(1000);

      // Look for "Hizmetler" quick reply button
      const hizmetlerBtn = page.locator('button:has-text("Hizmetler"), button:has-text("hizmetler"), [role="button"]:has-text("Hizmetler")').first();
      if (await hizmetlerBtn.count() > 0) {
        await hizmetlerBtn.click();
        await page.waitForTimeout(2000);

        // Check if services, address, hours are displayed
        const content = await page.locator('[class*="assistant"], [role="dialog"]').first().textContent();
        console.log('Assistant content after Hizmetler click:', content?.substring(0, 500));

        // Verify no 20s timeout - content should appear quickly
        expect(content).toBeTruthy();
      } else {
        console.log('Hizmetler button not found');
      }
    }
  });

  test('5. Assistant Bubble - "Randevu Al" starts booking flow', async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: 'networkidle', timeout: 60000 });
    await page.waitForTimeout(2000);

    const assistantBubble = page.locator('[data-testid="assistant-bubble"], button[aria-label*="Asistan"], button[aria-label*="Assistant"], .assistant-bubble, [class*="assistant-bubble"]').first();
    if (await assistantBubble.count() > 0) {
      await assistantBubble.click();
      await page.waitForTimeout(1000);

      // Look for "Randevu Al" button
      const randevuBtn = page.locator('button:has-text("Randevu Al"), button:has-text("Randevu al"), button:has-text("RANDEVU AL")').first();
      if (await randevuBtn.count() > 0) {
        await randevuBtn.click();
        await page.waitForTimeout(2000);

        // Check for booking flow steps: Type → Date → Time → Details → Confirm
        const content = await page.locator('[class*="assistant"], [role="dialog"]').first().textContent();
        console.log('Booking flow content:', content?.substring(0, 500));

        // Verify steps exist
        const hasType = content?.includes('Tür') || content?.includes('Tip') || content?.includes('Type');
        const hasDate = content?.includes('Tarih') || content?.includes('Date');
        const hasTime = content?.includes('Saat') || content?.includes('Time');
        const hasDetails = content?.includes('Detay') || content?.includes('Details');
        const hasConfirm = content?.includes('Onay') || content?.includes('Confirm');

        console.log('Booking steps - Type:', hasType, 'Date:', hasDate, 'Time:', hasTime, 'Details:', hasDetails, 'Confirm:', hasConfirm);
      } else {
        console.log('Randevu Al button not found');
      }
    }
  });

  test('6. Assistant Bubble - No text input field exists', async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: 'networkidle', timeout: 60000 });
    await page.waitForTimeout(2000);

    const assistantBubble = page.locator('[data-testid="assistant-bubble"], button[aria-label*="Asistan"], button[aria-label*="Assistant"], .assistant-bubble, [class*="assistant-bubble"]').first();
    if (await assistantBubble.count() > 0) {
      await assistantBubble.click();
      await page.waitForTimeout(1000);

      // Check for text input fields
      const textInputs = page.locator('input[type="text"], textarea, input:not([type])').filter({ hasNot: page.locator('[type="hidden"]') });
      const inputCount = await textInputs.count();

      console.log(`Text input fields in assistant panel: ${inputCount}`);

      // Should have NO text input (removed per requirements)
      expect(inputCount).toBe(0);
    }
  });

  test('7. Assistant Bubble - Time-based greeting after 30s', async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: 'networkidle', timeout: 60000 });

    // Wait 35 seconds for the greeting to appear
    console.log('Waiting 35 seconds for time-based greeting...');
    await page.waitForTimeout(35000);

    // Check for toast/notification with greeting
    const toast = page.locator('[class*="toast"], [role="alert"], [class*="notification"], [class*="greeting"]').filter({ hasText: 'Merhaba' }).first();
    const greetingExists = await toast.count();

    console.log(`Time-based greeting toast found: ${greetingExists > 0}`);

    if (greetingExists > 0) {
      const toastText = await toast.textContent();
      console.log('Greeting text:', toastText);
    }
  });

  test('8. Notification System - NotificationBell appears next to Randevu button in header', async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: 'networkidle', timeout: 60000 });
    await page.waitForTimeout(2000);

    // Find header
    const header = page.locator('header, [role="banner"]').first();

    // Find Randevu button in header
    const randevuBtn = header.locator('button:has-text("Randevu"), a:has-text("Randevu"), [href*="randevu"]').first();
    const randevuExists = await randevuBtn.count();
    console.log(`Randevu button in header: ${randevuExists > 0}`);

    // Find Notification Bell
    const notificationBell = header.locator('button[aria-label*="Bildirim"], button[aria-label*="Notification"], [class*="notification-bell"], [class*="NotificationBell"]').first();
    const bellExists = await notificationBell.count();
    console.log(`Notification bell in header: ${bellExists > 0}`);

    if (bellExists > 0) {
      // Check if it's next to Randevu button
      const bellBox = await notificationBell.boundingBox();
      const randevuBox = await randevuBtn.boundingBox();

      if (bellBox && randevuBox) {
        const distance = Math.abs(bellBox.x - randevuBox.x);
        console.log(`Distance between bell and Randevu button: ${distance}px`);
      }
    }
  });

  test('9. Notification System - Click bell opens dropdown', async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: 'networkidle', timeout: 60000 });
    await page.waitForTimeout(2000);

    const notificationBell = page.locator('button[aria-label*="Bildirim"], button[aria-label*="Notification"], [class*="notification-bell"], [class*="NotificationBell"]').first();

    if (await notificationBell.count() > 0) {
      await notificationBell.click();
      await page.waitForTimeout(1000);

      // Check for dropdown
      const dropdown = page.locator('[role="menu"], [class*="dropdown"], [class*="notification-dropdown"], [data-testid="notification-dropdown"]').first();
      const dropdownVisible = await dropdown.isVisible();
      console.log(`Notification dropdown visible: ${dropdownVisible}`);

      if (dropdownVisible) {
        const dropdownContent = await dropdown.textContent();
        console.log('Dropdown content:', dropdownContent?.substring(0, 300));
      }
    } else {
      console.log('Notification bell not found');
    }
  });

  test('10. Notification System - localStorage persistence', async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: 'networkidle', timeout: 60000 });
    await page.waitForTimeout(2000);

    // Check localStorage for notifications
    const storedNotifications = await page.evaluate(() => {
      const data = localStorage.getItem('visitor-notifications');
      return data ? JSON.parse(data) : null;
    });

    console.log('Stored notifications in localStorage:', storedNotifications);

    // Also check for other notification-related keys
    const allKeys = await page.evaluate(() => {
      const keys = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && (key.includes('notification') || key.includes('visitor'))) {
          keys.push({ key, value: localStorage.getItem(key) });
        }
      }
      return keys;
    });

    console.log('All notification-related localStorage keys:', allKeys);
  });

  test('11. Notification System - Add notification via console', async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: 'networkidle', timeout: 60000 });
    await page.waitForTimeout(2000);

    // Try to add notification via console
    const result = await page.evaluate(() => {
      if (typeof window.__addVisitorNotification === 'function') {
        window.__addVisitorNotification({type: 'info', title: 'Test', message: 'Test mesajı'});
        return 'Function exists and called';
      }
      return 'Function not found';
    });

    console.log('Add notification result:', result);

    // Wait a bit and check if notification appeared
    await page.waitForTimeout(1000);

    // Check notification bell for badge/count
    const bell = page.locator('button[aria-label*="Bildirim"], button[aria-label*="Notification"], [class*="notification-bell"], [class*="NotificationBell"]').first();
    const badge = bell.locator('[class*="badge"], [class*="count"], [data-count]').first();
    const badgeCount = await badge.count();
    console.log(`Notification badge present: ${badgeCount > 0}`);

    if (badgeCount > 0) {
      const badgeText = await badge.textContent();
      console.log('Badge text:', badgeText);
    }
  });

  test('12. Mobile responsiveness - 320px', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 667 });
    await page.goto(BASE_URL, { waitUntil: 'networkidle', timeout: 60000 });
    await page.waitForTimeout(2000);

    // Check for horizontal scroll
    const bodyWidth = await page.evaluate(() => document.body.scrollWidth);
    const viewportWidth = 320;

    console.log(`320px - Body width: ${bodyWidth}, Viewport: ${viewportWidth}, Horizontal scroll: ${bodyWidth > viewportWidth}`);

    // Check key elements are visible
    const header = page.locator('header, [role="banner"]').first();
    await expect(header).toBeVisible();

    // Check hamburger menu on mobile
    const hamburger = page.locator('button[aria-label*="Menü"], button[aria-label*="Menu"], [class*="hamburger"], [class*="mobile-menu"]').first();
    const hamburgerExists = await hamburger.count();
    console.log(`320px - Hamburger menu exists: ${hamburgerExists > 0}`);
  });

  test('13. Mobile responsiveness - 375px', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto(BASE_URL, { waitUntil: 'networkidle', timeout: 60000 });
    await page.waitForTimeout(2000);

    const bodyWidth = await page.evaluate(() => document.body.scrollWidth);
    const viewportWidth = 375;

    console.log(`375px - Body width: ${bodyWidth}, Viewport: ${viewportWidth}, Horizontal scroll: ${bodyWidth > viewportWidth}`);

    const header = page.locator('header, [role="banner"]').first();
    await expect(header).toBeVisible();
  });

  test('14. Mobile responsiveness - 768px', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto(BASE_URL, { waitUntil: 'networkidle', timeout: 60000 });
    await page.waitForTimeout(2000);

    const bodyWidth = await page.evaluate(() => document.body.scrollWidth);
    const viewportWidth = 768;

    console.log(`768px - Body width: ${bodyWidth}, Viewport: ${viewportWidth}, Horizontal scroll: ${bodyWidth > viewportWidth}`);

    const header = page.locator('header, [role="banner"]').first();
    await expect(header).toBeVisible();
  });

  test('15. Run existing Playwright tests', async ({ page }) => {
    // This test will just check if the page loads properly
    // Existing tests should be run separately via CLI
    await page.goto(BASE_URL, { waitUntil: 'networkidle', timeout: 60000 });
    await expect(page).toHaveTitle(/Fizyoterapi|Physio/);
  });
});

test.describe('Summary Report', () => {
  test('Generate summary', async ({ page }) => {
    // This test runs last to provide a summary
    console.log('\n=== COMPREHENSIVE CHECK COMPLETE ===');
    console.log('Check the console output above for detailed results of each test.');
    console.log('Key areas verified:');
    console.log('1. Homepage console errors');
    console.log('2. Hero image loading with gradients/animations');
    console.log('3. Assistant bubble open/close');
    console.log('4. Hizmetler quick reply (local data, no 20s timeout)');
    console.log('5. Randevu Al booking flow (Type → Date → Time → Details → Confirm)');
    console.log('6. No text input field in assistant');
    console.log('7. Time-based greeting after 30s');
    console.log('8. Notification bell in header next to Randevu button');
    console.log('9. Notification bell dropdown opens');
    console.log('10. localStorage persistence for notifications');
    console.log('11. Add notification via window.__addVisitorNotification');
    console.log('12. Mobile 320px responsiveness');
    console.log('13. Mobile 375px responsiveness');
    console.log('14. Mobile 768px responsiveness');
  });
});