const { chromium } = require('playwright');

const URL = process.argv[2] || 'https://physio-v2-h5ietgx6c-sanala.vercel.app';

async function run() {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: 'light' });
  const page = await ctx.newPage();

  async function check(path, label) {
    await page.goto(URL + path, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1200);
    const res = await page.evaluate(() => {
      const header = document.querySelector('header');
      const brand = document.querySelector('header a[href="/"] span');
      const sub = header?.querySelector('a[href="/"] span:nth-of-type(2)');
      const nav = header?.querySelector('nav div.hidden.lg\\:flex a');
      const cs = (el) => el ? getComputedStyle(el) : null;
      return {
        brand: cs(brand)?.color,
        sub: cs(sub)?.color,
        nav: cs(nav)?.color,
        theme: document.documentElement.getAttribute('data-theme'),
        headerBg: cs(header)?.backgroundColor,
      };
    });
    console.log(label, JSON.stringify(res, null, 0));
  }

  await check('/', 'HOME       ');
  await check('/iletisim', 'ILETISIM   ');
  await check('/hizmetler', 'HIZMETLER  ');
  await check('/randevu', 'RANDEVU    ');

  await browser.close();
}

run().catch(console.error);
