# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: visual-qa-v11.spec.ts >> Visual QA mobile-320 — /iletisim >> Hero: image is LOCAL and properly loaded
- Location: e2e/visual-qa-v11.spec.ts:340:7

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: locator('section:first-of-type img[alt=""]').first()
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" locator('section:first-of-type img[alt=""]').first() with timeout 5000ms
  - waiting for locator('section:first-of-type img[alt=""]').first()

```

```yaml
- navigation:
  - button "previous" [disabled]:
    - img "previous"
  - text: 1/1
  - button "next" [disabled]:
    - img "next"
- link "Next.js 15.5.29 (outdated) Webpack":
  - /url: https://nextjs.org/docs/messages/version-staleness
  - img
  - text: Next.js 15.5.29 (outdated) Webpack
- dialog "Runtime TypeError":
  - text: Runtime TypeError
  - button "Copy Error Info":
    - img
  - button "No related documentation found" [disabled]:
    - img
  - link "Learn more about enabling Node.js inspector for server code with Chrome DevTools":
    - /url: https://nextjs.org/docs/app/building-your-application/configuring/debugging#server-side-code
    - img
  - paragraph: __webpack_require__.a is not a function
  - paragraph: Call Stack 27
  - button "Show 25 ignore-listed frame(s)":
    - text: Show 25 ignore-listed frame(s)
    - img
  - text: eval ./src/app/page.tsx <unknown> rsc)/./src/app/page.tsx (/home/anonim/physio-v2/.next/server/app/page.js (95:1)
- contentinfo:
  - region "Error feedback":
    - paragraph:
      - link "Was this helpful?":
        - /url: https://nextjs.org/telemetry#error-feedback
    - button "Mark as helpful"
    - button "Mark as not helpful"
- button "Open Next.js Dev Tools":
  - img
- button "Open issues overlay": 1 Issue
- button "Collapse issues badge":
  - img
- alert
```

# Test source

```ts
  243 |         }
  244 |       });
  245 | 
  246 |       test('FAQ: answers are VISIBLE when accordion is open', async ({ page }) => {
  247 |         await page.goto('/', { waitUntil: 'networkidle' });
  248 |         await page.waitForTimeout(1000);
  249 | 
  250 |         const faqQuestions = page.locator('#sss button[aria-expanded="false"]');
  251 |         const count = await faqQuestions.count();
  252 |         if (count > 0) {
  253 |           // Open first FAQ
  254 |           await faqQuestions.first().click();
  255 |           await page.waitForTimeout(400);
  256 | 
  257 |           const answer = page.locator('#sss [role="region"]').first();
  258 |           await expect(answer).toBeVisible();
  259 | 
  260 |           const opacity = await answer.evaluate((el) => getComputedStyle(el).opacity);
  261 |           expect(parseFloat(opacity)).toBeGreaterThanOrEqual(0.9);
  262 | 
  263 |           // Answer text should be present
  264 |           const text = await answer.textContent();
  265 |           expect(text).toBeTruthy();
  266 |           expect(text!.trim().length).toBeGreaterThan(20);
  267 |         }
  268 |       });
  269 | 
  270 |       // ============================================================
  271 |       // V11 §10 — CONTACT INFO: Always visible, no empty cards
  272 |       // ============================================================
  273 |       test('Contact: phone number NOT wrapping awkwardly on mobile', async ({ page }) => {
  274 |         await page.goto('/iletisim', { waitUntil: 'networkidle' });
  275 |         const phoneLink = page.locator('a[href^="tel:"]').first();
  276 |         await expect(phoneLink).toBeVisible();
  277 | 
  278 |         const box = await phoneLink.boundingBox();
  279 |         expect(box).not.toBeNull();
  280 |         if (box) {
  281 |           // Should fit in viewport with some margin
  282 |           expect(box.width).toBeLessThanOrEqual(viewport.width - 32);
  283 |         }
  284 |       });
  285 | 
  286 |       test('Contact: WhatsApp icon is CORRECT (not generic)', async ({ page }) => {
  287 |         await page.goto('/iletisim', { waitUntil: 'networkidle' });
  288 |         const waLink = page.locator('a[href*="wa.me"]').first();
  289 |         if (await waLink.isVisible()) {
  290 |           const svg = waLink.locator('svg').first();
  291 |           await expect(svg).toBeVisible();
  292 |           const viewBox = await svg.getAttribute('viewBox');
  293 |           expect(viewBox).toBeTruthy();
  294 |         }
  295 |       });
  296 | 
  297 |       test('Contact: email shows "yakında" if not verified (NOT empty)', async ({ page }) => {
  298 |         await page.goto('/iletisim', { waitUntil: 'networkidle' });
  299 |         const emailSection = page.locator('h3:has-text("E-posta")').first();
  300 |         if (await emailSection.isVisible()) {
  301 |           const parent = emailSection.locator('..');
  302 |           const text = await parent.textContent();
  303 |           expect(text).toMatch(/.+@.+|yakında|hazırlanıyor/i);
  304 |         }
  305 |       });
  306 | 
  307 |       // ============================================================
  308 |       // V11 §5 — SPACING: No giant gaps from hidden content
  309 |       // ============================================================
  310 |       test('Layout: no section has excessive vertical whitespace', async ({ page }) => {
  311 |         await page.goto('/', { waitUntil: 'networkidle' });
  312 |         await page.waitForTimeout(1000);
  313 | 
  314 |         const sections = page.locator('main section[id]');
  315 |         const count = await sections.count();
  316 |         for (let i = 0; i < count; i++) {
  317 |           const box = await sections.nth(i).boundingBox();
  318 |           if (box && box.height > 0) {
  319 |             // Get text content height
  320 |             const textHeight = await sections.nth(i).evaluate((el) => {
  321 |               const texts = Array.from(el.querySelectorAll('p, h1, h2, h3, h4, li, span'));
  322 |               let total = 0;
  323 |               for (const t of texts) {
  324 |                 const rect = t.getBoundingClientRect();
  325 |                 if (rect.height > 0 && rect.width > 0) total += rect.height;
  326 |               }
  327 |               return total;
  328 |             });
  329 |             // Section height shouldn't be 4x content height (indicates giant empty space)
  330 |             if (textHeight > 100) {
  331 |               expect(box.height).toBeLessThan(textHeight * 4);
  332 |             }
  333 |           }
  334 |         }
  335 |       });
  336 | 
  337 |       // ============================================================
  338 |       // V11 §6 — HERO IMAGE: Must be physiotherapy related
  339 |       // ============================================================
  340 |       test('Hero: image is LOCAL and properly loaded', async ({ page }) => {
  341 |         await page.goto('/', { waitUntil: 'networkidle' });
  342 |         const heroImg = page.locator('section:first-of-type img[alt=""]').first();
> 343 |         await expect(heroImg).toBeVisible();
      |                               ^ Error: expect(locator).toBeVisible() failed
  344 | 
  345 |         const src = await heroImg.getAttribute('src');
  346 |         expect(src).toMatch(/\/images\/hero-/);
  347 |         expect(src).not.toContain('unsplash');
  348 |         expect(src).not.toContain('images.unsplash.com');
  349 | 
  350 |         // Check natural dimensions loaded
  351 |         const naturalWidth = await heroImg.evaluate((el: HTMLImageElement) => el.naturalWidth);
  352 |         expect(naturalWidth).toBeGreaterThan(500);
  353 |       });
  354 | 
  355 |       // ============================================================
  356 |       // REDUCED MOTION — Animations disabled
  357 |       // ============================================================
  358 |       test('Reduced motion: animations are disabled', async ({ page }) => {
  359 |         await page.emulateMedia({ reducedMotion: 'reduce' });
  360 |         await page.goto('/', { waitUntil: 'networkidle' });
  361 | 
  362 |         // Hero image should NOT have transform animation
  363 |         const heroImg = page.locator('section:first-of-type [style*="scale"]').first();
  364 |         if (await heroImg.isVisible()) {
  365 |           const style = await heroImg.getAttribute('style');
  366 |           // In reduced motion, GSAP should not apply transform
  367 |           // This is a soft check — main thing is no errors
  368 |         }
  369 |       });
  370 | 
  371 |       // ============================================================
  372 |       // PERFORMANCE — Core Web Vitals targets
  373 |       // ============================================================
  374 |       test('Performance: LCP < 2.5s, CLS < 0.1, INP < 200ms (lab)', async ({ page }) => {
  375 |         await page.goto('/', { waitUntil: 'load' });
  376 | 
  377 |         const metrics = await page.evaluate(() => {
  378 |           return new Promise((resolve) => {
  379 |             new PerformanceObserver((list) => {
  380 |               const entries = list.getEntries();
  381 |               const lcp = entries.find(e => e.entryType === 'largest-contentful-paint');
  382 |               const cls = entries.filter(e => e.entryType === 'layout-shift' && !(e as any).hadRecentInput);
  383 |               const inp = entries.find(e => e.entryType === 'first-input' || e.entryType === 'event');
  384 | 
  385 |               resolve({
  386 |                 lcp: lcp ? (lcp as any).startTime : null,
  387 |                 cls: cls.reduce((sum, e) => sum + (e as any).value, 0),
  388 |                 inp: inp ? (inp as any).processingStart - (inp as any).startTime : null,
  389 |               });
  390 |             }).observe({ type: 'largest-contentful-paint', buffered: true });
  391 |             new PerformanceObserver((list) => {
  392 |               const entries = list.getEntries();
  393 |               const cls = entries.filter(e => e.entryType === 'layout-shift' && !(e as any).hadRecentInput);
  394 |               // CLS handled above
  395 |             }).observe({ type: 'layout-shift', buffered: true });
  396 |             new PerformanceObserver((list) => {
  397 |               const entries = list.getEntries();
  398 |               // INP handled above
  399 |             }).observe({ type: 'first-input', buffered: true });
  400 | 
  401 |             // Fallback timeout
  402 |             setTimeout(() => resolve({ lcp: null, cls: 0, inp: null }), 3000);
  403 |           });
  404 |         });
  405 | 
  406 |         if (metrics.lcp) expect(metrics.lcp).toBeLessThan(2500);
  407 |         expect(metrics.cls).toBeLessThan(0.1);
  408 |         if (metrics.inp) expect(metrics.inp).toBeLessThan(200);
  409 |       });
  410 |     });
  411 |   }
  412 | }
  413 | 
  414 | // Cross-page visual consistency
  415 | test.describe('Cross-page visual consistency', () => {
  416 |   for (const viewport of viewports) {
  417 |     for (const route of routes) {
  418 |       test(`${viewport.name} - ${route} no horizontal overflow`, async ({ page }) => {
  419 |         await page.setViewportSize({ width: viewport.width, height: viewport.height });
  420 |         await page.goto(route, { waitUntil: 'networkidle' });
  421 |         const bodyWidth = await page.evaluate(() => document.body.scrollWidth);
  422 |         expect(bodyWidth).toBeLessThanOrEqual(viewport.width + 2);
  423 |       });
  424 |     }
  425 |   }
  426 | });
```