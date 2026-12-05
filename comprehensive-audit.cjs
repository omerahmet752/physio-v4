const { chromium } = require('playwright');

const URL = 'https://physio-v2-r2xjwshb2-sanala.vercel.app';

async function run() {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: 'light' });
  const page = await ctx.newPage();

  const pages = [
    { path: '/', name: 'HOME' },
    { path: '/iletisim', name: 'ILETISIM' },
    { path: '/hizmetler', name: 'HIZMETLER' },
    { path: '/randevu', name: 'RANDEVU' },
    { path: '/#yaklasim', name: 'YAKLASIM' },
    { path: '/blog', name: 'BLOG' },
    { path: '/hastaliklar', name: 'HASTALIKLAR' },
  ];

  for (const p of pages) {
    console.log(`\n========== ${p.name} ==========`);
    await page.goto(URL + p.path, { waitUntil: 'load', timeout: 60000 });
    await page.waitForTimeout(1500);

    const header = await page.evaluate(() => {
      const header = document.querySelector('header');
      const brand = header?.querySelector('a[href="/"] span');
      const navLinks = header?.querySelectorAll('nav a');
      const cs = (el) => el ? getComputedStyle(el) : null;
      return {
        theme: document.documentElement.getAttribute('data-theme'),
        headerBg: cs(header)?.backgroundColor,
        brandColor: cs(brand)?.color,
        brandShadow: cs(brand)?.textShadow,
        navColors: Array.from(navLinks || []).map(a => ({ text: a.textContent?.trim(), color: cs(a)?.color, shadow: cs(a)?.textShadow })),
      };
    });
    console.log('HEADER:', JSON.stringify(header, null, 2));

    const footer = await page.evaluate(() => {
      const footer = document.querySelector('footer');
      const cs = (el) => el ? getComputedStyle(el) : null;
      const texts = footer?.querySelectorAll('p, a, span, li');
      return {
        footerBg: cs(footer)?.backgroundColor,
        texts: Array.from(texts || []).slice(0, 10).map(t => ({ text: t.textContent?.trim()?.slice(0, 50), color: cs(t)?.color, bg: cs(t)?.backgroundColor })),
      };
    });
    console.log('FOOTER:', JSON.stringify(footer, null, 2));

    const contrast = await page.evaluate(() => {
      const elements = document.querySelectorAll('main p, main h1, main h2, main h3, main h4, main h5, main h6, main span, main a, main button, main label, main li, main dt, main dd');
      const parseRGB = (s) => { const m = s?.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/); return m ? [parseInt(m[1]), parseInt(m[2]), parseInt(m[3])] : null; };
      const luminance = (r,g,b) => { const rsrgb=r/255, gsrgb=g/255, bsrgb=b/255; const rlin=rsrgb<=0.03928?rsrgb/12.92:Math.pow((rsrgb+0.055)/1.055,2.4); const glin=gsrgb<=0.03928?gsrgb/12.92:Math.pow((gsrgb+0.055)/1.055,2.4); const blin=bsrgb<=0.03928?bsrgb/12.92:Math.pow((bsrgb+0.055)/1.055,2.4); return 0.2126*rlin+0.7152*glin+0.0722*blin; };
      const issues = [];
      elements.forEach(el => {
        const cs = getComputedStyle(el);
        const fg = parseRGB(cs.color);
        const bg = parseRGB(cs.backgroundColor);
        if (fg && bg) {
          const L1 = luminance(fg[0],fg[1],fg[2]);
          const L2 = luminance(bg[0],bg[1],bg[2]);
          const contrast = (Math.max(L1,L2)+0.05)/(Math.min(L1,L2)+0.05);
          if (contrast < 4.5) {
            issues.push({ tag: el.tagName, class: el.className?.split(' ')[0], text: el.textContent?.trim()?.slice(0,60), fg: `rgb(${fg.join(',')})`, bg: `rgb(${bg.join(',')})`, contrast: Math.round(contrast*100)/100 });
          }
        }
      });
      return issues.slice(0, 10);
    });
    console.log('LOW CONTRAST (first 10):', JSON.stringify(contrast, null, 2));

    const spacing = await page.evaluate(() => {
      const sections = document.querySelectorAll('main section');
      return Array.from(sections).map((sec, i) => {
        const cs = getComputedStyle(sec);
        return { index: i, pt: cs.paddingTop, pb: cs.paddingBottom, mt: cs.marginTop, mb: cs.marginBottom, bg: cs.backgroundColor };
      });
    });
    console.log('SPACING:', JSON.stringify(spacing, null, 2));
  }

  await browser.close();
}

run().catch(console.error);
