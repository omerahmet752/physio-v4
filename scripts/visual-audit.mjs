/**
 * Görsel denetim scripti — V6 madde 6.
 * Belirtilen 5 genişlikte (390, 412, 768, 1440, 1920) tam sayfa ekran görüntüsü üretir.
 * Animasyonları: açılışta, kaydırma sırasında ve sonrasında kontrol eder.
 */
import { chromium } from '@playwright/test';
import { mkdir, rm } from 'node:fs/promises';
import path from 'node:path';

const BASE = process.env.BASE_URL ?? 'http://localhost:3004';
const OUT = path.resolve('screenshots/audit');

const VIEWPORTS = [
  { name: '360', width: 360, height: 800 },
  { name: '390', width: 390, height: 844 },
  { name: '412', width: 412, height: 915 },
  { name: '430', width: 430, height: 932 },
  { name: '768', width: 768, height: 1024 },
  { name: '1440', width: 1440, height: 900 },
  { name: '1920', width: 1920, height: 1080 },
];

const PAGES = [
  { slug: 'home', url: '/' },
  { slug: 'hizmetler', url: '/hizmetler' },
  { slug: 'hizmet-detay', url: '/hizmetler/ortopedik-rehabilitasyon' },
  { slug: 'randevu', url: '/randevu' },
  { slug: 'iletisim', url: '/iletisim' },
  { slug: 'blog', url: '/blog' },
  { slug: 'kvkk', url: '/kvkk' },
  { slug: 'hastaliklar', url: '/hastaliklar' },
  { slug: 'basari-hikayeleri', url: '/basari-hikayeleri' },
  { slug: 'fiyatlar', url: '/fiyatlar' },
];

const consoleErrors = [];

async function run() {
  await rm(OUT, { recursive: true, force: true });
  await mkdir(OUT, { recursive: true });

  const browser = await chromium.launch();

  for (const vp of VIEWPORTS) {
    const context = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      deviceScaleFactor: 1,
      reducedMotion: 'no-preference',
    });

    for (const p of PAGES) {
      const page = await context.newPage();
      page.on('console', (m) => {
        if (m.type() === 'error') {
          consoleErrors.push(`[${vp.name}] ${p.slug} :: ${m.text()}`);
        }
      });
      page.on('pageerror', (e) => {
        consoleErrors.push(`[${vp.name}] ${p.slug} :: PAGEERROR ${e.message}`);
      });

      try {
        await page.goto(BASE + p.url, { waitUntil: 'networkidle', timeout: 45000 });

        // Animasyon: açılış — biraz bekle ki whileInView animasyonları otursun
        await page.waitForTimeout(1200);

        // Yatay taşma kontrolü
        const overflow = await page.evaluate(() => {
          const de = document.documentElement;
          const offenders = [];
          if (de.scrollWidth > de.clientWidth + 1) {
            for (const el of document.querySelectorAll('body *')) {
              const r = el.getBoundingClientRect();
              if (r.width > 0 && (r.right > de.clientWidth + 1 || r.left < -1)) {
                const cs = getComputedStyle(el);
                if (cs.position === 'fixed' || cs.visibility === 'hidden' || cs.display === 'none') continue;
                offenders.push({
                  tag: el.tagName.toLowerCase(),
                  cls: (el.className?.toString?.() ?? '').slice(0, 90),
                  right: Math.round(r.right),
                  left: Math.round(r.left),
                });
              }
            }
          }
          return {
            scrollWidth: de.scrollWidth,
            clientWidth: de.clientWidth,
            hasOverflow: de.scrollWidth > de.clientWidth + 1,
            offenders: offenders.slice(0, 8),
          };
        });

        if (overflow.hasOverflow) {
          consoleErrors.push(
            `[OVERFLOW ${vp.name}] ${p.slug} scrollW=${overflow.scrollWidth} clientW=${overflow.clientWidth} :: ` +
              overflow.offenders.map((o) => `${o.tag}.${o.cls}[${o.left}..${o.right}]`).join(' | ')
          );
        }

        // Tam sayfa ekran görüntüsü
        await page.screenshot({
          path: path.join(OUT, `${p.slug}-${vp.name}.png`),
          fullPage: true,
          animations: 'disabled',
        });

        // Kaydırma sırasında: aşağı in
        await page.evaluate(async () => {
          const step = window.innerHeight * 0.8;
          for (let y = 0; y < document.body.scrollHeight; y += step) {
            window.scrollTo(0, y);
            await new Promise((r) => setTimeout(r, 120));
          }
          window.scrollTo(0, document.body.scrollHeight);
          await new Promise((r) => setTimeout(r, 400));
        });

        // Kaydırma sonrası: alta doğru (footer) görüntüsü
        await page.screenshot({
          path: path.join(OUT, `${p.slug}-${vp.name}-bottom.png`),
          fullPage: false,
          animations: 'disabled',
        });

        await page.close();
      } catch (err) {
        consoleErrors.push(`[FAIL ${vp.name}] ${p.slug} :: ${err.message}`);
        await page.close().catch(() => {});
      }
    }

    await context.close();
  }

  await browser.close();

  console.log('\n===== GÖRSEL DENETİM RAPORU =====');
  console.log(`Ekran görüntüleri: ${OUT}`);
  if (consoleErrors.length === 0) {
    console.log('Sorun bulunamadı: yatay taşma yok, konsol hatası yok.');
  } else {
    console.log(`\n${consoleErrors.length} sorun bulundu:`);
    for (const e of consoleErrors) console.log(' - ' + e);
  }
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
