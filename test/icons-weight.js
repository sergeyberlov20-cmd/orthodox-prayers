/* Вес страницы икон и время до готовности */
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

  let bytes = 0, imgBytes = 0, count = 0;
  page.on('response', async r => {
    try {
      const len = Number(r.headers()['content-length'] || 0) || (await r.body()).length;
      bytes += len; count++;
      if (/\.(jpe?g|png|webp)$/i.test(r.url())) imgBytes += len;
    } catch (e) { /* ignore */ }
  });

  const t0 = Date.now();
  await page.goto('http://127.0.0.1:8080/icons.html', { waitUntil: 'load' });
  const loadMs = Date.now() - t0;
  await page.waitForTimeout(1500);

  const imgs = await page.evaluate(() => [...document.querySelectorAll('.icon-card img')].map(i => i.naturalWidth).filter(w => w > 0).length);

  console.log('загрузка: ' + loadMs + ' мс | запросов: ' + count +
    ' | всего КБ: ' + (bytes / 1024).toFixed(0) +
    ' | картинки КБ: ' + (imgBytes / 1024).toFixed(0) +
    ' | отрисовано картинок: ' + imgs);

  await browser.close();
})();
