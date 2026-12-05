const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE_URL = 'https://physio-v2-preview.vercel.app';
const VIEWPORTS = [
  { name: 'mobile-320', width: 320, height: 600 },
  { name: 'mobile-390', width: 390, height: 844 },
  { name: 'mobile-412', width: 412, height: 915 },
  { name: 'desktop-1440', width: 1440, height: 900 }
];

const PAGES = [
  { name: 'home', path: '/' },
  { name: 'services', path: '/hizmetler' },
  { name: 'conditions', path: '/hastaliklar' },
  { name: 'blog', path: '/blog' },
  { name: 'contact', path: '/iletisim' },
  { name: 'booking', path: '/randevu' },
  { name: 'about', path: '/hakkinda' },
  { name: 'pricing', path: '/fiyatlar' },
  { name: 'gallery', path: '/galeri' },
  { name: 'login', path: '/giris' },
  { name: 'kvkk', path: '/kvkk' },
];

const ADMIN_CREDENTIALS = {
  email: 'omerokcu2019@gmail.com',
  password: 'I3V4m!rAEwNKY99jg*Mf'
};

const SECRETARY_CREDENTIALS = {
  email: 'sekreter@eminesevdecelenk.com',
  password: '^kdHbezr1VVGOxXP&YGg'
};

const results = [];
const screenshotsDir = path.join(__dirname, 'audit-screenshots-fixed');
const videosDir = path.join(__dirname, 'audit-videos-fixed');

if (!fs.existsSync(screenshotsDir)) fs.mkdirSync(screenshotsDir, { recursive: true });
if (!fs.existsSync(videosDir)) fs.mkdirSync(videosDir, { recursive: true });

function addResult(viewport, page, issueType, severity, description, screenshotPath = null) {
  results.push({ viewport, page, issue_type: issueType, severity, description, screenshot_path: screenshotPath });
}

async function takeScreenshot(page, name) {
  const filepath = path.join(screenshotsDir, `${name}.png`);
  await page.screenshot({ path: filepath, fullPage: true });
  return filepath;
}

async function getComputedStyle(page, selector) {
  return await page.evaluate((sel) => {
    const el = document.querySelector(sel);
    if (!el) return null;
    const style = window.getComputedStyle(el);
    return {
      color: style.color,
      backgroundColor: style.backgroundColor,
      fontSize: style.fontSize,
      lineHeight: style.lineHeight
    };
  }, selector);
}

async function checkSpacing(page) {
  return await page.evaluate(() => {
    const sections = document.querySelectorAll('section, main > div[id], main > div[class*="section"]');
    const gaps = [];
    let prevBottom = 0;
    let first = true;

    sections.forEach((section, i) => {
      const rect = section.getBoundingClientRect();
      const style = window.getComputedStyle(section);
      const marginTop = parseFloat(style.marginTop);
      const paddingTop = parseFloat(style.paddingTop);

      if (!first && rect.top - prevBottom > 80) {
        gaps.push({
          index: i,
          gap: rect.top - prevBottom,
          element: section.tagName + (section.id ? '#' + section.id : '') + (section.className ? '.' + section.className.split(' ')[0] : '')
        });
      }
      prevBottom = rect.bottom;
      first = false;
    });
    return gaps;
  });
}

async function checkTextOverlaps(page) {
  return await page.evaluate(() => {
    const textElements = document.querySelectorAll('h1, h2, h3, h4, h5, h6, p, span, a, li, td, th, button, label');
    const overlaps = [];

    for (let i = 0; i < textElements.length; i++) {
      const el1 = textElements[i];
      const rect1 = el1.getBoundingClientRect();
      if (rect1.width === 0 || rect1.height === 0) continue;

      for (let j = i + 1; j < textElements.length; j++) {
        const el2 = textElements[j];
        const rect2 = el2.getBoundingClientRect();
        if (rect2.width === 0 || rect2.height === 0) continue;

        const overlapX = Math.max(0, Math.min(rect1.right, rect2.right) - Math.max(rect1.left, rect2.left));
        const overlapY = Math.max(0, Math.min(rect1.bottom, rect2.bottom) - Math.max(rect1.top, rect2.top));

        if (overlapX > 10 && overlapY > 10) {
          const el1ContainsEl2 = rect1.left <= rect2.left && rect1.right >= rect2.right && rect1.top <= rect2.top && rect1.bottom >= rect2.bottom;
          const el2ContainsEl1 = rect2.left <= rect1.left && rect2.right >= rect1.right && rect2.top <= rect1.top && rect2.bottom >= rect1.bottom;

          if (!el1ContainsEl2 && !el2ContainsEl1) {
            overlaps.push({
              element1: el1.tagName + (el1.id ? '#' + el1.id : '') + (el1.className ? '.' + el1.className.split(' ')[0] : ''),
              element2: el2.tagName + (el2.id ? '#' + el2.id : '') + (el2.className ? '.' + el2.className.split(' ')[0] : ''),
              overlapX, overlapY
            });
          }
        }
      }
    }
    return overlaps;
  });
}

async function checkTurkishContent(page) {
  return await page.evaluate(() => {
    const text = document.body.innerText;
    const issues = [];

    // Check for common Turkish spelling issues
    const checks = [
      { pattern: /\biletisim\b/gi, correct: 'iletişim' },
      { pattern: /\bhakkimizda\b/gi, correct: 'hakkımızda' },
      { pattern: /\bozel\b/gi, correct: 'özel' },
      { pattern: /\bguncel\b/gi, correct: 'güncel' },
      { pattern: /\btibbi\b/gi, correct: 'tıbbi' },
      { pattern: /\bfizyoterapi\b/gi, correct: 'fizyoterapi' }, // This is correct
      { pattern: /\brandevu\b/gi, correct: 'randevu' }, // This is correct
      { pattern: /\bhastalik\b/gi, correct: 'hastalık' },
      { pattern: /\btedavi\b/gi, correct: 'tedavi' }, // This is correct
      { pattern: /\bmuayene\b/gi, correct: 'muayene' }, // This is correct
    ];

    checks.forEach(c => {
      const matches = text.match(c.pattern);
      if (matches) {
        matches.forEach(m => {
          if (m.toLowerCase() === c.pattern.source.replace(/\\\b|\\b|\\/g, '').toLowerCase() && m !== c.correct) {
            issues.push(`Turkish char missing: "${m}" should be "${c.correct}"`);
          }
        });
      }
    });

    // Check for sentences starting with lowercase (should be capitalized)
    const sentences = text.split(/[.!?]\s+/);
    sentences.forEach(s => {
      const trimmed = s.trim();
      if (trimmed && /^[a-zğüşıöç]/.test(trimmed) && trimmed.length > 3) {
        issues.push(`Sentence starts with lowercase: "${trimmed.substring(0, 50)}..."`);
      }
    });

    return { text: text.substring(0, 5000), issues };
  });
}

async function testAnimations(page, viewport) {
  return await page.evaluate((vp) => {
    const isMobile = vp.width < 768;
    const results = {
      scrollAnimations: false,
      framerMotion: false,
      contentHidden: false,
      details: []
    };

    // Check for scroll animation classes (V10 GSAP)
    const scrollAnimated = document.querySelectorAll('[class*="animate"], [class*="scroll"], [data-aos], [class*="reveal"], [class*="gsap"], [id*="yaklasim"] [class*="sticky"], [id*="yaklasim"] [class*="progress"]');
    if (scrollAnimated.length > 0) {
      results.scrollAnimations = true;
      results.details.push(`Found ${scrollAnimated.length} scroll-animated elements`);
    }

    // Check for Framer Motion
    const framerElements = document.querySelectorAll('[class*="framer"], [data-framer], [style*="transform"]');
    if (framerElements.length > 0) {
      results.framerMotion = true;
      results.details.push(`Found ${framerElements.length} Framer Motion elements`);
    }

    // Check for hidden content due to animations
    const hiddenElements = document.querySelectorAll('[style*="opacity: 0"], [style*="visibility: hidden"], [class*="hidden"], [class*="invisible"]');
    let actuallyHidden = 0;
    hiddenElements.forEach(el => {
      const style = window.getComputedStyle(el);
      if (style.opacity === '0' && style.visibility !== 'hidden' && el.offsetWidth > 0 && el.offsetHeight > 0) {
        actuallyHidden++;
      }
    });
    if (actuallyHidden > 0) {
      results.contentHidden = true;
      results.details.push(`${actuallyHidden} elements hidden by opacity animations`);
    }

    return results;
  }, viewport);
}

async function testPage(page, viewport, pageInfo) {
  const { name, path: pagePath } = pageInfo;
  const url = BASE_URL + pagePath;

  await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(2000);

  const viewportName = viewport.name;
  const pageName = name;

  // Take initial screenshot
  const initialScreenshot = await takeScreenshot(page, `${viewportName}-${pageName}-initial`);

  // 1. Check header brand text color
  const headerBrand = await getComputedStyle(page, 'header a[href="/"] span, header a[href="/"] > span:first-child, header .font-display');
  if (headerBrand) {
    const isWhite = headerBrand.color === 'rgb(255, 255, 255)' || headerBrand.color === '#ffffff';
    if (!isWhite) {
      addResult(viewportName, pageName, 'header_brand_color', 'critical',
        `Header brand text is not pure white: ${headerBrand.color}`, initialScreenshot);
    } else {
      addResult(viewportName, pageName, 'header_brand_color', 'info', `Header brand is correctly white: ${headerBrand.color}`, null);
    }
  } else {
    addResult(viewportName, pageName, 'header_brand_missing', 'critical', 'Header brand element not found', initialScreenshot);
  }

  // 2. Check header background transparency (initial)
  const headerBg = await getComputedStyle(page, 'header');
  if (headerBg) {
    const isTransparent = headerBg.backgroundColor === 'rgba(0, 0, 0, 0)' || headerBg.backgroundColor === 'transparent';
    if (!isTransparent) {
      addResult(viewportName, pageName, 'header_background', 'critical',
        `Header background is not transparent initially: ${headerBg.backgroundColor}`, initialScreenshot);
    } else {
      addResult(viewportName, pageName, 'header_background', 'info', `Header correctly transparent initially`, null);
    }
  }

  // 3. Check contact page specific info readability
  if (pageName === 'contact') {
    const contactSelectors = [
      'address', '[class*="address"]', '[class*="phone"]', '[class*="email"]', '[class*="hours"]',
      'a[href^="tel:"]', 'a[href^="mailto:"]', '.surface-white, .surface-ivory, .bg-white, .bg-ivory'
    ];

    for (const selector of contactSelectors) {
      const elements = await page.$$(selector);
      for (const el of elements) {
        const style = await el.evaluate(e => window.getComputedStyle(e));
        const color = style.color;
        const bgColor = style.backgroundColor;

        // Check if text color is same as background (unreadable)
        if (color === bgColor && color !== 'rgba(0, 0, 0, 0)') {
          const ss = await takeScreenshot(page, `${viewportName}-${pageName}-contact-unreadable`);
          addResult(viewportName, pageName, 'contact_unreadable', 'critical',
            `Contact info unreadable (same color as bg): ${selector} - color: ${color}`, ss);
        }
      }
    }
  }

  // 4. Check contrast for all text elements
  const contrastIssues = await page.evaluate(() => {
    const issues = [];
    const elements = document.querySelectorAll('h1, h2, h3, h4, h5, h6, p, span, a, li, button, label, td, th, address');

    function getLuminance(rgb) {
      const match = rgb.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
      if (!match) return null;
      const [r, g, b] = match.slice(1).map(v => {
        const c = parseInt(v) / 255;
        return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    }

    elements.forEach(el => {
      const style = window.getComputedStyle(el);
      const color = style.color;
      const bgColor = style.backgroundColor;

      const l1 = getLuminance(color);
      const l2 = getLuminance(bgColor);

      if (l1 !== null && l2 !== null) {
        const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
        if (ratio < 4.5) {
          const rect = el.getBoundingClientRect();
          if (rect.width > 0 && rect.height > 0) {
            issues.push({
              tag: el.tagName,
              id: el.id,
              class: el.className,
              text: el.innerText.substring(0, 50),
              color,
              backgroundColor: bgColor,
              ratio: ratio.toFixed(2)
            });
          }
        }
      }
    });
    return issues;
  });

  for (const issue of contrastIssues) {
    if (issue.ratio < 4.5) {
      const ss = await takeScreenshot(page, `${viewportName}-${pageName}-contrast-${issue.tag}-${issue.id || 'no-id'}`);
      addResult(viewportName, pageName, 'contrast', 'high',
        `Contrast ratio ${issue.ratio}:1 for ${issue.tag}${issue.id ? '#'+issue.id : ''}${issue.class ? '.'+issue.class.split(' ')[0] : ''} - "${issue.text}"`, ss);
    }
  }

  // 5. Check spacing
  const gaps = await checkSpacing(page);
  for (const gap of gaps) {
    if (gap.gap > 80) {
      const ss = await takeScreenshot(page, `${viewportName}-${pageName}-spacing-gap-${gap.index}`);
      addResult(viewportName, pageName, 'spacing', 'medium',
        `Excessive gap of ${gap.gap.toFixed(0)}px between sections: ${gap.element}`, ss);
    }
  }

  // 6. Check text overlaps
  const overlaps = await checkTextOverlaps(page);
  for (const overlap of overlaps) {
    const ss = await takeScreenshot(page, `${viewportName}-${pageName}-overlap`);
    addResult(viewportName, pageName, 'text_overlap', 'high',
      `Text overlap: ${overlap.element1} overlaps ${overlap.element2} (${overlap.overlapX}x${overlap.overlapY}px)`, ss);
  }

  // 7. Check Turkish content
  const turkishCheck = await checkTurkishContent(page);
  for (const issue of turkishCheck.issues) {
    const ss = await takeScreenshot(page, `${viewportName}-${pageName}-turkish`);
    addResult(viewportName, pageName, 'turkish', 'medium', issue, ss);
  }

  // 8. Test animations
  const animResults = await testAnimations(page, viewport);
  if (!animResults.scrollAnimations && viewport.width >= 768) {
    addResult(viewportName, pageName, 'animations', 'medium', 'No V10 scroll animations detected on desktop', initialScreenshot);
  } else if (animResults.scrollAnimations) {
    addResult(viewportName, pageName, 'animations', 'info', `V10 scroll animations detected: ${animResults.details.join('; ')}`, null);
  }
  if (!animResults.framerMotion && viewport.width < 768) {
    addResult(viewportName, pageName, 'animations', 'medium', 'No Framer Motion animations detected on mobile', initialScreenshot);
  } else if (animResults.framerMotion) {
    addResult(viewportName, pageName, 'animations', 'info', `Framer Motion animations detected: ${animResults.details.join('; ')}`, null);
  }
  if (animResults.contentHidden) {
    const ss = await takeScreenshot(page, `${viewportName}-${pageName}-hidden-content`);
    addResult(viewportName, pageName, 'animations_hidden', 'high', animResults.details.join('; '), ss);
  }

  // Scroll to test scroll animations
  await page.evaluate(() => {
    window.scrollTo(0, document.body.scrollHeight / 2);
  });
  await page.waitForTimeout(1000);
  await page.evaluate(() => {
    window.scrollTo(0, document.body.scrollHeight);
  });
  await page.waitForTimeout(1000);

  // Take final screenshot after scroll
  const scrollScreenshot = await takeScreenshot(page, `${viewportName}-${pageName}-after-scroll`);

  // Check header background on scroll
  const headerBgScroll = await getComputedStyle(page, 'header');
  if (headerBgScroll) {
    const hasGreenTint = headerBgScroll.backgroundColor.includes('20, 46, 39') || headerBgScroll.backgroundColor.includes('14, 46, 39');
    const isWhiteish = headerBgScroll.backgroundColor.includes('255, 255, 255') || headerBgScroll.backgroundColor.includes('245, 245, 245');

    if (hasGreenTint) {
      addResult(viewportName, pageName, 'header_background_scroll', 'critical',
        `Header has green tint on scroll: ${headerBgScroll.backgroundColor}`, scrollScreenshot);
    } else if (isWhiteish && !headerBgScroll.backgroundColor.includes('0.05')) {
      addResult(viewportName, pageName, 'header_background_scroll', 'high',
        `Header became solid white on scroll: ${headerBgScroll.backgroundColor}`, scrollScreenshot);
    } else {
      addResult(viewportName, pageName, 'header_background_scroll', 'info', `Header on scroll: ${headerBgScroll.backgroundColor}`, null);
    }
  }

  // Check brand text still white after scroll
  const headerBrandScroll = await getComputedStyle(page, 'header a[href="/"] span, header a[href="/"] > span:first-child, header .font-display');
  if (headerBrandScroll) {
    const isWhite = headerBrandScroll.color === 'rgb(255, 255, 255)' || headerBrandScroll.color === '#ffffff';
    if (!isWhite) {
      addResult(viewportName, pageName, 'header_brand_scroll', 'critical',
        `Header brand not white after scroll: ${headerBrandScroll.color}`, scrollScreenshot);
    }
  }

  return { initialScreenshot, scrollScreenshot };
}

async function testAdminPanel(page) {
  const url = BASE_URL + '/panel/admin';
  await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(3000);

  const ss = await takeScreenshot(page, 'admin-panel-initial');

  // Check if redirected to login
  if (page.url().includes('/giris')) {
    // Fill login with correct credentials
    await page.fill('input[type="email"]', ADMIN_CREDENTIALS.email);
    await page.fill('input[type="password"]', ADMIN_CREDENTIALS.password);
    await page.click('button[type="submit"]');
    await page.waitForTimeout(5000);

    const loginSS = await takeScreenshot(page, 'admin-panel-after-login');

    if (page.url().includes('/panel/admin') && !page.url().includes('giris')) {
      addResult('desktop-1440', 'admin', 'admin_login', 'info', 'Admin login successful', loginSS);

      // Check navigation items
      const navItems = await page.$$eval('nav a, aside a', links => links.map(l => l.textContent?.trim()).filter(Boolean));
      addResult('desktop-1440', 'admin', 'admin_nav', 'info', `Nav items: ${navItems.join(', ')}`, loginSS);

      // Check for admin-only items
      const hasIntegrations = navItems.some(i => i.includes('İntegrasyonlar'));
      const hasUsers = navItems.some(i => i.includes('Kullanıcılar'));
      if (hasIntegrations && hasUsers) {
        addResult('desktop-1440', 'admin', 'admin_only_items', 'info', 'Admin-only items (İntegrasyonlar, Kullanıcılar) visible', loginSS);
      } else {
        addResult('desktop-1440', 'admin', 'admin_only_items_missing', 'warning', `Missing admin items - Integrations: ${hasIntegrations}, Users: ${hasUsers}`, loginSS);
      }

      // Test AI Asistan page
      await page.goto(`${BASE_URL}/panel/admin/ai-asistan`, { waitUntil: 'networkidle', timeout: 60000 });
      await page.waitForTimeout(3000);
      const aiSS = await takeScreenshot(page, 'admin-ai-asistan');
      const aiTitle = await page.textContent('h1');
      addResult('desktop-1440', 'admin', 'admin_ai_asistan', 'info', `AI Asistan page loaded: ${aiTitle}`, aiSS);

      // Check Kimi K3.1 Pro model
      const modelOptions = await page.$$eval('#model option, select[name="model"] option', opts => opts.map(o => o.textContent?.trim()));
      const hasKimi = modelOptions.some(m => m.includes('Kimi'));
      if (hasKimi) {
        addResult('desktop-1440', 'admin', 'admin_kimi_model', 'info', `Kimi K3.1 Pro model available: ${modelOptions.filter(m => m.includes('Kimi')).join(', ')}`, aiSS);
      } else {
        addResult('desktop-1440', 'admin', 'admin_kimi_missing', 'warning', `Kimi model not found. Options: ${modelOptions.join(', ')}`, aiSS);
      }
    } else {
      addResult('desktop-1440', 'admin', 'admin_login_failed', 'critical', `Admin login failed - URL: ${page.url()}`, loginSS);
    }
  } else {
    // Already on admin panel
    addResult('desktop-1440', 'admin', 'admin_already_logged_in', 'info', 'Already authenticated', ss);
  }
}

async function testSecretaryPanel(page) {
  const url = BASE_URL + '/panel';
  await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(3000);

  const ss = await takeScreenshot(page, 'secretary-panel-initial');

  if (page.url().includes('/giris')) {
    await page.fill('input[type="email"]', SECRETARY_CREDENTIALS.email);
    await page.fill('input[type="password"]', SECRETARY_CREDENTIALS.password);
    await page.click('button[type="submit"]');
    await page.waitForTimeout(5000);

    const loginSS = await takeScreenshot(page, 'secretary-panel-after-login');

    if (page.url().includes('/panel') && !page.url().includes('giris')) {
      addResult('desktop-1440', 'secretary', 'secretary_login', 'info', 'Secretary login successful', loginSS);

      // Check secretary dashboard content
      const content = await page.textContent('main');
      addResult('desktop-1440', 'secretary', 'secretary_dashboard', 'info', `Dashboard content: ${content?.substring(0, 200)}`, loginSS);
    } else {
      addResult('desktop-1440', 'secretary', 'secretary_login_failed', 'critical', `Secretary login failed - URL: ${page.url()}`, loginSS);
    }
  } else {
    addResult('desktop-1440', 'secretary', 'secretary_already_logged_in', 'info', 'Already authenticated', ss);
  }
}

async function testAIAssistant(page) {
  // Test on homepage where the bubble is
  await page.goto(BASE_URL, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(3000);

  const ss = await takeScreenshot(page, 'ai-bubble-homepage');

  // Check for AI bubble button
  const bubble = await page.$('button[aria-label*="Asistan" i], button[aria-label*="asistan" i], button[class*="chat"]');

  if (bubble) {
    addResult('desktop-1440', 'ai-assistant', 'ai_bubble_exists', 'info', 'AI Assistant bubble found on homepage', ss);

    // Click to open
    await bubble.click();
    await page.waitForTimeout(1000);

    const panel = await page.$('[role="dialog"][aria-label="Fizyoterapi Asistanı"], [role="dialog"]:has-text("Asistan")');
    if (panel) {
      const panelSS = await takeScreenshot(page, 'ai-panel-open');
      addResult('desktop-1440', 'ai-assistant', 'ai_panel_opens', 'info', 'AI panel opens correctly', panelSS);

      // Send Turkish message
      const input = await page.$('[role="dialog"] input[placeholder*="Mesaj" i], [role="dialog"] textarea, [role="dialog"] input[type="text"]');
      if (input) {
        await input.fill('Merhaba, randevu almak istiyorum. Müsait saatleriniz nelerdir?');
        await page.keyboard.press('Enter');
        await page.waitForTimeout(15000); // Wait for streaming response

        const responseSS = await takeScreenshot(page, 'ai-response');
        const responseText = await page.textContent('[role="dialog"]');

        const hasTurkish = responseText && (responseText.includes('merhaba') || responseText.includes('randevu') || responseText.includes('müsait') || /[ğüşıöçĞÜŞİÖÇ]/.test(responseText));
        if (hasTurkish) {
          addResult('desktop-1440', 'ai-assistant', 'ai_turkish_response', 'info', `AI responded in Turkish: ${responseText?.substring(0, 200)}`, responseSS);
        } else {
          addResult('desktop-1440', 'ai-assistant', 'ai_no_turkish', 'warning', `AI response may not be in Turkish: ${responseText?.substring(0, 200)}`, responseSS);
        }
      } else {
        addResult('desktop-1440', 'ai-assistant', 'ai_no_input', 'warning', 'No chat input found in panel', panelSS);
      }
    } else {
      addResult('desktop-1440', 'ai-assistant', 'ai_panel_not_open', 'warning', 'AI panel did not open after clicking bubble', ss);
    }
  } else {
    addResult('desktop-1440', 'ai-assistant', 'ai_bubble_missing', 'critical', 'AI Assistant bubble not found on homepage', ss);
  }
}

async function runAudit() {
  const browser = await chromium.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  // Test all pages on all viewports
  for (const viewport of VIEWPORTS) {
    const context = await browser.newContext({
      viewport: { width: viewport.width, height: viewport.height },
      recordVideo: { dir: videosDir, size: { width: viewport.width, height: viewport.height } }
    });

    const page = await context.newPage();

    for (const pageInfo of PAGES) {
      console.log(`Testing ${viewport.name} - ${pageInfo.name}...`);
      try {
        await testPage(page, viewport, pageInfo);
      } catch (e) {
        const ss = await takeScreenshot(page, `${viewport.name}-${pageInfo.name}-error`);
        addResult(viewport.name, pageInfo.name, 'page_error', 'critical', `Page test failed: ${e.message}`, ss);
      }
    }

    // Test admin panel (only on desktop)
    if (viewport.name === 'desktop-1440') {
      console.log('Testing admin panel...');
      try {
        await testAdminPanel(page);
      } catch (e) {
        const ss = await takeScreenshot(page, 'admin-panel-error');
        addResult('desktop-1440', 'admin', 'admin_error', 'critical', `Admin test failed: ${e.message}`, ss);
      }

      console.log('Testing secretary panel...');
      try {
        await testSecretaryPanel(page);
      } catch (e) {
        const ss = await takeScreenshot(page, 'secretary-panel-error');
        addResult('desktop-1440', 'secretary', 'secretary_error', 'critical', `Secretary test failed: ${e.message}`, ss);
      }

      console.log('Testing AI assistant...');
      try {
        await testAIAssistant(page);
      } catch (e) {
        const ss = await takeScreenshot(page, 'ai-assistant-error');
        addResult('desktop-1440', 'ai-assistant', 'ai_error', 'critical', `AI test failed: ${e.message}`, ss);
      }
    }

    await context.close();
  }

  await browser.close();

  // Generate report
  const report = {
    timestamp: new Date().toISOString(),
    baseUrl: BASE_URL,
    viewports: VIEWPORTS.map(v => v.name),
    pages: PAGES.map(p => p.name),
    totalIssues: results.length,
    criticalIssues: results.filter(r => r.severity === 'critical').length,
    highIssues: results.filter(r => r.severity === 'high').length,
    mediumIssues: results.filter(r => r.severity === 'medium').length,
    lowIssues: results.filter(r => r.severity === 'low').length,
    infoIssues: results.filter(r => r.severity === 'info').length,
    results: results
  };

  const reportPath = path.join(__dirname, 'audit-report-fixed.json');
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));

  console.log('\n=== AUDIT COMPLETE ===');
  console.log(`Total issues: ${report.totalIssues}`);
  console.log(`Critical: ${report.criticalIssues}`);
  console.log(`High: ${report.highIssues}`);
  console.log(`Medium: ${report.mediumIssues}`);
  console.log(`Low: ${report.lowIssues}`);
  console.log(`Info: ${report.infoIssues}`);
  console.log(`Report saved to: ${reportPath}`);
  console.log(`Screenshots in: ${screenshotsDir}`);
  console.log(`Videos in: ${videosDir}`);

  return report;
}

runAudit().catch(console.error);