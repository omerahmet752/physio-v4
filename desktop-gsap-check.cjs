const { chromium } = require('playwright');

const URL = 'https://physio-v2.vercel.app';

async function run() {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: 'light' });
  const page = await ctx.newPage();
  
  await page.goto(URL, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(2000);
  
  // Check desktop approach section - GSAP animations
  const desktopData = await page.evaluate(() => {
    const approach = document.querySelector('#yaklasim');
    if (!approach) return { error: 'No approach' };
    
    const steps = approach.querySelectorAll('[data-step-index]');
    const progress = approach.querySelector('[style*="scale-y-0"]');
    const stickyImage = approach.querySelector('[style*="aspect-[3/4]"]');
    
    return {
      steps: Array.from(steps).map((step, i) => {
        const cs = window.getComputedStyle(step);
        const title = step.querySelector('[data-step-title]');
        const number = step.querySelector('[data-step-number]');
        const content = step.querySelector('[data-step-content]');
        const titleCs = title ? window.getComputedStyle(title) : null;
        const numberCs = number ? window.getComputedStyle(number) : null;
        const rect = step.getBoundingClientRect();
        return {
          index: i,
          opacity: cs.opacity,
          transform: cs.transform,
          inViewport: rect.top < window.innerHeight && rect.bottom > 0,
          titleColor: titleCs?.color,
          numberColor: numberCs?.color,
          rect: { top: rect.top, height: rect.height },
        };
      }),
      progress: progress ? {
        transform: window.getComputedStyle(progress).transform,
        class: progress.className,
      } : null,
      stickyImage: stickyImage ? {
        class: stickyImage.className,
        rect: stickyImage.getBoundingClientRect(),
      } : null,
    };
  });
  console.log('DESKTOP INITIAL:', JSON.stringify(desktopData, null, 2));
  
  // Scroll to approach
  await page.evaluate(() => {
    const el = document.querySelector('#yaklasim');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  });
  await page.waitForTimeout(1500);
  
  const afterApproach = await page.evaluate(() => {
    const approach = document.querySelector('#yaklasim');
    if (!approach) return { error: 'No approach' };
    const steps = approach.querySelectorAll('[data-step-index]');
    return Array.from(steps).map((step, i) => {
      const title = step.querySelector('[data-step-title]');
      const number = step.querySelector('[data-step-number]');
      const titleCs = title ? window.getComputedStyle(title) : null;
      const numberCs = number ? window.getComputedStyle(number) : null;
      const rect = step.getBoundingClientRect();
      return {
        index: i,
        inViewport: rect.top < window.innerHeight && rect.bottom > 0,
        titleColor: titleCs?.color,
        numberColor: numberCs?.color,
        rectTop: rect.top,
      };
    });
  });
  console.log('DESKTOP AT APPROACH:', JSON.stringify(afterApproach, null, 2));
  
  // Scroll more
  await page.evaluate(() => window.scrollTo(0, 2500));
  await page.waitForTimeout(1500);
  
  const afterMore = await page.evaluate(() => {
    const approach = document.querySelector('#yaklasim');
    if (!approach) return { error: 'No approach' };
    const steps = approach.querySelectorAll('[data-step-index]');
    const progress = approach.querySelector('[style*="scale-y-0"]');
    return {
      steps: Array.from(steps).map((step, i) => {
        const title = step.querySelector('[data-step-title]');
        const number = step.querySelector('[data-step-number]');
        const titleCs = title ? window.getComputedStyle(title) : null;
        const numberCs = number ? window.getComputedStyle(number) : null;
        return {
          index: i,
          titleColor: titleCs?.color,
          numberColor: numberCs?.color,
        };
      }),
      progress: progress ? window.getComputedStyle(progress).transform : null,
    };
  });
  console.log('DESKTOP AFTER MORE SCROLL:', JSON.stringify(afterMore, null, 2));
  
  await browser.close();
}

run().catch(console.error);
