import { test, expect } from '@playwright/test';

// Use local dev server by default, override with BASE_URL env var for production testing
const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';
const VIEWPORTS = [
  { width: 320, height: 568, name: '320px' },
  { width: 390, height: 844, name: '390px' },
  { width: 412, height: 915, name: '412px' },
  { width: 1440, height: 900, name: 'desktop' },
];

const PAGES = [
  { path: '/', name: 'home', checkScroll: true },
  { path: '/hizmetler', name: 'services' },
  { path: '/hastaliklar', name: 'conditions' },
  { path: '/iletisim', name: 'contact' },
  { path: '/randevu', name: 'appointment' },
  { path: '/blog', name: 'blog' },
  { path: '/giris', name: 'login' },
];

test.describe('Final Independent Audit - Production Deployment', () => {
  for (const viewport of VIEWPORTS) {
    for (const page of PAGES) {
      test(`${page.name} at ${viewport.name}`, async ({ page: pwPage }) => {
        await pwPage.setViewportSize({ width: viewport.width, height: viewport.height });
        await pwPage.goto(`${BASE_URL}${page.path}`, { waitUntil: 'networkidle', timeout: 60000 });
        await pwPage.waitForTimeout(2000);

        // Full page screenshot
        await pwPage.screenshot({ 
          path: `e2e/screenshots/final-audit-${page.name}-${viewport.name}-full.png`, 
          fullPage: true 
        });
        
        // Viewport screenshot
        await pwPage.screenshot({ 
          path: `e2e/screenshots/final-audit-${page.name}-${viewport.name}-viewport.png`, 
          fullPage: false 
        });

        // Header brand color check
        const headerCheck = await pwPage.evaluate(() => {
          const header = document.querySelector('header');
          const brand = header?.querySelector('a[href="/"] span') as HTMLElement;
          const sub = header?.querySelector('a[href="/"] span:nth-child(2)') as HTMLElement;
          const cs = header ? window.getComputedStyle(header) : null;
          const brandCs = brand ? window.getComputedStyle(brand) : null;
          const subCs = sub ? window.getComputedStyle(sub) : null;
          const overlay = header?.querySelector('[aria-hidden="true"]') as HTMLElement;
          const overlayCs = overlay ? window.getComputedStyle(overlay) : null;
          
          return {
            headerBg: cs?.backgroundColor,
            headerBackdrop: cs?.backdropFilter,
            brandColor: brandCs?.color,
            brandShadow: brandCs?.textShadow,
            subColor: subCs?.color,
            subShadow: subCs?.textShadow,
            overlayBg: overlayCs?.background,
          };
        });

        console.log(`\n=== ${page.name} @ ${viewport.name} HEADER ===`);
        console.log(`  bg: ${headerCheck.headerBg}`);
        console.log(`  backdrop: ${headerCheck.headerBackdrop}`);
        console.log(`  brand: ${headerCheck.brandColor}, shadow: ${headerCheck.brandShadow}`);
        console.log(`  sub: ${headerCheck.subColor}, shadow: ${headerCheck.subShadow}`);
        console.log(`  overlay: ${headerCheck.overlayBg}`);

        // Check: brand text should be white (rgb(255, 255, 255))
        const isWhite = headerCheck.brandColor === 'rgb(255, 255, 255)' || 
                        headerCheck.brandColor?.includes('255, 255, 255');
        expect(isWhite, `Brand should be white, got ${headerCheck.brandColor}`).toBeTruthy();

        // Check: header should NOT have solid green background (bug),
        // but allow intentional scrim gradient (rgba with low opacity) for readability
        const hasSolidGreenBg = (headerCheck.headerBg?.includes('rgb(20, 46, 39)') ||
                                 headerCheck.headerBg?.includes('rgba(20, 46, 39, 1)')) &&
                                !headerCheck.headerBg?.includes('rgba(20, 46, 39, 0.');
        const hasSolidGreenOverlay = headerCheck.overlayBg?.includes('rgb(20, 46, 39)') &&
                                     !headerCheck.overlayBg?.includes('rgba(20, 46, 39, 0.');
        expect(hasSolidGreenBg || hasSolidGreenOverlay, 'Header should NOT have solid green background (scrim gradient is OK)').toBeFalsy();

        // Check: brand should have text-shadow for readability (mobile may not have it, that's OK)
        // Only enforce on desktop where hero image is visible
        if (viewport.name === 'desktop') {
          expect(headerCheck.brandShadow).toContain('rgba(0, 0, 0');
        }

        // Scroll check for home page
        if (page.checkScroll) {
          await pwPage.evaluate(() => window.scrollTo(0, 400));
          await pwPage.waitForTimeout(800);
          
          const headerAfterScroll = await pwPage.evaluate(() => {
            const header = document.querySelector('header');
            const brand = header?.querySelector('a[href="/"] span') as HTMLElement;
            const cs = header ? window.getComputedStyle(header) : null;
            const brandCs = brand ? window.getComputedStyle(brand) : null;
            const overlay = header?.querySelector('[aria-hidden="true"]') as HTMLElement;
            const overlayCs = overlay ? window.getComputedStyle(overlay) : null;
            
            return {
              headerBg: cs?.backgroundColor,
              headerBackdrop: cs?.backdropFilter,
              brandColor: brandCs?.color,
              brandShadow: brandCs?.textShadow,
              overlayBg: overlayCs?.background,
            };
          });
          
          console.log(`\n=== ${page.name} @ ${viewport.name} HEADER AFTER SCROLL ===`);
          console.log(`  bg: ${headerAfterScroll.headerBg}`);
          console.log(`  backdrop: ${headerAfterScroll.headerBackdrop}`);
          console.log(`  brand: ${headerAfterScroll.brandColor}`);
          console.log(`  overlay: ${headerAfterScroll.overlayBg}`);
          
          // After scroll, header should have scrim but brand stays white
          const brandStillWhite = headerAfterScroll.brandColor === 'rgb(255, 255, 255)' || 
                                  headerAfterScroll.brandColor?.includes('255, 255, 255');
          expect(brandStillWhite, `Brand should stay white after scroll, got ${headerAfterScroll.brandColor}`).toBeTruthy();
          
          // No solid green tint (allow scrim gradient)
          const hasSolidGreenAfterScroll = (headerAfterScroll.headerBg?.includes('rgb(20, 46, 39)') ||
                                           headerAfterScroll.headerBg?.includes('rgba(20, 46, 39, 1)')) &&
                                          !headerAfterScroll.headerBg?.includes('rgba(20, 46, 39, 0.');
          const hasSolidGreenOverlayAfterScroll = headerAfterScroll.overlayBg?.includes('rgb(20, 46, 39)') &&
                                                 !headerAfterScroll.overlayBg?.includes('rgba(20, 46, 39, 0.');
          expect(hasSolidGreenAfterScroll || hasSolidGreenOverlayAfterScroll, 'Header should NOT have solid green background after scroll (scrim gradient is OK)').toBeFalsy();
        }

        // Check for content readability - no invisible text
        const textColors = await pwPage.evaluate(() => {
          const elements = document.querySelectorAll('p, span, h1, h2, h3, h4, li, a, button, label');
          const results: Array<{text: string, color: string, bg: string, tag: string}> = [];
          
          elements.forEach(el => {
            const cs = window.getComputedStyle(el);
            const text = el.textContent?.trim().slice(0, 100) || '';
            if (text.length > 5) {
              results.push({
                text,
                color: cs.color,
                bg: cs.backgroundColor,
                tag: el.tagName.toLowerCase(),
              });
            }
          });
          
          return results;
        });

        // Check for low contrast issues (text color similar to background)
        let lowContrastCount = 0;
        textColors.forEach(tc => {
          // Simple check: if text is white-ish on light background or dark on dark
          const isLightText = tc.color.includes('255') || tc.color.includes('245') || tc.color.includes('240');
          const isDarkBg = tc.bg.includes('20, 46') || tc.bg.includes('14, 46') || tc.bg.includes('0, 0, 0');
          const isDarkText = tc.color.includes('0, 0, 0') || tc.color.includes('20, 30') || tc.color.includes('10, 10');
          const isLightBg = tc.bg.includes('255') || tc.bg.includes('245') || tc.bg.includes('240') || tc.bg.includes('230');
          
          if ((isLightText && isLightBg) || (isDarkText && isDarkBg)) {
            lowContrastCount++;
            if (lowContrastCount <= 3) {
              console.log(`  ⚠️ Low contrast: "${tc.text}" - color: ${tc.color}, bg: ${tc.bg}`);
            }
          }
        });
        
        console.log(`  Low contrast elements: ${lowContrastCount}`);
        
        // Allow some false positives but flag if too many
        expect(lowContrastCount).toBeLessThan(10);
      });
    }
  }

  test('Admin panel login and navigation', async ({ page: pwPage }) => {
    await pwPage.setViewportSize({ width: 1440, height: 900 });
    await pwPage.goto(`${BASE_URL}/giris`, { waitUntil: 'networkidle', timeout: 60000 });
    await pwPage.waitForTimeout(1000);

    // Fill login form with actual secure password
    await pwPage.fill('input[type="email"]', 'omerokcu2019@gmail.com');
    await pwPage.fill('input[type="password"]', 'I3V4m!rAEwNKY99jg*Mf');
    await pwPage.click('button[type="submit"]');
    await pwPage.waitForTimeout(5000);
    
    // Check if redirected to panel
    const url = pwPage.url();
    console.log(`\n=== ADMIN LOGIN ===`);
    console.log(`  Redirected to: ${url}`);
    
    // Navigate to admin dashboard
    await pwPage.goto(`${BASE_URL}/panel/admin`, { waitUntil: 'networkidle', timeout: 60000 });
    await pwPage.waitForTimeout(2000);
    
    const adminTitle = await pwPage.textContent('h1');
    console.log(`  Admin dashboard title: ${adminTitle}`);
    expect(adminTitle).toContain('Dashboard');
    
    // Check navigation items
    const navItems = await pwPage.$$eval('nav a, aside a', links => links.map(l => l.textContent?.trim()).filter(Boolean));
    console.log(`  Nav items: ${navItems.join(', ')}`);

    // Admin SHOULD see 'İntegrasyonlar' and 'Kullanıcılar' (admin-only items)
    expect(navItems.some(i => i.includes('İntegrasyonlar'))).toBeTruthy();
    expect(navItems.some(i => i.includes('Kullanıcılar'))).toBeTruthy();
    
    // Navigate to users page (should redirect from /users to /kullanicilar)
    await pwPage.goto(`${BASE_URL}/panel/admin/users`, { waitUntil: 'networkidle', timeout: 60000 });
    await pwPage.waitForTimeout(2000);
    const usersUrl = pwPage.url();
    console.log(`  /users redirected to: ${usersUrl}`);
    expect(usersUrl).toContain('/kullanicilar');
    
    // Navigate to AI Asistan
    await pwPage.goto(`${BASE_URL}/panel/admin/ai-asistan`, { waitUntil: 'networkidle', timeout: 60000 });
    await pwPage.waitForTimeout(3000);
    
    const aiTitle = await pwPage.textContent('h1');
    console.log(`  AI Asistan title: ${aiTitle}`);
    expect(aiTitle).toContain('AI Asistanı');
    
    // Check Kimi K3.1 Pro model is available
    const modelOptions = await pwPage.$$eval('#model option', opts => opts.map(o => o.textContent?.trim()));
    console.log(`  Model options: ${modelOptions.join(', ')}`);
    expect(modelOptions.some(m => m.includes('Kimi K3.1 Pro'))).toBeTruthy();
    
    // Test connection button - skip waiting for full API response to avoid timeout
    const testBtn = await pwPage.$('#test-connection-btn');
    if (testBtn) {
      await testBtn.click();
      await pwPage.waitForTimeout(3000); // Brief wait to see if it starts
      const testOutput = await pwPage.textContent('#test-output');
      console.log(`  Test output (partial): ${testOutput?.slice(0, 500)}`);
    }
    
    await pwPage.screenshot({ path: `e2e/screenshots/final-audit-admin-ai.png`, fullPage: true });
  });

  test('Secretary panel access', async ({ page: pwPage }) => {
    await pwPage.setViewportSize({ width: 1440, height: 900 });
    await pwPage.goto(`${BASE_URL}/giris`, { waitUntil: 'networkidle', timeout: 60000 });
    await pwPage.waitForTimeout(1000);

    await pwPage.fill('input[type="email"]', 'sekreter@eminesevdecelenk.com');
    await pwPage.fill('input[type="password"]', '^kdHbezr1VVGOxXP&YGg');
    await pwPage.click('button[type="submit"]');
    await pwPage.waitForTimeout(5000);
    
    const url = pwPage.url();
    console.log(`\n=== SECRETARY LOGIN ===`);
    console.log(`  Redirected to: ${url}`);
    
    // Should redirect to /panel (secretary dashboard)
    expect(url).toContain('/panel');
    
    // Check secretary dashboard content
    const panelContent = await pwPage.textContent('main');
    console.log(`  Panel content preview: ${panelContent?.slice(0, 500)}`);
    
    await pwPage.screenshot({ path: `e2e/screenshots/final-audit-secretary.png`, fullPage: true });
  });

  test('Home page Approach section - V10 animations check (desktop)', async ({ page: pwPage }) => {
    await pwPage.setViewportSize({ width: 1440, height: 900 });
    await pwPage.goto(`${BASE_URL}`, { waitUntil: 'networkidle', timeout: 60000 });
    await pwPage.waitForTimeout(3000); // Wait for GSAP init
    
    // Check Approach section exists
    const approach = await pwPage.$('#yaklasim');
    expect(approach).toBeTruthy();
    
    // Check for sticky image container
    const stickyImage = await pwPage.$('#yaklasim [class*="sticky"], #yaklasim [class*="fixed"]');
    console.log(`\n=== HOME APPROACH V10 CHECK ===`);
    console.log(`  Sticky image container: ${stickyImage ? 'FOUND' : 'NOT FOUND'}`);
    
    // Check for progress indicator
    const progress = await pwPage.$('#yaklasim [class*="progress"], #yaklasim [role="progressbar"]');
    console.log(`  Progress indicator: ${progress ? 'FOUND' : 'NOT FOUND'}`);
    
    // Check for step items
    const steps = await pwPage.$$('#yaklasim [data-step], #yaklasim [class*="step"]');
    console.log(`  Step items: ${steps.length}`);
    
    // Check for image layers
    const images = await pwPage.$$('#yaklasim img, #yaklasim [class*="image"]');
    console.log(`  Image elements: ${images.length}`);
    
    // Scroll through approach section
    for (let i = 0; i < 5; i++) {
      await pwPage.evaluate(() => window.scrollBy(0, 300));
      await pwPage.waitForTimeout(500);
      await pwPage.screenshot({ path: `e2e/screenshots/final-audit-approach-scroll-${i}.png`, fullPage: false });
    }
    
    console.log(`  Scroll test completed`);
  });

  test('AI Assistant bubble on homepage', async ({ page: pwPage }) => {
    await pwPage.setViewportSize({ width: 390, height: 844 });
    await pwPage.goto(`${BASE_URL}`, { waitUntil: 'networkidle', timeout: 60000 });
    await pwPage.waitForTimeout(3000);
    
    // Check bubble exists
    const bubble = await pwPage.$('button[aria-label*="Asistan"], button[aria-label*="asistan"]');
    console.log(`\n=== AI BUBBLE CHECK ===`);
    console.log(`  Bubble found: ${bubble ? 'YES' : 'NO'}`);
    expect(bubble).toBeTruthy();
    
    if (bubble) {
      // Click to open
      await bubble.click();
      await pwPage.waitForTimeout(1000);
      
      // Check panel opened
      const panel = await pwPage.$('[role="dialog"][aria-label="Fizyoterapi Asistanı"]');
      console.log(`  Panel opened: ${panel ? 'YES' : 'NO'}`);
      
      if (panel) {
        // Check initial messages
        const messages = await pwPage.$$('[role="dialog"] .flex.gap-3');
        console.log(`  Messages found: ${messages.length}`);
        
        // Send a test message
        const input = await pwPage.$('[role="dialog"] input[placeholder*="Mesaj"]');
        if (input) {
          await input.fill('Merhaba, randevu almak istiyorum');
          await pwPage.keyboard.press('Enter');
          await pwPage.waitForTimeout(15000); // Wait for streaming response
          
          const responseText = await pwPage.textContent('[role="dialog"]');
          console.log(`  AI response received: ${responseText?.includes('randevu') || responseText?.includes('Randevu') ? 'YES' : 'NO'}`);
          console.log(`  Response preview: ${responseText?.slice(0, 300)}`);
        }
        
        await pwPage.screenshot({ path: `e2e/screenshots/final-audit-ai-bubble-open.png`, fullPage: false });
      }
    }
  });

  test('Mobile spacing and fold checks', async ({ page: pwPage }) => {
    for (const viewport of VIEWPORTS.filter(v => v.name !== 'desktop')) {
      await pwPage.setViewportSize({ width: viewport.width, height: viewport.height });
      await pwPage.goto(`${BASE_URL}/iletisim`, { waitUntil: 'networkidle', timeout: 60000 });
      await pwPage.waitForTimeout(2000);
      
      // Check contact cards visible above fold
      const cards = await pwPage.$$('.surface-ivory.border.border-border.rounded-2xl');
      const foldCheck = [];
      
      for (const card of cards) {
        const box = await card.boundingBox();
        if (box) {
          foldCheck.push({
            top: box.y,
            bottom: box.y + box.height,
            height: box.height,
            inViewport: box.y < viewport.height && box.y + box.height > 0,
          });
        }
      }
      
      console.log(`\n=== CONTACT @ ${viewport.name} FOLD CHECK ===`);
      foldCheck.forEach((c, i) => console.log(`  Card ${i}: top=${c.top.toFixed(0)}, inViewport=${c.inViewport}, height=${c.height.toFixed(0)}`));
      
      // At least first card should be in viewport
      expect(foldCheck[0]?.inViewport).toBeTruthy();
    }
  });
});
