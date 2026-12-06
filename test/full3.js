const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const errs = [];
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });

  await page.goto('http://127.0.0.1:8080/index.html', { waitUntil: 'load' });
  await page.waitForTimeout(1200);
  const total = (await page.locator('#total').textContent() || '').trim();
  const cards = await page.locator('#list .card').count();
  const more = await page.locator('#more').count();
  const chips = await page.locator('.chip').count();
  console.log(`total=${total} cards=${cards} moreBtn=${more} chips=${chips}`);

  // «Показать ещё»
  if (more) {
    await page.locator('#more').click();
    await page.waitForTimeout(300);
    console.log('after more -> cards=' + (await page.locator('#list .card').count()));
  }

  // клик по карточке -> та же вкладка
  const firstId = await page.locator('#list .card').first().getAttribute('data-id');
  await page.locator('#list .card').first().click();
  await page.waitForLoadState('load');
  await page.waitForTimeout(900);
  console.log(`navigated url=${page.url().split('/').pop().slice(0, 60)}`);
  const t = (await page.locator('#pp-title').textContent() || '').trim();
  const len = (await page.locator('#pp-text').textContent() || '').length;
  console.log(`readerPage id=${firstId} title="${t}" textLen=${len}`);
  await page.screenshot({ path: 'shot-reader-page.png' });

  // переключение языка на «Отче наш» (есть оба варианта)
  await page.goto('http://127.0.0.1:8080/reader.html?id=azb-molitva-gospodnya-otche-nash', { waitUntil: 'load' });
  await page.waitForTimeout(900);
  const rus = (await page.locator('#pp-text').textContent() || '').slice(0, 60);
  const btnSlav = await page.locator('[data-lang="slav"]').isVisible();
  if (btnSlav) {
    await page.locator('[data-lang="slav"]').click();
    await page.waitForTimeout(300);
    const slav = (await page.locator('#pp-text').textContent() || '').slice(0, 60);
    console.log('langToggle visible=true');
    console.log('RUS: ' + rus.replace(/\s+/g, ' '));
    console.log('SLAV: ' + slav.replace(/\s+/g, ' '));
    await page.screenshot({ path: 'shot-reader-slav.png' });
  } else {
    console.log('langToggle visible=false (у этой записи только один вариант)');
  }

  console.log('errors: ' + (errs.length ? errs.slice(0, 3).join(' | ') : 'none'));
  await browser.close();
})();
