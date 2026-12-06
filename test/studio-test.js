/* Проверка Промпт-студии: открыть страницу, сгенерировать картинку через UI */
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1400, height: 950 } });
  const errors = [];
  page.on('pageerror', e => errors.push(String(e.message).slice(0, 120)));

  const res = await page.goto('http://127.0.0.1:8188/prompt.html', { waitUntil: 'networkidle' });
  console.log('status=' + res.status() + ' title=' + await page.title());

  await page.fill('#prompt', 'close-up photo of a snow-covered orthodox church at dawn, falling snow, 35mm, cinematic');
  await page.fill('#width', '768');
  await page.fill('#height', '768');
  await page.fill('#steps', '6');
  await page.fill('#seed', '777001');

  await page.click('#run');
  await page.waitForSelector('#out img', { timeout: 240000 });
  const info = await page.evaluate(() => ({
    status: document.getElementById('status').textContent,
    meta: document.getElementById('meta').textContent,
    src: document.querySelector('#out img').getAttribute('src'),
    hist: document.querySelectorAll('.hist').length,
    natural: document.querySelector('#out img').naturalWidth
  }));
  console.log(JSON.stringify(info));

  await page.screenshot({ path: 'E:\\AI\\logs\\studio.png' });
  console.log('JS errors: ' + (errors.length ? errors.join(' | ') : 'none'));
  await browser.close();
})();
