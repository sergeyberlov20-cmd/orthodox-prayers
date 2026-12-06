const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const errs = [];
  page.on('pageerror', e => errs.push(e.message));
  await page.goto('http://127.0.0.1:8080/index.html#prayer=azb-molitva-pri-semejnyx-nesoglasiyax', { waitUntil: 'load' });
  await page.waitForTimeout(2500);
  const found = await page.locator('[data-id="azb-molitva-pri-semejnyx-nesoglasiyax"]').count();
  const visible = await page.locator('#reader').isVisible();
  const title = (await page.locator('#reader-title').textContent() || '').trim();
  const len = (await page.locator('#reader-text').textContent() || '').length;
  console.log('card found=' + found + ' readerVisible=' + visible + ' title="' + title + '" textLen=' + len);
  // поиск через интерфейс
  await page.locator('[data-action="close"]').click({ trial: true }).catch(() => {});
  await page.locator('#search').fill('акафист');
  await page.waitForTimeout(600);
  const cnt = await page.locator('#count').textContent();
  console.log('search "акафист" -> count=' + cnt);
  // время загрузки
  const t = await page.evaluate(() => performance.timing.loadEventEnd - performance.timing.navigationStart);
  console.log('load ms=' + t);
  console.log('errors: ' + (errs.length ? errs.join(' | ') : 'none'));
  await browser.close();
})();
