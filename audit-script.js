const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE_URL = 'https://physio-v2.vercel.app';
const VIEWPORTS = [
  { name: 'mobile-320', width: 320, height: 600 },
  { name: 'mobile-390', width: 390, height: 844 },
  { name: 'mobile-412', width: 412, height: 915 },
  { name: 'desktop-1440', width: 1440, height: 900 }
];

const PAGES = [
  { name: 'home', path: '/' },
  { name: 'services', path: '/services' },
  { name: 'conditions', path: '/conditions' },
  { name: 'approach', path: '/approach' },
  { name: 'blog', path: '/blog' },
  { name: 'contact', path: '/contact' },
  { name: 'booking', path: '/booking' }
];

const ADMIN_CREDENTIALS = {
  email: 'omerokcu2019@gmail.com',
  password: 'TempPass123!'
};

const SECRETARY_CREDENTIALS = {
  email: 'sekreter@eminesevdecelenk.com',
  password: 'TempPass123!'
};

const TURKISH_CHARS = /[ğüşıöçĞÜŞİÖÇ]/;
const TURKISH_LOWERCASE_ISSUE = /[a-z][ğüşıöç]/;

const results = [];
const screenshotsDir = path.join(__dirname, 'audit-screenshots');
const videosDir = path.join(__dirname, 'audit-videos');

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

async function recordVideo(page, name, duration = 3000) {
  const filepath = path.join(videosDir, `${name}.webm`);
  await page.video.saveAs(filepath);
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

async function checkContrast(page, selector) {
  return await page.evaluate((sel) => {
    const el = document.querySelector(sel);
    if (!el) return null;
    const style = window.getComputedStyle(el);
    const color = style.color;
    const bgColor = style.backgroundColor;

    // Simple contrast check - returns ratio
    function getLuminance(rgb) {
      const match = rgb.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
      if (!match) return 1;
      const [r, g, b] = match.slice(1).map(v => {
        const c = parseInt(v) / 255;
        return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    }

    const l1 = getLuminance(color);
    const l2 = getLuminance(bgColor);
    const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    return ratio;
  }, selector);
}

async function checkSpacing(page) {
  return await page.evaluate(() => {
    const sections = document.querySelectorAll('section, main > div[class*="section"], main > div[id]');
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
    const textElements = document.querySelectorAll('h1, h2, h3, h4, h5, h6, p, span, a, li, td, th');
    const overlaps = [];

    for (let i = 0; i < textElements.length; i++) {
      const el1 = textElements[i];
      const rect1 = el1.getBoundingClientRect();
      if (rect1.width === 0 || rect1.height === 0) continue;

      for (let j = i + 1; j < textElements.length; j++) {
        const el2 = textElements[j];
        const rect2 = el2.getBoundingClientRect();
        if (rect2.width === 0 || rect2.height === 0) continue;

        // Check if they overlap significantly
        const overlapX = Math.max(0, Math.min(rect1.right, rect2.right) - Math.max(rect1.left, rect2.left));
        const overlapY = Math.max(0, Math.min(rect1.bottom, rect2.bottom) - Math.max(rect1.top, rect2.top));

        if (overlapX > 10 && overlapY > 10) {
          // Check if one is not contained in the other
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

async function checkTurkishCharacters(page) {
  return await page.evaluate(() => {
    const text = document.body.innerText;
    const issues = [];

    // Check for proper Turkish characters
    const turkishWords = text.match(/[a-zA-ZğüşıöçĞÜŞİÖÇ]+/g) || [];
    turkishWords.forEach(word => {
      // Check for lowercase i without dot (Turkish ı) where it should be dotted i
      if (/[ğüşöç][a-z]*i[a-z]*/i.test(word) && !/i̇/.test(word)) {
        // This is a rough check - in Turkish, dotted i should be used
      }
    });

    // Check for common Turkish character issues
    const lines = text.split('\n');
    lines.forEach((line, idx) => {
      // Check for title case issues in Turkish
      if (line.match(/^[A-ZĞÜŞİÖÇ][a-zğüşıöç]*\s+[a-zğüşıöç]/)) {
        // First word capitalized, second word lowercase - might be correct
      }
    });

    return { text: text.substring(0, 5000) };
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

    // Check for scroll animation classes (V10)
    const scrollAnimated = document.querySelectorAll('[class*="animate"], [class*="scroll"], [data-aos], [class*="reveal"]');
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
  const headerBrand = await getComputedStyle(page, 'header a, header .logo, header [class*="brand"], nav a:first-child');
  if (headerBrand) {
    const isWhite = headerBrand.color === 'rgb(255, 255, 255)' || headerBrand.color === '#ffffff';
    if (!isWhite) {
      addResult(viewportName, pageName, 'header_brand_color', 'critical',
        `Header brand text is not pure white: ${headerBrand.color}`, initialScreenshot);
    }
  } else {
    addResult(viewportName, pageName, 'header_brand_missing', 'critical', 'Header brand element not found', initialScreenshot);
  }

  // 2. Check header background transparency
  const headerBg = await getComputedStyle(page, 'header, nav[class*="header"], header > div:first-child');
  if (headerBg) {
    const isTransparent = headerBg.backgroundColor === 'rgba(0, 0, 0, 0)' || headerBg.backgroundColor === 'transparent';
    if (!isTransparent) {
      addResult(viewportName, pageName, 'header_background', 'critical',
        `Header background is not transparent: ${headerBg.backgroundColor}`, initialScreenshot);
    }
  }

  // 3. Check contact page specific info readability
  if (pageName === 'contact') {
    const contactSelectors = [
      'address', '[class*="address"]', '[class*="phone"]', '[class*="email"]', '[class*="hours"]',
      'a[href^="tel:"]', 'a[href^="mailto:"]'
    ];

    for (const selector of contactSelectors) {
      const elements = await page.$$(selector);
      for (const el of elements) {
        const style = await el.evaluate(e => window.getComputedStyle(e));
        const color = style.color;
        const bgColor = style.backgroundColor;

        // Check if text color is same as background (unreadable)
        if (color === bgColor) {
          const ss = await takeScreenshot(page, `${viewportName}-${pageName}-contact-unreadable`);
          addResult(viewportName, pageName, 'contact_unreadable', 'critical',
            `Contact info unreadable (same color as bg): ${selector} - color: ${color}`, ss);
        }
      }
    }
  }

  // 4. Check contrast for all text on dark backgrounds
  const textElements = await page.$$('h1, h2, h3, h4, h5, h6, p, span, a, li, button, label');
  for (const el of textElements) {
    try {
      const ratio = await checkContrast(page, await el.getAttribute('tagName') || '*');
      // We can't easily check individual elements via the function, so let's do a page-wide check
    } catch (e) {}
  }

  // Better contrast check
  const contrastIssues = await page.evaluate(() => {
    const issues = [];
    const elements = document.querySelectorAll('h1, h2, h3, h4, h5, h6, p, span, a, li, button, label, td, th');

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
    const ss = await takeScreenshot(page, `${viewportName}-${pageName}-overlap-${overlap.element1}-${overlap.element2}`);
    addResult(viewportName, pageName, 'text_overlap', 'high',
      `Text overlap: ${overlap.element1} overlaps ${overlap.element2} (${overlap.overlapX}x${overlap.overlapY}px)`, ss);
  }

  // 7. Check Turkish characters
  const turkishCheck = await checkTurkishCharacters(page);
  const text = turkishCheck.text;

  // Check for missing Turkish characters (e.g., "i" instead of "ı" or "İ")
  const turkishIssues = [];
  // Common Turkish words that should have special chars
  const turkishPatterns = [
    { wrong: 'hizmet', correct: 'hizmet' }, // This is correct
    { wrong: 'ozel', correct: 'özel' },
    { wrong: 'guncel', correct: 'güncel' },
    { wrong: 'tibbi', correct: 'tıbbi' },
    { wrong: 'fizik', correct: 'fizik' }, // correct
    { wrong: 'tedavi', correct: 'tedavi' }, // correct
    { wrong: 'randevu', correct: 'randevu' }, // correct
    { wrong: 'hakkimizda', correct: 'hakkımızda' },
    { wrong: 'iletisim', correct: 'iletişim' },
    { wrong: 'blog', correct: 'blog' }, // loan word
  ];

  turkishPatterns.forEach(p => {
    const regex = new RegExp(`\\b${p.wrong}\\b`, 'gi');
    if (regex.test(text) && !new RegExp(`\\b${p.correct}\\b`, 'i').test(text)) {
      turkishIssues.push(`Missing Turkish char: "${p.wrong}" should be "${p.correct}"`);
    }
  });

  // Check for all lowercase where Turkish title case needed
  const sentences = text.split(/[.!?]\s+/);
  sentences.forEach(s => {
    const words = s.trim().split(/\s+/);
    if (words.length > 1) {
      // Check if sentence starts with lowercase (should be capitalized in Turkish)
      if (words[0] && /^[a-zğüşıöç]/.test(words[0])) {
        turkishIssues.push(`Sentence starts with lowercase: "${words[0]}"`);
      }
    }
  });

  for (const issue of turkishIssues) {
    const ss = await takeScreenshot(page, `${viewportName}-${pageName}-turkish`);
    addResult(viewportName, pageName, 'turkish', 'medium', issue, ss);
  }

  // 8. Test animations
  const animResults = await testAnimations(page, viewport);
  if (!animResults.scrollAnimations && viewport.width >= 768) {
    addResult(viewportName, pageName, 'animations', 'medium', 'No V10 scroll animations detected on desktop', initialScreenshot);
  }
  if (!animResults.framerMotion && viewport.width < 768) {
    addResult(viewportName, pageName, 'animations', 'medium', 'No Framer Motion animations detected on mobile', initialScreenshot);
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
  const headerBgScroll = await getComputedStyle(page, 'header, nav[class*="header"]');
  if (headerBgScroll && headerBgScroll.backgroundColor !== 'rgba(0, 0, 0, 0)' && headerBgScroll.backgroundColor !== 'transparent') {
    addResult(viewportName, pageName, 'header_background_scroll', 'critical',
      `Header background not transparent on scroll: ${headerBgScroll.backgroundColor}`, scrollScreenshot);
  }

  return { initialScreenshot, scrollScreenshot };
}

async function testAdminPanel(page) {
  const url = BASE_URL + '/admin';
  await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(2000);

  // Check if login page
  const loginForm = await page.$('form, [class*="login"], input[type="email"], input[type="password"]');
  if (loginForm) {
    // Fill login
    await page.fill('input[type="email"], input[name="email"]', ADMIN_CREDENTIALS.email);
    await page.fill('input[type="password"], input[name="password"]', ADMIN_CREDENTIALS.password);
    await page.click('button[type="submit"], button:has-text("Login"), button:has-text("Giriş")');
    await page.waitForTimeout(3000);

    const ss = await takeScreenshot(page, 'admin-panel-after-login');

    // Check if logged in successfully
    const urlAfter = page.url();
    if (urlAfter.includes('/admin') && !urlAfter.includes('login')) {
      addResult('desktop-1440', 'admin', 'admin_login', 'info', 'Admin login successful', ss);

      // Check for modules
      const modules = await page.$$('[class*="module"], [class*="panel"], [class*="dashboard"], nav a, [role="navigation"] a');
      addResult('desktop-1440', 'admin', 'admin_modules', 'info', `Found ${modules.length} potential module elements`, ss);

      // Try to navigate to different admin sections
      const adminSections = ['patients', 'appointments', 'doctors', 'settings', 'reports'];
      for (const section of adminSections) {
        try {
          await page.goto(`${BASE_URL}/admin/${section}`, { waitUntil: 'networkidle', timeout: 15000 });
          await page.waitForTimeout(1000);
          const sectionSS = await takeScreenshot(page, `admin-${section}`);
          addResult('desktop-1440', 'admin', `admin_${section}`, 'info', `Admin ${section} page loaded`, sectionSS);
        } catch (e) {
          addResult('desktop-1440', 'admin', `admin_${section}`, 'warning', `Admin ${section} page failed: ${e.message}`, null);
        }
      }
    } else {
      addResult('desktop-1440', 'admin', 'admin_login_failed', 'critical', 'Admin login failed - still on login page', ss);
    }
  } else {
    // Already logged in or no login form
    const ss = await takeScreenshot(page, 'admin-panel-no-login');
    addResult('desktop-1440', 'admin', 'admin_no_login_form', 'info', 'No login form found - possibly already authenticated', ss);
  }
}

async function testSecretaryPanel(page) {
  const url = BASE_URL + '/secretary';
  await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(2000);

  const loginForm = await page.$('form, [class*="login"], input[type="email"], input[type="password"]');
  if (loginForm) {
    await page.fill('input[type="email"], input[name="email"]', SECRETARY_CREDENTIALS.email);
    await page.fill('input[type="password"], input[name="password"]', SECRETARY_CREDENTIALS.password);
    await page.click('button[type="submit"], button:has-text("Login"), button:has-text("Giriş")');
    await page.waitForTimeout(3000);

    const ss = await takeScreenshot(page, 'secretary-panel-after-login');
    const urlAfter = page.url();

    if (urlAfter.includes('/secretary') && !urlAfter.includes('login')) {
      addResult('desktop-1440', 'secretary', 'secretary_login', 'info', 'Secretary login successful', ss);
    } else {
      addResult('desktop-1440', 'secretary', 'secretary_login_failed', 'critical', 'Secretary login failed', ss);
    }
  } else {
    const ss = await takeScreenshot(page, 'secretary-panel-no-login');
    addResult('desktop-1440', 'secretary', 'secretary_no_login_form', 'info', 'No login form found', ss);
  }
}

async function testAIAssistant(page) {
  const url = BASE_URL + '/assistant';
  await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(3000);

  const ss = await takeScreenshot(page, 'ai-assistant-initial');

  // Check for chat interface
  const chatInput = await page.$('textarea, input[placeholder*="chat" i], input[placeholder*="mesaj" i], input[placeholder*="soru" i], [class*="chat"] input, [class*="chat"] textarea');

  if (chatInput) {
    // Send a Turkish message
    await chatInput.fill('Merhaba, randevu almak istiyorum. Musait saatleriniz nelerdir?');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(5000);

    const responseSS = await takeScreenshot(page, 'ai-assistant-response');

    // Check for response
    const messages = await page.$$('[class*="message"], [class*="chat"] [class*="bubble"], [role="log"] > *');
    let hasTurkishResponse = false;
    let responseText = '';

    for (const msg of messages) {
      const text = await msg.innerText();
      if (text.includes('merhaba') || text.includes('randevu') || text.includes('müsait') || text.includes('saat') || TURKISH_CHARS.test(text)) {
        hasTurkishResponse = true;
        responseText = text.substring(0, 200);
        break;
      }
    }

    if (hasTurkishResponse) {
      addResult('desktop-1440', 'ai-assistant', 'ai_response', 'info', `AI responded in Turkish: "${responseText}"`, responseSS);
    } else {
      addResult('desktop-1440', 'ai-assistant', 'ai_no_turkish', 'warning', 'AI did not respond in Turkish or no response detected', responseSS);
    }

    // Test appointment creation with synthetic data
    await chatInput.fill('İsim: Test Hasta, Telefon: 555-123-4567, Tarih: 2026-12-10, Saat: 14:00 için randevu oluşturun');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(5000);

    const appointmentSS = await takeScreenshot(page, 'ai-assistant-appointment');
    const apptMessages = await page.$$('[class*="message"], [class*="chat"] [class*="bubble"]');
    let appointmentCreated = false;

    for (const msg of apptMessages) {
      const text = await msg.innerText();
      if (text.includes('oluşturuldu') || text.includes('kaydedildi') || text.includes('onaylandı') || text.includes('randevunuz')) {
        appointmentCreated = true;
        break;
      }
    }

    if (appointmentCreated) {
      addResult('desktop-1440', 'ai-assistant', 'ai_appointment', 'info', 'Appointment creation appears to work', appointmentSS);
    } else {
      addResult('desktop-1440', 'ai-assistant', 'ai_appointment_failed', 'warning', 'Appointment creation not confirmed', appointmentSS);
    }
  } else {
    addResult('desktop-1440', 'ai-assistant', 'ai_no_chat', 'critical', 'No chat input found on assistant page', ss);
  }

  // Check for model info (Kimi K3.1 Pro)
  const modelInfo = await page.evaluate(() => document.body.innerText);
  if (modelInfo.includes('Kimi') || modelInfo.includes('K3') || modelInfo.includes('Moonshot')) {
    addResult('desktop-1440', 'ai-assistant', 'ai_model', 'info', 'Kimi model referenced in UI', ss);
  } else {
    addResult('desktop-1440', 'ai-assistant', 'ai_model_missing', 'warning', 'Kimi K3.1 Pro model not visibly referenced', ss);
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

  const reportPath = path.join(__dirname, 'audit-report.json');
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