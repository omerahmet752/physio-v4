# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: contact-preview.spec.ts >> Contact Page Visual Diagnostic - Preview >> Contact page at 412px
- Location: e2e/contact-preview.spec.ts:20:5

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: page.goto: Test timeout of 30000ms exceeded.
Call log:
  - navigating to "https://physio-v2-286yrbm3s-sanala.vercel.app/iletisim", waiting until "networkidle"

```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - link "Skip to content":
    - /url: "#geist-skip-nav"
  - generic [ref=e3]:
    - banner [ref=e4]:
      - link "Vercel logo":
        - /url: /home
        - button [ref=e5] [cursor=pointer]:
          - img "Vercel Logo" [ref=e6]
      - navigation [ref=e8]:
        - navigation [ref=e9]:
          - link [ref=e10] [cursor=pointer]:
            - /url: /signup?next=%2Fsso-api%3Furl%3Dhttps%253A%252F%252Fphysio-v2-286yrbm3s-sanala.vercel.app%252Filetisim%26nonce%3D7168c345ed964d93704faae9f7c30cb1c8c133a1518a357b452848331da5c99f
            - paragraph [ref=e12]: Sign Up
    - main [ref=e13]:
      - generic [ref=e15]:
        - heading "Log in to Vercel" [level=1] [ref=e18]
        - generic [ref=e19]:
          - generic [ref=e20]:
            - textbox "Email Address" [ref=e23]
            - button "Continue with Email" [ref=e26] [cursor=pointer]
          - generic [ref=e29]:
            - button "Continue with Google" [ref=e30] [cursor=pointer]:
              - generic [ref=e34]:
                - generic [ref=e35]: Continue with
                - text: Google
            - button "Continue with GitHub" [ref=e36] [cursor=pointer]:
              - generic [ref=e40]:
                - generic [ref=e41]: Continue with
                - text: GitHub
            - button "Continue with ChatGPT" [ref=e42] [cursor=pointer]:
              - generic [ref=e46]:
                - generic [ref=e47]: Continue with
                - text: ChatGPT
            - button "Continue with SAML SSO" [ref=e49] [cursor=pointer]
            - button "Continue with Passkey" [ref=e54] [cursor=pointer]
            - button "Show other options" [ref=e59] [cursor=pointer]
        - paragraph [ref=e62]:
          - text: Don't have an account?
          - link "Sign Up" [ref=e63] [cursor=pointer]:
            - /url: /signup?next=%2Fsso-api%3Furl%3Dhttps%253A%252F%252Fphysio-v2-286yrbm3s-sanala.vercel.app%252Filetisim%26nonce%3D7168c345ed964d93704faae9f7c30cb1c8c133a1518a357b452848331da5c99f
      - generic [ref=e66]:
        - link "Terms" [ref=e67] [cursor=pointer]:
          - /url: /legal/terms
        - link "Privacy Policy" [ref=e68] [cursor=pointer]:
          - /url: /legal/privacy-notice
  - alert [ref=e69]
```

# Test source

```ts
  1   | import { test, expect } from '@playwright/test';
  2   | 
  3   | const PREVIEW_URL = 'https://physio-v2-286yrbm3s-sanala.vercel.app';
  4   | 
  5   | const MOBILE_VIEWPORTS = [
  6   |   { width: 320, height: 568, name: '320px' },
  7   |   { width: 390, height: 844, name: '390px' },
  8   |   { width: 412, height: 915, name: '412px' },
  9   | ];
  10  | 
  11  | const EXPECTED_CONTACT_INFO = {
  12  |   phone: '+90 535 684 23 81',
  13  |   email: 'merhaba@eminesevdecelenk.com',
  14  |   address: 'Tınaztepe Sk. No:24 D:1',
  15  |   hours: '09:00 – 18:00',
  16  | };
  17  | 
  18  | test.describe('Contact Page Visual Diagnostic - Preview', () => {
  19  |   for (const viewport of MOBILE_VIEWPORTS) {
  20  |     test(`Contact page at ${viewport.name}`, async ({ page }) => {
  21  |       await page.setViewportSize({ width: viewport.width, height: viewport.height });
> 22  |       await page.goto(`${PREVIEW_URL}/iletisim`, { waitUntil: 'networkidle' });
      |                  ^ Error: page.goto: Test timeout of 30000ms exceeded.
  23  | 
  24  |       // Wait for fonts and any animations
  25  |       await page.waitForTimeout(1500);
  26  | 
  27  |       // Capture full page screenshot
  28  |       await page.screenshot({
  29  |         path: `e2e/screenshots/contact-${viewport.name}-full.png`,
  30  |         fullPage: true,
  31  |       });
  32  | 
  33  |       // Check computed styles for contact cards
  34  |       const contactCards = page.locator('.surface-ivory.border.border-border.rounded-2xl');
  35  |       const cardCount = await contactCards.count();
  36  | 
  37  |       console.log(`\n=== ${viewport.name} - Contact Cards Found: ${cardCount} ===`);
  38  | 
  39  |       for (let i = 0; i < cardCount; i++) {
  40  |         const card = contactCards.nth(i);
  41  |         const isVisible = await card.isVisible();
  42  |         const boundingBox = await card.boundingBox();
  43  | 
  44  |         if (!isVisible) {
  45  |           console.log(`  Card ${i}: NOT VISIBLE`);
  46  |           continue;
  47  |         }
  48  | 
  49  |         if (!boundingBox || boundingBox.height < 10) {
  50  |           console.log(`  Card ${i}: ZERO/NEAR-ZERO HEIGHT (${boundingBox?.height}px)`);
  51  |           continue;
  52  |         }
  53  | 
  54  |         // Get computed styles
  55  |         const styles = await card.evaluate((el) => {
  56  |           const cs = window.getComputedStyle(el);
  57  |           return {
  58  |             opacity: cs.opacity,
  59  |             visibility: cs.visibility,
  60  |             display: cs.display,
  61  |             color: cs.color,
  62  |             backgroundColor: cs.backgroundColor,
  63  |             fontSize: cs.fontSize,
  64  |             lineHeight: cs.lineHeight,
  65  |             height: cs.height,
  66  |             minHeight: cs.minHeight,
  67  |             overflow: cs.overflow,
  68  |             clipPath: cs.clipPath,
  69  |             transform: cs.transform,
  70  |           };
  71  |         });
  72  | 
  73  |         console.log(`  Card ${i}: visible=${isVisible}, height=${boundingBox.height}px, opacity=${styles.opacity}, color=${styles.color}, bg=${styles.backgroundColor}`);
  74  | 
  75  |         // Check child elements for text content
  76  |         const children = card.locator('*');
  77  |         const childCount = await children.count();
  78  |         for (let j = 0; j < Math.min(childCount, 15); j++) {
  79  |           const child = children.nth(j);
  80  |           const childVisible = await child.isVisible();
  81  |           const childBox = await child.boundingBox();
  82  |           if (childVisible && childBox && childBox.height > 0) {
  83  |             const text = await child.textContent();
  84  |             if (text && text.trim().length > 0) {
  85  |               const childStyles = await child.evaluate((el) => {
  86  |                 const cs = window.getComputedStyle(el);
  87  |                 return {
  88  |                   color: cs.color,
  89  |                   opacity: cs.opacity,
  90  |                   visibility: cs.visibility,
  91  |                   display: cs.display,
  92  |                   fontSize: cs.fontSize,
  93  |                 };
  94  |               });
  95  |               console.log(`    Child ${j}: "${text.trim().slice(0,80)}" color=${childStyles.color} opacity=${childStyles.opacity} fontSize=${childStyles.fontSize}`);
  96  |             }
  97  |           }
  98  |         }
  99  |       }
  100 | 
  101 |       // Check for expected contact info text content in page
  102 |       const pageText = await page.locator('main').textContent();
  103 |       console.log(`\n  Page text contains:`);
  104 |       console.log(`    Phone: ${pageText?.includes(EXPECTED_CONTACT_INFO.phone)}`);
  105 |       console.log(`    Email: ${pageText?.includes(EXPECTED_CONTACT_INFO.email)}`);
  106 |       console.log(`    Address: ${pageText?.includes(EXPECTED_CONTACT_INFO.address)}`);
  107 |       console.log(`    Hours: ${pageText?.includes(EXPECTED_CONTACT_INFO.hours)}`);
  108 | 
  109 |       // Check header
  110 |       const header = page.locator('header');
  111 |       const headerStyles = await header.evaluate((el) => {
  112 |         const cs = window.getComputedStyle(el);
  113 |         return {
  114 |           backgroundColor: cs.backgroundColor,
  115 |           backdropFilter: cs.backdropFilter,
  116 |           boxShadow: cs.boxShadow,
  117 |         };
  118 |       });
  119 |       console.log(`\n  Header: bg=${headerStyles.backgroundColor}, backdrop=${headerStyles.backdropFilter}`);
  120 | 
  121 |       const brandName = page.locator('header a[href="/"] span').first();
  122 |       const brandStyles = await brandName.evaluate((el) => {
```