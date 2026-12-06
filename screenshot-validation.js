const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE_URL = 'https://physio-v2-preview.vercel.app';
const VIEWPORTS = [
  { width: 320, height: 640, name: '320px' },
  { width: 390, height: 844, name: '390px' },
  { width: 412, height: 915, name: '412px' },
];

const PAGES = [
  { path: '/', name: 'home' },
  { path: '/iletisim', name: 'contact' },
  { path: '/blog/fizyoterapi-nedir', name: 'blog' },
  { path: '/randevu', name: 'appointment' },
  { path: '/hizmetler', name: 'services' },
];

async function takeScreenshots() {
  const browser = await chromium.launch({ headless: true });
  const outputDir = path.join(__dirname, 'screenshots');
  fs.mkdirSync(outputDir, { recursive: true });

  for (const viewport of VIEWPORTS) {
    const context = await browser.newContext({
      viewport: { width: viewport.width, height: viewport.height },
      deviceScaleFactor: 2,
    });

    for (const pageInfo of PAGES) {
      const page = await context.newPage();
      try {
        console.log(`Capturing ${pageInfo.name} at ${viewport.name}...`);
        await page.goto(`${BASE_URL}${pageInfo.path}`, {
          waitUntil: 'networkidle',
          timeout: 60000
        });

        // Wait for animations and lazy loading
        await page.waitForTimeout(2000);

        // Scroll to trigger scroll animations
        await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight / 2));
        await page.waitForTimeout(1000);
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.waitForTimeout(500);

        const filename = `${pageInfo.name}-${viewport.name}.png`;
        await page.screenshot({
          path: path.join(outputDir, filename),
          fullPage: true
        });
        console.log(`  ✓ Saved: ${filename}`);
      } catch (error) {
        console.error(`  ✗ Failed ${pageInfo.name} at ${viewport.name}:`, error.message);
      } finally {
        await page.close();
      }
    }

    // Test mobile menu on home page
    const menuPage = await context.newPage();
    try {
      console.log(`Testing mobile menu at ${viewport.name}...`);
      await menuPage.goto(`${BASE_URL}/`, { waitUntil: 'networkidle', timeout: 60000 });
      await menuPage.waitForTimeout(2000);

      // Click hamburger menu button
      const menuButton = await menuPage.locator('button[aria-label="Menüyü aç"], button[aria-label="Open menu"]').first();
      if (await menuButton.count() > 0) {
        await menuButton.click();
        await menuPage.waitForTimeout(500);

        const filename = `mobile-menu-open-${viewport.name}.png`;
        await menuPage.screenshot({
          path: path.join(outputDir, filename),
          fullPage: true
        });
        console.log(`  ✓ Saved: ${filename}`);
      } else {
        console.log(`  ⚠ Mobile menu button not found`);
      }
    } catch (error) {
      console.error(`  ✗ Mobile menu test failed:`, error.message);
    } finally {
      await menuPage.close();
    }

    // Test AI Assistant bubble on home page
    const aiPage = await context.newPage();
    try {
      console.log(`Testing AI Assistant at ${viewport.name}...`);
      await aiPage.goto(`${BASE_URL}/`, { waitUntil: 'networkidle', timeout: 60000 });
      await aiPage.waitForTimeout(2000);

      // Check for AI bubble - use data-assistant-bubble attribute
      const aiBubble = await aiPage.locator('[data-assistant-bubble="true"]').first();
      if (await aiBubble.count() > 0) {
        await aiBubble.click();
        await aiPage.waitForTimeout(500);

        const filename = `ai-assistant-open-${viewport.name}.png`;
        await aiPage.screenshot({
          path: path.join(outputDir, filename),
          fullPage: true
        });
        console.log(`  ✓ Saved: ${filename}`);
      } else {
        console.log(`  ⚠ AI bubble not found`);
      }
    } catch (error) {
      console.error(`  ✗ AI Assistant test failed:`, error.message);
    } finally {
      await aiPage.close();
    }

    await context.close();
  }

  await browser.close();
  console.log('\n✅ All screenshots captured in ./screenshots/');
}

takeScreenshots().catch(console.error);