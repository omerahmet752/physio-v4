# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: visual-qa-v11.spec.ts >> Visual QA mobile-320 — /fiyatlar >> Hero: accent word "Katın." is CHAMPAGNE
- Location: e2e/visual-qa-v11.spec.ts:123:7

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: locator('#hero-heading .text-champagne').first()
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" locator('#hero-heading .text-champagne').first() with timeout 5000ms
  - waiting for locator('#hero-heading .text-champagne').first()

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
  26  |     test.describe(`Visual QA ${viewport.name} — ${route}`, () => {
  27  |       test.use({ viewport: { width: viewport.width, height: viewport.height } });
  28  | 
  29  |       test('page loads without JS errors', async ({ page }) => {
  30  |         const errors: string[] = [];
  31  |         page.on('pageerror', (err) => errors.push(err.message));
  32  |         await page.goto(route, { waitUntil: 'networkidle', timeout: 30000 });
  33  |         expect(errors.length).toBe(0);
  34  |       });
  35  | 
  36  |       test('NO horizontal overflow', async ({ page }) => {
  37  |         await page.goto(route, { waitUntil: 'networkidle' });
  38  |         const bodyWidth = await page.evaluate(() => document.body.scrollWidth);
  39  |         const viewportWidth = viewport.width;
  40  |         expect(bodyWidth).toBeLessThanOrEqual(viewportWidth + 2); // 2px tolerance for scrollbar
  41  |       });
  42  | 
  43  |       // ============================================================
  44  |       // V11 §3 — HEADER: Brand & menu ALWAYS visible
  45  |       // ============================================================
  46  |       test('Header: brand name is LIGHT text on ANY background', async ({ page }) => {
  47  |         await page.goto(route, { waitUntil: 'networkidle' });
  48  |         const brand = page.locator('header a[href="/"] span').first();
  49  |         await expect(brand).toBeVisible();
  50  | 
  51  |         const color = await brand.evaluate((el) => {
  52  |           const style = getComputedStyle(el);
  53  |           return style.color;
  54  |         });
  55  |         // Must be light (white/ivory) — NOT dark forest
  56  |         const rgb = color.match(/\d+/g)?.map(Number) ?? [0, 0, 0];
  57  |         const luminance = (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) / 255;
  58  |         expect(luminance).toBeGreaterThan(0.6); // light text
  59  |       });
  60  | 
  61  |       test('Header: hamburger icon is LIGHT (white)', async ({ page }) => {
  62  |         await page.goto(route, { waitUntil: 'networkidle' });
  63  |         const hamburger = page.locator('header button[aria-label*="Menü"]');
  64  |         await expect(hamburger).toBeVisible();
  65  | 
  66  |         const color = await hamburger.evaluate((el) => {
  67  |           const svg = el.querySelector('svg');
  68  |           return svg ? getComputedStyle(svg).color : getComputedStyle(el).color;
  69  |         });
  70  |         const rgb = color.match(/\d+/g)?.map(Number) ?? [0, 0, 0];
  71  |         const luminance = (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) / 255;
  72  |         expect(luminance).toBeGreaterThan(0.7);
  73  |       });
  74  | 
  75  |       test('Header: nav links readable on scrolled state', async ({ page }) => {
  76  |         await page.goto(route, { waitUntil: 'networkidle' });
  77  |         // Scroll to trigger header transition
  78  |         await page.evaluate(() => window.scrollTo(0, 200));
  79  |         await page.waitForTimeout(300);
  80  | 
  81  |         const navLink = page.locator('header nav a[href="/hizmetler"]').first();
  82  |         if (await navLink.isVisible()) {
  83  |           const color = await navLink.evaluate((el) => getComputedStyle(el).color);
  84  |           const rgb = color.match(/\d+/g)?.map(Number) ?? [0, 0, 0];
  85  |           const luminance = (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) / 255;
  86  |           expect(luminance).toBeGreaterThan(0.5);
  87  |         }
  88  |       });
  89  | 
  90  |       // ============================================================
  91  |       // V11 §6 — HERO: Title NOT under header, readable
  92  |       // ============================================================
  93  |       test('Hero: headline NOT under header (has top padding)', async ({ page }) => {
  94  |         await page.goto('/', { waitUntil: 'networkidle' });
  95  | 
  96  |         const headerHeight = await page.evaluate(() => {
  97  |           const header = document.querySelector('header');
  98  |           return header ? header.getBoundingClientRect().height : 0;
  99  |         });
  100 | 
  101 |         const heroTitle = page.locator('#hero-heading').first();
  102 |         await expect(heroTitle).toBeVisible();
  103 | 
  104 |         const titleRect = await heroTitle.boundingBox();
  105 |         expect(titleRect).not.toBeNull();
  106 |         if (titleRect) {
  107 |           // Title top should be below header bottom
  108 |           expect(titleRect.y).toBeGreaterThan(headerHeight - 2); // 2px tolerance
  109 |         }
  110 |       });
  111 | 
  112 |       test('Hero: first headline line is WHITE (readable on image)', async ({ page }) => {
  113 |         await page.goto('/', { waitUntil: 'networkidle' });
  114 |         const firstLine = page.locator('#hero-heading [data-mask-reveal]').first();
  115 |         await expect(firstLine).toBeVisible();
  116 | 
  117 |         const color = await firstLine.evaluate((el) => getComputedStyle(el).color);
  118 |         const rgb = color.match(/\d+/g)?.map(Number) ?? [0, 0, 0];
  119 |         const luminance = (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) / 255;
  120 |         expect(luminance).toBeGreaterThan(0.8); // near-white
  121 |       });
  122 | 
  123 |       test('Hero: accent word "Katın." is CHAMPAGNE', async ({ page }) => {
  124 |         await page.goto('/', { waitUntil: 'networkidle' });
  125 |         const accent = page.locator('#hero-heading .text-champagne').first();
> 126 |         await expect(accent).toBeVisible();
      |                              ^ Error: expect(locator).toBeVisible() failed
  127 | 
  128 |         const color = await accent.evaluate((el) => getComputedStyle(el).color);
  129 |         const rgb = color.match(/\d+/g)?.map(Number) ?? [0, 0, 0];
  130 |         // Champagne #C5A77D ≈ rgb(197, 167, 125)
  131 |         expect(rgb[0]).toBeGreaterThan(180);
  132 |         expect(rgb[1]).toBeGreaterThan(150);
  133 |         expect(rgb[2]).toBeLessThan(140);
  134 |       });
  135 | 
  136 |       test('Hero: CTA "Randevu Al" is CHAMPAGNE bg with DEEP FOREST text (not white)', async ({ page }) => {
  137 |         await page.goto('/', { waitUntil: 'networkidle' });
  138 |         // Target Hero CTA specifically (not Header CTA)
  139 |         const cta = page.locator('[data-hero-cta]').first();
  140 |         await expect(cta).toBeVisible();
  141 | 
  142 |         const bg = await cta.evaluate((el) => getComputedStyle(el).backgroundColor);
  143 |         const text = await cta.evaluate((el) => getComputedStyle(el).color);
  144 | 
  145 |         // bg should be champagne (not transparent)
  146 |         const bgRgb = bg.match(/\d+/g)?.map(Number) ?? [0, 0, 0];
  147 |         expect(bgRgb[0]).toBeGreaterThan(180); // champagne R
  148 |         expect(bgRgb[1]).toBeGreaterThan(150); // champagne G
  149 |         expect(bgRgb[2]).toBeLessThan(140);    // champagne B
  150 | 
  151 |         // text should be deep forest (dark)
  152 |         const textRgb = text.match(/\d+/g)?.map(Number) ?? [255, 255, 255];
  153 |         const textLum = (0.299 * textRgb[0] + 0.587 * textRgb[1] + 0.114 * textRgb[2]) / 255;
  154 |         expect(textLum).toBeLessThan(0.3); // dark text
  155 |       });
  156 | 
  157 |       test('Hero: secondary CTA "Çalışma Alanları" is WHITE outline', async ({ page }) => {
  158 |         await page.goto('/', { waitUntil: 'networkidle' });
  159 |         const cta = page.locator('a[href="#hizmetler"]').first();
  160 |         await expect(cta).toBeVisible();
  161 | 
  162 |         const border = await cta.evaluate((el) => getComputedStyle(el).borderTopColor);
  163 |         const text = await cta.evaluate((el) => getComputedStyle(el).color);
  164 | 
  165 |         const borderRgb = border.match(/\d+/g)?.map(Number) ?? [0, 0, 0];
  166 |         const textRgb = text.match(/\d+/g)?.map(Number) ?? [0, 0, 0];
  167 | 
  168 |         // White/light border
  169 |         expect(borderRgb[0]).toBeGreaterThan(200);
  170 |         // White text
  171 |         expect(textRgb[0]).toBeGreaterThan(200);
  172 |       });
  173 | 
  174 |       test('Hero: "Keşfet" scroll indicator is HORIZONTALLY CENTERED (≤2px)', async ({ page }) => {
  175 |         await page.goto('/', { waitUntil: 'networkidle' });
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
```