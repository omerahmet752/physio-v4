import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';

const BASE_URL = 'https://physio-v2-preview.vercel.app';
const OUTPUT_DIR = './screenshots-v5';

const viewports = [
  { name: 'desktop-1440', width: 1440, height: 900, deviceScaleFactor: 1 },
  { name: 'desktop-1920', width: 1920, height: 1080, deviceScaleFactor: 1 },
  { name: 'mobile-390', width: 390, height: 844, deviceScaleFactor: 3 },
  { name: 'mobile-412', width: 412, height: 915, deviceScaleFactor: 3 },
];

const pages = [
  { path: '/', name: 'home' },
  { path: '/hizmetler', name: 'hizmetler' },
  { path: '/hizmetler/ortopedik-rehabilitasyon', name: 'hizmet-detay' },
  { path: '/randevu', name: 'randevu' },
  { path: '/iletisim', name: 'iletisim' },
];

async function takeScreenshot(page, viewport, pageName, suffix = '') {
  await page.setViewportSize({ width: viewport.width, height: viewport.height });
  await page.goto(`${BASE_URL}${pageName.path}`, { waitUntil: 'networkidle', timeout: 60000 });
  
  // Wait for animations to complete
  await page.waitForTimeout(2000);
  
  const filename = `${viewport.name}-${pageName.name}${suffix}.png`;
  const filepath = path.join(OUTPUT_DIR, filename);
  
  await page.screenshot({ path: filepath, fullPage: true });
  console.log(`Saved: ${filepath}`);
}

async function takeMobileHero(page, viewport) {
  await page.setViewportSize({ width: viewport.width, height: viewport.height });
  await page.goto(BASE_URL, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(2000);
  
  const hero = page.locator('section').first();
  const filename = `${viewport.name}-mobile-hero.png`;
  const filepath = path.join(OUTPUT_DIR, filename);
  
  await hero.screenshot({ path: filepath });
  console.log(`Saved: ${filepath}`);
}

async function takeMobileMenu(page, viewport) {
  await page.setViewportSize({ width: viewport.width, height: viewport.height });
  await page.goto(BASE_URL, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(500);
  
  // Open mobile menu
  await page.getByRole('button', { name: /Menü/i }).click();
  await page.waitForTimeout(500);
  
  const filename = `${viewport.name}-mobile-menu.png`;
  const filepath = path.join(OUTPUT_DIR, filename);
  
  await page.screenshot({ path: filepath, fullPage: true });
  console.log(`Saved: ${filepath}`);
  
  // Close menu
  await page.getByRole('button', { name: /Menüyü kapat/i }).click();
}

async function main() {
  // Create output directory
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  console.log('Taking screenshots...\n');

  // Full page screenshots for each viewport and page
  for (const viewport of viewports) {
    for (const pageName of pages) {
      await takeScreenshot(page, viewport, pageName);
    }
  }

  // Mobile-specific screenshots
  for (const viewport of viewports.filter(v => v.name.startsWith('mobile'))) {
    await takeMobileHero(page, viewport);
    await takeMobileMenu(page, viewport);
  }

  await browser.close();
  console.log('\nAll screenshots saved to:', OUTPUT_DIR);
}

main().catch(console.error);
