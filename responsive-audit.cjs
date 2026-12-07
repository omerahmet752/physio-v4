const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BREAKPOINTS = [
  { name: '320px', width: 320, height: 667 },
  { name: '375px', width: 375, height: 667 },
  { name: '390px', width: 390, height: 844 },
  { name: '412px', width: 412, height: 915 },
  { name: '768px', width: 768, height: 1024 },
  { name: '1024px', width: 1024, height: 768 },
  { name: '1280px', width: 1280, height: 800 },
  { name: '1440px', width: 1440, height: 900 },
  { name: '1920px', width: 1920, height: 1080 },
];

const PAGES = [
  { path: '/', name: 'home' },
  { path: '/hizmetler', name: 'services' },
  { path: '/hastaliklar', name: 'conditions' },
  { path: '/blog', name: 'blog' },
  { path: '/fiyatlar', name: 'pricing' },
  { path: '/basari-hikayeleri', name: 'testimonials' },
  { path: '/iletisim', name: 'contact' },
  { path: '/randevu', name: 'booking' },
];

async function auditResponsive() {
  const browser = await chromium.launch({ headless: true });
  const results = [];

  for (const pageInfo of PAGES) {
    for (const bp of BREAKPOINTS) {
      const context = await browser.newContext({
        viewport: { width: bp.width, height: bp.height },
        deviceScaleFactor: 1,
      });
      const page = await context.newPage();

      try {
        await page.goto(`http://localhost:3000${pageInfo.path}`, {
          waitUntil: 'networkidle',
          timeout: 30000
        });
        await page.waitForTimeout(1000);

        // Check for horizontal overflow
        const hasHorizontalOverflow = await page.evaluate(() => {
          return document.documentElement.scrollWidth > document.documentElement.clientWidth;
        });

        // Check for text wrapping issues
        const textOverflow = await page.evaluate(() => {
          const elements = document.querySelectorAll('p, h1, h2, h3, h4, h5, h6, span, a, button, label');
          const issues = [];
          elements.forEach(el => {
            const style = window.getComputedStyle(el);
            if (el.scrollWidth > el.clientWidth && style.overflow !== 'hidden' && style.textOverflow !== 'ellipsis') {
              issues.push({
                tag: el.tagName,
                text: el.textContent?.substring(0, 50),
                width: el.clientWidth,
                scrollWidth: el.scrollWidth
              });
            }
          });
          return issues;
        });

        // Check buttons for overflow
        const buttonIssues = await page.evaluate(() => {
          const buttons = document.querySelectorAll('button, a[role="button"], .btn');
          const issues = [];
          buttons.forEach(btn => {
            const rect = btn.getBoundingClientRect();
            if (rect.width > window.innerWidth) {
              issues.push({
                text: btn.textContent?.substring(0, 50),
                width: rect.width,
                viewportWidth: window.innerWidth
              });
            }
          });
          return issues;
        });

        // Check images for scaling issues
        const imageIssues = await page.evaluate(() => {
          const images = document.querySelectorAll('img');
          const issues = [];
          images.forEach(img => {
            const rect = img.getBoundingClientRect();
            const naturalWidth = img.naturalWidth;
            const naturalHeight = img.naturalHeight;
            if (naturalWidth > 0 && naturalHeight > 0) {
              const aspectRatio = naturalWidth / naturalHeight;
              const displayRatio = rect.width / rect.height;
              if (Math.abs(aspectRatio - displayRatio) > 0.1) {
                issues.push({
                  src: img.src,
                  naturalWidth,
                  naturalHeight,
                  displayWidth: rect.width,
                  displayHeight: rect.height,
                  aspectRatio,
                  displayRatio
                });
              }
            }
            if (rect.width > window.innerWidth) {
              issues.push({
                src: img.src,
                issue: 'overflow',
                displayWidth: rect.width,
                viewportWidth: window.innerWidth
              });
            }
          });
          return issues;
        });

        // Check grid/flex layouts
        const layoutIssues = await page.evaluate(() => {
          const containers = document.querySelectorAll('[class*="grid"], [class*="flex"], [class*="Grid"], [class*="Flex"]');
          const issues = [];
          containers.forEach(container => {
            const style = window.getComputedStyle(container);
            if (style.display === 'grid' || style.display === 'flex' || style.display === 'inline-flex') {
              const rect = container.getBoundingClientRect();
              if (rect.width > window.innerWidth) {
                issues.push({
                  className: container.className,
                  width: rect.width,
                  viewportWidth: window.innerWidth,
                  display: style.display
                });
              }
            }
          });
          return issues;
        });

        // Check navigation
        const navIssues = await page.evaluate(() => {
          const nav = document.querySelector('nav, header, [role="navigation"]');
          if (!nav) return [];
          const rect = nav.getBoundingClientRect();
          const issues = [];
          if (rect.width > window.innerWidth) {
            issues.push({ issue: 'nav overflow', width: rect.width, viewportWidth: window.innerWidth });
          }
          // Check mobile menu button visibility
          const mobileMenuBtn = document.querySelector('[aria-label*="menu" i], [aria-label*="Menu" i], button[aria-expanded]');
          if (window.innerWidth < 768 && mobileMenuBtn) {
            const btnRect = mobileMenuBtn.getBoundingClientRect();
            if (btnRect.width === 0 || btnRect.height === 0) {
              issues.push({ issue: 'mobile menu button not visible' });
            }
          }
          return issues;
        });

        // Check forms
        const formIssues = await page.evaluate(() => {
          const forms = document.querySelectorAll('form');
          const issues = [];
          forms.forEach(form => {
            const inputs = form.querySelectorAll('input, textarea, select');
            inputs.forEach(input => {
              const rect = input.getBoundingClientRect();
              if (rect.width > window.innerWidth) {
                issues.push({
                  type: input.tagName,
                  name: input.name || input.id,
                  width: rect.width,
                  viewportWidth: window.innerWidth
                });
              }
              // Check if input is too small on mobile
              if (window.innerWidth < 768 && rect.height < 44) {
                issues.push({
                  type: input.tagName,
                  name: input.name || input.id,
                  issue: 'touch target too small',
                  height: rect.height
                });
              }
            });
          });
          return issues;
        });

        // Take screenshot
        const screenshotDir = path.join(__dirname, 'responsive-screenshots', pageInfo.name);
        fs.mkdirSync(screenshotDir, { recursive: true });
        await page.screenshot({
          path: path.join(screenshotDir, `${bp.name}.png`),
          fullPage: true
        });

        results.push({
          page: pageInfo.name,
          breakpoint: bp.name,
          viewport: { width: bp.width, height: bp.height },
          hasHorizontalOverflow,
          textOverflow: textOverflow.length > 0 ? textOverflow : null,
          buttonIssues: buttonIssues.length > 0 ? buttonIssues : null,
          imageIssues: imageIssues.length > 0 ? imageIssues : null,
          layoutIssues: layoutIssues.length > 0 ? layoutIssues : null,
          navIssues: navIssues.length > 0 ? navIssues : null,
          formIssues: formIssues.length > 0 ? formIssues : null,
        });

        console.log(`✓ ${pageInfo.name} @ ${bp.name}: ${hasHorizontalOverflow ? 'H-OVERFLOW' : 'OK'}`);
      } catch (error) {
        console.error(`✗ ${pageInfo.name} @ ${bp.name}: ${error.message}`);
        results.push({
          page: pageInfo.name,
          breakpoint: bp.name,
          error: error.message
        });
      } finally {
        await context.close();
      }
    }
  }

  await browser.close();

  // Write results
  fs.writeFileSync(
    path.join(__dirname, 'responsive-audit-results.json'),
    JSON.stringify(results, null, 2)
  );

  // Generate report
  generateReport(results);
}

function generateReport(results) {
  let report = '# Responsive Audit Report\n\n';
  report += `Generated: ${new Date().toISOString()}\n\n`;

  const byPage = {};
  results.forEach(r => {
    if (!byPage[r.page]) byPage[r.page] = [];
    byPage[r.page].push(r);
  });

  for (const [page, pageResults] of Object.entries(byPage)) {
    report += `## ${page}\n\n`;

    for (const r of pageResults) {
      if (r.error) {
        report += `### ${r.breakpoint} - ERROR: ${r.error}\n\n`;
        continue;
      }

      const issues = [];
      if (r.hasHorizontalOverflow) issues.push('❌ Horizontal overflow');
      if (r.textOverflow) issues.push(`❌ Text overflow (${r.textOverflow.length} elements)`);
      if (r.buttonIssues) issues.push(`❌ Button overflow (${r.buttonIssues.length} buttons)`);
      if (r.imageIssues) issues.push(`❌ Image scaling issues (${r.imageIssues.length} images)`);
      if (r.layoutIssues) issues.push(`❌ Layout overflow (${r.layoutIssues.length} containers)`);
      if (r.navIssues) issues.push(`❌ Navigation issues (${r.navIssues.length})`);
      if (r.formIssues) issues.push(`❌ Form issues (${r.formIssues.length})`);

      if (issues.length === 0) {
        report += `### ${r.breakpoint} - ✅ PASS\n\n`;
      } else {
        report += `### ${r.breakpoint} - ${issues.join(', ')}\n\n`;
        if (r.textOverflow) {
          report += `**Text overflow details:**\n`;
          r.textOverflow.forEach(t => {
            report += `- ${t.tag}: "${t.text}" (${t.width}px / ${t.scrollWidth}px)\n`;
          });
          report += '\n';
        }
        if (r.buttonIssues) {
          report += `**Button overflow details:**\n`;
          r.buttonIssues.forEach(b => {
            report += `- "${b.text}" (${b.width}px > ${b.viewportWidth}px)\n`;
          });
          report += '\n';
        }
        if (r.imageIssues) {
          report += `**Image issues:**\n`;
          r.imageIssues.forEach(i => {
            report += `- ${i.src}: ${i.issue || 'aspect ratio mismatch'} (${i.displayWidth}x${i.displayHeight})\n`;
          });
          report += '\n';
        }
        if (r.layoutIssues) {
          report += `**Layout issues:**\n`;
          r.layoutIssues.forEach(l => {
            report += `- ${l.className}: ${l.width}px > ${l.viewportWidth}px (${l.display})\n`;
          });
          report += '\n';
        }
        if (r.navIssues) {
          report += `**Navigation issues:**\n`;
          r.navIssues.forEach(n => {
            report += `- ${n.issue || JSON.stringify(n)}\n`;
          });
          report += '\n';
        }
        if (r.formIssues) {
          report += `**Form issues:**\n`;
          r.formIssues.forEach(f => {
            report += `- ${f.type} ${f.name}: ${f.issue || `width ${f.width}px > ${f.viewportWidth}px`}\n`;
          });
          report += '\n';
        }
      }
    }
  }

  fs.writeFileSync(
    path.join(__dirname, 'responsive-audit-report.md'),
    report
  );
  console.log('\nReport written to responsive-audit-report.md');
}

auditResponsive().catch(console.error);