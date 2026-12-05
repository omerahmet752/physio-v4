const { chromium } = require('playwright');

const URL = 'https://physio-v2.vercel.app';

async function run() {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: 'light' });
  const page = await ctx.newPage();
  
  await page.goto(URL, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(2000);
  
  // Check for GSAP ScrollTrigger and Framer Motion animations
  const animationData = await page.evaluate(() => {
    const results = {
      gsapLoaded: typeof window.gsap !== 'undefined',
      scrollTriggerLoaded: typeof window.ScrollTrigger !== 'undefined',
      framerMotionLoaded: typeof window.MotionConfig !== 'undefined' || document.querySelector('[data-framer-motion]') !== null,
      animatedElements: [],
      approachCards: [],
    };
    
    // Check for elements with animation classes
    const animated = document.querySelectorAll('[class*="animate"], [class*="fade"], [class*="slide"], [class*="reveal"], [class*="scroll-trigger"]');
    results.animatedElements = Array.from(animated).slice(0, 10).map(el => ({
      tag: el.tagName,
      class: el.className,
      style: window.getComputedStyle(el).animation || window.getComputedStyle(el).transform,
    }));
    
    // Check Approach section cards for scroll animations
    const approach = document.querySelector('#yaklasim');
    if (approach) {
      const cards = approach.querySelectorAll('[class*="rounded"], [class*="card"], article, div[class*="bg-"]');
      results.approachCards = Array.from(cards).slice(0, 5).map((card, i) => {
        const cs = window.getComputedStyle(card);
        return {
          index: i,
          class: card.className,
          opacity: cs.opacity,
          transform: cs.transform,
          transition: cs.transition,
          animation: cs.animation,
        };
      });
    }
    
    // Check header scroll behavior
    const header = document.querySelector('header');
    if (header) {
      const cs = window.getComputedStyle(header);
      results.headerInitial = { bg: cs.backgroundColor, backdrop: cs.backdropFilter };
    }
    
    return results;
  });
  
  console.log('INITIAL STATE:', JSON.stringify(animationData, null, 2));
  
  // Scroll down to trigger animations
  await page.evaluate(() => window.scrollTo(0, 1000));
  await page.waitForTimeout(1000);
  
  const afterScroll = await page.evaluate(() => {
    const header = document.querySelector('header');
    const cs = window.getComputedStyle(header);
    return { bg: cs.backgroundColor, backdrop: cs.backdropFilter };
  });
  console.log('AFTER SCROLL 1000px:', JSON.stringify(afterScroll, null, 2));
  
  // Check approach cards after scroll
  const approachAfter = await page.evaluate(() => {
    const approach = document.querySelector('#yaklasim');
    if (!approach) return null;
    const cards = approach.querySelectorAll('[class*="rounded"], [class*="card"], article, div[class*="bg-"]');
    return Array.from(cards).slice(0, 5).map((card, i) => {
      const cs = window.getComputedStyle(card);
      return {
        index: i,
        opacity: cs.opacity,
        transform: cs.transform,
        class: card.className,
      };
    });
  });
  console.log('APPROACH CARDS AFTER SCROLL:', JSON.stringify(approachAfter, null, 2));
  
  // Scroll more
  await page.evaluate(() => window.scrollTo(0, 2500));
  await page.waitForTimeout(1000);
  
  const approachMore = await page.evaluate(() => {
    const approach = document.querySelector('#yaklasim');
    if (!approach) return null;
    const cards = approach.querySelectorAll('[class*="rounded"], [class*="card"], article, div[class*="bg-"]');
    return Array.from(cards).slice(0, 5).map((card, i) => {
      const cs = window.getComputedStyle(card);
      return {
        index: i,
        opacity: cs.opacity,
        transform: cs.transform,
      };
    });
  });
  console.log('APPROACH CARDS AFTER SCROLL 2500px:', JSON.stringify(approachMore, null, 2));
  
  // Check for GSAP ScrollTrigger instances
  const gsapData = await page.evaluate(() => {
    if (window.gsap && window.ScrollTrigger) {
      return {
        triggers: window.ScrollTrigger.getAll().map(t => ({
          trigger: t.trigger?.id || t.trigger?.className,
          start: t.start,
          end: t.end,
          animation: t.animation?.vars,
        })),
      };
    }
    return { message: 'GSAP/ScrollTrigger not found' };
  });
  console.log('GSAP SCROLLTRIGGERS:', JSON.stringify(gsapData, null, 2));
  
  await browser.close();
}

run().catch(console.error);
