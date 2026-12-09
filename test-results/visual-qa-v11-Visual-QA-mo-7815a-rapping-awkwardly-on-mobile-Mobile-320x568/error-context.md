# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: visual-qa-v11.spec.ts >> Visual QA mobile-320 — /fiyatlar >> Contact: phone number NOT wrapping awkwardly on mobile
- Location: e2e/visual-qa-v11.spec.ts:273:7

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: locator('a[href^="tel:"]').first()
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" locator('a[href^="tel:"]').first() with timeout 5000ms
  - waiting for locator('a[href^="tel:"]').first()

```

# Test source

```ts
  176 |         const indicator = page.locator('[data-scroll-indicator]').first();
  177 |         await expect(indicator).toBeVisible();
  178 | 
  179 |         const box = await indicator.boundingBox();
  180 |         expect(box).not.toBeNull();
  181 |         if (box) {
  182 |           const viewportCenter = viewport.width / 2;
  183 |           const indicatorCenter = box.x + box.width / 2;
  184 |           const offset = Math.abs(indicatorCenter - viewportCenter);
  185 |           expect(offset).toBeLessThanOrEqual(2); // V11 spec: ≤2px
  186 |         }
  187 |       });
  188 | 
  189 |       // ============================================================
  190 |       // V11 §4 — CONTENT VISIBILITY: No invisible text from animations
  191 |       // ============================================================
  192 |       test('Content: ALL section headings have opacity 1 after load', async ({ page }) => {
  193 |         await page.goto('/', { waitUntil: 'networkidle' });
  194 |         // Scroll to trigger ScrollTrigger animations (GSAP)
  195 |         await page.evaluate(() => {
  196 |           window.scrollTo(0, document.body.scrollHeight);
  197 |           // Refresh ScrollTrigger to recalculate positions
  198 |           if (window.ScrollTrigger) window.ScrollTrigger.refresh();
  199 |         });
  200 |         await page.waitForTimeout(2000); // Wait for GSAP animations to complete (stagger + duration)
  201 |         // Scroll back up
  202 |         await page.evaluate(() => window.scrollTo(0, 0));
  203 |         await page.waitForTimeout(500);
  204 | 
  205 |         const headings = page.locator('h2[id]');
  206 |         const count = await headings.count();
  207 |         console.log(`Found ${count} h2[id] elements`);
  208 |         for (let i = 0; i < count; i++) {
  209 |           const el = headings.nth(i);
  210 |           const id = await el.getAttribute('id');
  211 |           const opacity = await el.evaluate((el) => getComputedStyle(el).opacity);
  212 |           const parentOpacity = await el.evaluate((el) => getComputedStyle(el.parentElement).opacity);
  213 |           const visible = await el.isVisible();
  214 |           console.log(`  h2#${id}: opacity=${opacity}, parentOpacity=${parentOpacity}, visible=${visible}`);
  215 |           expect(parseFloat(opacity)).toBeGreaterThanOrEqual(0.95);
  216 |         }
  217 |       });
  218 | 
  219 |       test('Content: ALL paragraph text has opacity 1 after load', async ({ page }) => {
  220 |         await page.goto('/', { waitUntil: 'networkidle' });
  221 |         // Scroll to trigger ScrollTrigger animations (GSAP)
  222 |         await page.evaluate(() => {
  223 |           window.scrollTo(0, document.body.scrollHeight);
  224 |           if (window.ScrollTrigger) window.ScrollTrigger.refresh();
  225 |         });
  226 |         await page.waitForTimeout(2000); // Wait for GSAP animations to complete
  227 |         await page.evaluate(() => window.scrollTo(0, 0));
  228 |         await page.waitForTimeout(500);
  229 | 
  230 |         const paragraphs = page.locator('main p:not([class*="sr-only"])');
  231 |         const count = await paragraphs.count();
  232 |         let checked = 0;
  233 |         for (let i = 0; i < count && checked < 20; i++) {
  234 |           const opacity = await paragraphs.nth(i).evaluate((el) => getComputedStyle(el).opacity);
  235 |           if (parseFloat(opacity) < 0.95) {
  236 |             const text = await paragraphs.nth(i).textContent();
  237 |             if (text && text.trim().length > 10) {
  238 |               // Only check meaningful text
  239 |               expect(parseFloat(opacity)).toBeGreaterThanOrEqual(0.95);
  240 |             }
  241 |           }
  242 |           checked++;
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
> 276 |         await expect(phoneLink).toBeVisible();
      |                                 ^ Error: expect(locator).toBeVisible() failed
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
  343 |         await expect(heroImg).toBeVisible();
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
```