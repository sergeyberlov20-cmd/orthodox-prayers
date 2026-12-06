const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const url = 'file:///' + path.resolve(__dirname, '..', 'index.html').replace(/\\/g, '/');
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });

  await page.goto(url);
  await page.waitForTimeout(600);

  const total = await page.locator('#total').textContent();
  const cards = await page.locator('#list .card').count();
  const chips = await page.locator('.chip').count();
  console.log(`cards=${cards} chips=${chips} total=${total}`);

  // 1) читалка
  await page.locator('#list .card').first().click();
  await page.waitForTimeout(300);
  const readerVisible = await page.locator('#reader').isVisible();
  const readerTitle = (await page.locator('#reader-title').textContent()).trim();
  const readerLen = (await page.locator('#reader-text').textContent()).length;
  console.log(`reader visible=${readerVisible} title="${readerTitle}" textLen=${readerLen}`);
  await page.screenshot({ path: 'shot-reader.png' });

  // 2) избранное
  await page.locator('[data-action="fav"]').click();
  await page.waitForTimeout(200);
  const favs = await page.evaluate(() => localStorage.getItem('prayers.favs'));
  const favVisible = await page.locator('#favorites-section').isVisible();
  console.log(`favs=${favs} favSectionVisible=${favVisible}`);

  // 3) печать/закрытие
  await page.locator('[data-action="close"]').click();
  const readerHidden = await page.locator('#reader').isHidden();
  await page.keyboard.press('Escape');
  console.log(`reader closed=${readerHidden}`);

  // 4) поиск
  await page.locator('#search').fill('усопш');
  await page.waitForTimeout(500);
  const afterSearch = await page.locator('#list .card').count();
  const countText = await page.locator('#count').textContent();
  console.log(`search 'усопш' -> cards=${afterSearch} count=${countText}`);
  await page.locator('#search').fill('');
  await page.waitForTimeout(400);

  // 5) категория
  await page.locator('.chip', { hasText: 'Вечерние' }).first().click();
  await page.waitForTimeout(400);
  const evening = await page.locator('#list .card').count();
  console.log(`category 'Вечерние' -> cards=${evening}`);

  // 6) тема
  await page.locator('[data-action="theme"]').click();
  await page.waitForTimeout(300);
  const theme = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
  await page.screenshot({ path: 'shot-dark.png' });
  console.log(`theme=${theme}`);

  // 7) шрифт
  await page.locator('[data-action="font-inc"]').click();
  await page.locator('[data-action="font-inc"]').click();
  const fontPx = await page.evaluate(() => localStorage.getItem('prayers.fontSize'));
  console.log(`fontSize=${fontPx}`);

  console.log('JS errors: ' + (errors.length ? errors.join(' | ') : 'нет'));
  await browser.close();
})();
