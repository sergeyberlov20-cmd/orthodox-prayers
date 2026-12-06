const { chromium } = require('playwright');

const BASE = process.argv[2] || 'http://127.0.0.1:8080/index.html';

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });

  await page.goto(BASE);
  await page.waitForTimeout(800);

  const prayers = await page.locator('#list .card').count();
  const chips = await page.locator('.chip').count();
  const places = await page.locator('.place').count();
  const pt = await page.locator('#places-total').textContent();
  const fp = await page.locator('#footer-places').textContent();
  console.log(`prayers=${prayers} chips=${chips} places=${places} places-total=${pt} footer-places=${fp}`);

  await page.screenshot({ path: 'shot-hero.png' });
  await page.locator('#places').scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'shot-places.png' });

  // клик по месту -> карта + подпись + ссылка
  await page.locator('.place').nth(1).click();
  await page.waitForTimeout(400);
  const mapSrc = await page.locator('#map').getAttribute('src');
  const caption = (await page.locator('#map-caption').textContent()).trim();
  const linkHref = await page.locator('#map-link').getAttribute('href');
  const activeCount = await page.locator('.place.active').count();
  console.log(`map ll ok=${/ll=[\d.]+%2C[\d.]+/.test(mapSrc)} active=${activeCount}`);
  console.log(`caption="${caption}"`);
  console.log(`map-link=${linkHref.includes('yandex.ru/maps') ? 'ok' : 'FAIL'}`);

  // шаринг -> toast
  await page.locator('[data-action="share"]').click();
  await page.waitForTimeout(400);
  const toastVisible = await page.locator('#toast').isVisible();
  const toastText = (await page.locator('#toast').textContent()).trim();
  console.log(`share toast visible=${toastVisible} text="${toastText}"`);

  // deep link на молитву
  await page.goto(BASE + '#prayer=simvol-very');
  await page.waitForTimeout(900);
  const readerOpen = await page.locator('#reader').isVisible();
  const rTitle = (await page.locator('#reader-title').textContent()).trim();
  const rLen = (await page.locator('#reader-text').textContent()).length;
  console.log(`deeplink reader open=${readerOpen} title="${rTitle}" textLen=${rLen}`);

  // deep link на место
  await page.goto(BASE + '#place=solovki');
  await page.waitForTimeout(900);
  const activeId = await page.locator('.place.active').getAttribute('data-id');
  console.log(`deeplink place active="${activeId}"`);

  // тема + скриншот читалки в тёмной
  await page.locator('[data-action="theme"]').click();
  await page.locator('.card').first().click();
  await page.waitForTimeout(400);
  const theme = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
  await page.screenshot({ path: 'shot-dark-reader.png' });
  console.log(`theme=${theme}`);

  // PWA
  const sw = await page.evaluate(async () => {
    if (!('serviceWorker' in navigator)) return 'no-api';
    try {
      const reg = await navigator.serviceWorker.getRegistration();
      return reg ? 'registered' : 'not-registered';
    } catch (e) { return 'error:' + e.message; }
  });
  console.log(`serviceWorker=${sw}`);

  console.log('JS errors: ' + (errors.length ? errors.join(' | ') : 'none'));
  await browser.close();
})();
