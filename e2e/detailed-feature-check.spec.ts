import { test, expect } from '@playwright/test';

const BASE_URL = 'https://physio-v2-preview.vercel.app';

test.describe('Detailed Feature Verification', () => {
  let consoleErrors: string[] = [];

  test.beforeEach(async ({ page }) => {
    consoleErrors = [];
    page.on('console', msg => {
      if (msg.type() === 'error' && !msg.text().includes('favicon') && !msg.text().includes('manifest')) {
        consoleErrors.push(msg.text());
      }
    });
    page.on('pageerror', error => {
      consoleErrors.push(`Page Error: ${error.message}`);
    });
  });

  test.afterEach(() => {
    if (consoleErrors.length > 0) {
      console.log('\n=== CONSOLE ERRORS ===');
      consoleErrors.forEach(e => console.log('ERROR:', e));
    }
  });

  test('Booking flow - complete Type → Date → Time → Details → Confirm', async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: 'networkidle', timeout: 60000 });
    await page.waitForTimeout(2000);

    // Open assistant
    const assistantBubble = page.locator('[data-testid="assistant-bubble"], button[aria-label*="Asistan"], button[aria-label*="Assistant"], .assistant-bubble, [class*="assistant-bubble"]').first();
    await expect(assistantBubble).toBeVisible();
    await assistantBubble.click();
    await page.waitForTimeout(1000);

    // Click Randevu Al
    const randevuBtn = page.locator('button:has-text("Randevu Al"), button:has-text("Randevu al"), button:has-text("RANDEVU AL")').first();
    await expect(randevuBtn).toBeVisible();
    await randevuBtn.click();
    await page.waitForTimeout(2000);

    // Step 1: Type selection - should see service types
    let content = await page.locator('[class*="assistant"], [role="dialog"]').first().textContent();
    console.log('Step 1 - Type selection:', content?.substring(0, 300));

    // Click a service type (e.g., "Fizyoterapi" or first available)
    const serviceTypeBtn = page.locator('button:has-text("Fizyoterapi"), button:has-text("Manuel Terapi"), button:has-text("Egze"), [role="button"]').first();
    if (await serviceTypeBtn.count() > 0) {
      await serviceTypeBtn.click();
      await page.waitForTimeout(1500);
    }

    // Step 2: Date selection
    content = await page.locator('[class*="assistant"], [role="dialog"]').first().textContent();
    console.log('Step 2 - Date selection:', content?.substring(0, 300));

    // Click a date (first available)
    const dateBtn = page.locator('button[role="gridcell"]:not([aria-disabled="true"]), button:has-text("1"), button:has-text("2"), button:has-text("3")').first();
    if (await dateBtn.count() > 0) {
      await dateBtn.click();
      await page.waitForTimeout(1500);
    }

    // Step 3: Time selection
    content = await page.locator('[class*="assistant"], [role="dialog"]').first().textContent();
    console.log('Step 3 - Time selection:', content?.substring(0, 300));

    // Click a time slot
    const timeBtn = page.locator('button:has-text(":"), button[class*="time"]').first();
    if (await timeBtn.count() > 0) {
      await timeBtn.click();
      await page.waitForTimeout(1500);
    }

    // Step 4: Details
    content = await page.locator('[class*="assistant"], [role="dialog"]').first().textContent();
    console.log('Step 4 - Details:', content?.substring(0, 300));

    // Step 5: Confirm
    const confirmBtn = page.locator('button:has-text("Onayla"), button:has-text("Confirm"), button:has-text("Tamamla")').first();
    if (await confirmBtn.count() > 0) {
      console.log('Confirm button found');
    }
  });

  test('Notification bell - verify dropdown content and localStorage', async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: 'networkidle', timeout: 60000 });
    await page.waitForTimeout(2000);

    const notificationBell = page.locator('button[aria-label*="Bildirim"], button[aria-label*="Notification"], [class*="notification-bell"], [class*="NotificationBell"]').first();

    if (await notificationBell.count() > 0) {
      // Check for badge before adding
      const badgeBefore = await notificationBell.locator('[class*="badge"], [class*="count"], [data-count]').textContent().catch(() => 'none');
      console.log('Badge before:', badgeBefore);

      // Click to open dropdown
      await notificationBell.click();
      await page.waitForTimeout(1000);

      const dropdown = page.locator('[role="menu"], [class*="dropdown"], [class*="notification-dropdown"], [data-testid="notification-dropdown"]').first();
      if (await dropdown.isVisible()) {
        const dropdownContent = await dropdown.textContent();
        console.log('Dropdown content:', dropdownContent?.substring(0, 500));

        // Check for "Tümünü okundu olarak işaretle" or similar
        const markAllRead = dropdown.locator('button:has-text("Tümünü"), button:has-text("Mark all")').first();
        console.log('Mark all read button exists:', await markAllRead.count() > 0);
      }

      // Close dropdown
      await page.keyboard.press('Escape');
      await page.waitForTimeout(500);

      // Add notification via console
      await page.evaluate(() => {
        if (typeof window.__addVisitorNotification === 'function') {
          window.__addVisitorNotification({type: 'info', title: 'Test', message: 'Test mesajı'});
        }
      });
      await page.waitForTimeout(1000);

      // Check badge after
      const badgeAfter = await notificationBell.locator('[class*="badge"], [class*="count"], [data-count]').textContent().catch(() => 'none');
      console.log('Badge after:', badgeAfter);

      // Open dropdown again to see new notification
      await notificationBell.click();
      await page.waitForTimeout(500);

      const dropdown2 = page.locator('[role="menu"], [class*="dropdown"], [class*="notification-dropdown"], [data-testid="notification-dropdown"]').first();
      if (await dropdown2.isVisible()) {
        const dropdownContent2 = await dropdown2.textContent();
        console.log('Dropdown content after add:', dropdownContent2?.substring(0, 500));
      }
    }
  });

  test('Hero section - detailed visual check', async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: 'networkidle', timeout: 60000 });
    await page.waitForTimeout(2000);

    // Get hero section details
    const heroImg = page.locator('img[alt*="Fizyoterapi"], img[src*="hero-physio"]').first();

    // Check image properties
    const imgProps = await heroImg.evaluate((img: HTMLImageElement) => ({
      src: img.src,
      alt: img.alt,
      naturalWidth: img.naturalWidth,
      naturalHeight: img.naturalHeight,
      complete: img.complete,
      currentSrc: img.currentSrc
    }));
    console.log('Hero image props:', imgProps);

    // Check for gradient overlay
    const heroSection = page.locator('section').filter({ has: heroImg }).first();
    const overlays = await heroSection.locator('[style*="gradient"], [class*="gradient"], [class*="overlay"], [class*="bg-gradient"]').all();
    console.log(`Gradient overlay elements: ${overlays.length}`);

    for (const overlay of overlays) {
      const style = await overlay.getAttribute('style');
      const className = await overlay.getAttribute('class');
      console.log('  Overlay:', { style, className });
    }

    // Check for animation classes
    const animated = await heroSection.locator('[class*="animate"], [class*="transition"], [style*="animation"], [class*="fade"], [class*="slide"]').all();
    console.log(`Animated elements: ${animated.length}`);
  });

  test('Assistant - Verify no text input, only quick replies', async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: 'networkidle', timeout: 60000 });
    await page.waitForTimeout(2000);

    const assistantBubble = page.locator('[data-testid="assistant-bubble"], button[aria-label*="Asistan"], button[aria-label*="Assistant"], .assistant-bubble, [class*="assistant-bubble"]').first();
    await assistantBubble.click();
    await page.waitForTimeout(1000);

    const panel = page.locator('[class*="assistant-panel"], [role="dialog"]').first();

    // Check for text inputs
    const textInputs = await panel.locator('input[type="text"], textarea, input:not([type="hidden"]):not([type="button"]):not([type="submit"])').all();
    console.log(`Text inputs found: ${textInputs.length}`);

    // Check for quick reply buttons
    const quickReplies = await panel.locator('button[role="button"], button:not([type="submit"])').all();
    console.log(`Quick reply buttons found: ${quickReplies.length}`);

    for (const btn of quickReplies) {
      const text = await btn.textContent();
      console.log('  Button:', text?.trim());
    }
  });

  test('Header - verify NotificationBell position relative to Randevu button', async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: 'networkidle', timeout: 60000 });
    await page.waitForTimeout(2000);

    const header = page.locator('header, [role="banner"]').first();

    // Find Randevu button
    const randevuBtn = header.locator('button:has-text("Randevu"), a:has-text("Randevu"), [href*="randevu"]').first();
    const randevuExists = await randevuBtn.count();

    // Find Notification Bell
    const notificationBell = header.locator('button[aria-label*="Bildirim"], button[aria-label*="Notification"], [class*="notification-bell"], [class*="NotificationBell"]').first();
    const bellExists = await notificationBell.count();

    console.log(`Randevu button exists: ${randevuExists > 0}`);
    console.log(`Notification bell exists: ${bellExists > 0}`);

    if (randevuExists > 0 && bellExists > 0) {
      const randevuBox = await randevuBtn.boundingBox();
      const bellBox = await notificationBell.boundingBox();

      console.log('Randevu button position:', randevuBox);
      console.log('Notification bell position:', bellBox);

      if (randevuBox && bellBox) {
        const horizontalDistance = Math.abs(bellBox.x - (randevuBox.x + randevuBox.width));
        const verticalOverlap = !(bellBox.y + bellBox.height < randevuBox.y || bellBox.y > randevuBox.y + randevuBox.height);
        console.log(`Horizontal gap: ${horizontalDistance}px`);
        console.log(`Vertical overlap: ${verticalOverlap}`);
      }
    }
  });
});