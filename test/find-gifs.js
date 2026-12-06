const { chromium } = require('playwright');
const fs = require('fs');

const TARGETS = [
  'https://giphy.com/search/church-gif',
  'https://giphy.com/search/orthodox-church',
  'https://tenor.com/search/church-gifs',
  'https://tenor.com/search/orthodox-church-gifs'
];

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1400, height: 2000 } });
  const found = new Map();

  for (const url of TARGETS) {
    try {
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
      await page.waitForTimeout(4000);
      for (let i = 0; i < 3; i++) {
        await page.mouse.wheel(0, 1600);
        await page.waitForTimeout(1200);
      }
      const urls = await page.evaluate(() => {
        const out = [];
        document.querySelectorAll('img').forEach(img => {
          const s = img.currentSrc || img.src || '';
          if (/\.gif(\?|$)/i.test(s) || /media\.giphy\.com|media\.tenor\.com/i.test(s)) out.push(s);
        });
        document.querySelectorAll('[style*="background-image"]').forEach(el => {
          const m = /url\(["']?([^"')]+)["']?\)/.exec(el.getAttribute('style') || '');
          if (m && /\.gif(\?|$)|media\.giphy|media\.tenor/i.test(m[1])) out.push(m[1]);
        });
        return out;
      });
      urls.forEach(u => { if (u.startsWith('http')) found.set(u.split('?')[0], u); });
      console.log(url + ' -> total unique so far: ' + found.size);
    } catch (e) {
      console.log(url + ' -> ERROR ' + e.message.slice(0, 80));
    }
  }

  const list = Array.from(found.values());
  fs.writeFileSync('gifs-found.json', JSON.stringify(list, null, 2));
  console.log('found: ' + list.length);
  list.slice(0, 40).forEach((u, i) => console.log((i + 1) + '. ' + u));
  await browser.close();
})();
