const { chromium } = require('playwright');
const fs = require('fs');

const PREVIEW_URL = 'https://physio-v2-preview.vercel.app';

async function recordAnimations() {
  const browser = await chromium.launch({ headless: true });
  
  // Desktop recording - scroll animations
  console.log('Recording desktop scroll animations...');
  const desktopCtx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    recordVideo: { dir: '/tmp/videos/desktop', size: { width: 1440, height: 900 } }
  });
  const desktopPage = await desktopCtx.newPage();
  
  await desktopPage.goto(PREVIEW_URL, { waitUntil: 'networkidle', timeout: 60000 });
  await desktopPage.waitForTimeout(2000);
  
  // Scroll down slowly to trigger GSAP animations
  for (let i = 0; i < 10; i++) {
    await desktopPage.evaluate((y) => window.scrollTo({ top: y, behavior: 'smooth' }), i * 1000);
    await desktopPage.waitForTimeout(1000);
  }
  
  // Scroll back up
  await desktopPage.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
  await desktopPage.waitForTimeout(2000);
  
  await desktopCtx.close();
  console.log('Desktop recording complete');
  
  // Mobile recording - Framer Motion animations
  console.log('Recording mobile animations...');
  const mobileCtx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    recordVideo: { dir: '/tmp/videos/mobile', size: { width: 390, height: 844 } }
  });
  const mobilePage = await mobileCtx.newPage();
  
  await mobilePage.goto(PREVIEW_URL, { waitUntil: 'networkidle', timeout: 60000 });
  await mobilePage.waitForTimeout(2000);
  
  // Scroll down on mobile
  for (let i = 0; i < 8; i++) {
    await mobilePage.evaluate((y) => window.scrollTo({ top: y, behavior: 'smooth' }), i * 800);
    await mobilePage.waitForTimeout(800);
  }
  
  await mobilePage.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
  await mobilePage.waitForTimeout(1500);
  
  await mobileCtx.close();
  console.log('Mobile recording complete');
  
  // Header scroll test
  console.log('Recording header scroll behavior...');
  const headerCtx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    recordVideo: { dir: '/tmp/videos/header', size: { width: 1440, height: 900 } }
  });
  const headerPage = await headerCtx.newPage();
  
  await headerPage.goto(PREVIEW_URL, { waitUntil: 'networkidle', timeout: 60000 });
  await headerPage.waitForTimeout(1000);
  
  // Check header background at top
  const headerAtTop = await headerPage.evaluate(() => {
    const h = document.querySelector('header');
    return h ? window.getComputedStyle(h).backgroundColor : 'none';
  });
  console.log('Header bg at top:', headerAtTop);
  
  // Scroll down
  await headerPage.evaluate(() => window.scrollTo({ top: 500, behavior: 'smooth' }));
  await headerPage.waitForTimeout(1000);
  
  const headerScrolled = await headerPage.evaluate(() => {
    const h = document.querySelector('header');
    return h ? window.getComputedStyle(h).backgroundColor : 'none';
  });
  console.log('Header bg scrolled:', headerScrolled);
  
  // Check brand color
  const brandColor = await headerPage.evaluate(() => {
    const brand = document.querySelector('header a[href="/"] span');
    return brand ? window.getComputedStyle(brand).color : 'none';
  });
  console.log('Brand color:', brandColor);
  
  await headerCtx.close();
  console.log('Header recording complete');
  
  await browser.close();
  
  // List video files
  console.log('\nVideo files:');
  ['desktop', 'mobile', 'header'].forEach(dir => {
    const files = fs.readdirSync(`/tmp/videos/${dir}`);
    files.forEach(f => console.log(`  /tmp/videos/${dir}/${f}`));
  });
}

recordAnimations().catch(console.error);
