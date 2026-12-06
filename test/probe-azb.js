const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36' });
  const url = process.argv[2] || 'https://azbyka.ru/molitvoslov/molitva-gospodnya-otche-nash.html';
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(2500);
  console.log('final url: ' + page.url());
  const h1 = await page.locator('h1').first().textContent().catch(() => '');
  console.log('h1: ' + (h1 || '').trim());
  const info = await page.evaluate(() => {
    const sels = ['article', '[itemprop="articleBody"]', '.entry-content', '.article', '.content', '.b-text', 'main', '#content'];
    const out = [];
    sels.forEach(s => {
      const el = document.querySelector(s);
      if (el) out.push(s + ' | len=' + (el.innerText || '').trim().length);
    });
    return { out, bodyLen: document.body.innerText.trim().length };
  });
  info.out.forEach(l => console.log('  ' + l));
  console.log('body text len: ' + info.bodyLen);
  const body = await page.evaluate(() => document.body.innerText.slice(0, 1500));
  console.log('---- sample ----');
  console.log(body);
  await browser.close();
})();
