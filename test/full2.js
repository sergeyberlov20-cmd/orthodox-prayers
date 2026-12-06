const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });

  await page.goto('http://127.0.0.1:8080/index.html', { waitUntil: 'load' });
  await page.waitForTimeout(1200);

  const total = (await page.locator('#total').textContent() || '').trim();
  const rendered = await page.locator('#list .card').count();
  const chips = await page.locator('.chip').count();
  console.log(`total=${total} renderedCards=${rendered} chips=${chips}`);

  // клик по карточке -> отдельное окно
  const popupPromise = ctx.waitForEvent('page', { timeout: 8000 }).catch(() => null);
  await page.locator('#list .card').first().click();
  const popup = await popupPromise;
  if (popup) {
    await popup.waitForLoadState('domcontentloaded');
    await popup.waitForTimeout(500);
    const t = (await popup.locator('h1').textContent() || '').trim();
    const bodyLen = (await popup.locator('#txt').textContent() || '').length;
    console.log(`popup=true title="${t}" textLen=${bodyLen}`);
    await popup.screenshot({ path: 'shot-popup.png' });
    await popup.close();
  } else {
    const modalVisible = await page.locator('#reader').isVisible();
    console.log('popup=blocked, modalFallback=' + modalVisible);
  }

  // ленивая подгрузка: карточка из чанка (импортированная)
  const importedId = await page.evaluate(() => {
    const it = window.__prayersApp.items.filter(function (x) { return x.chunk > 0; })[0];
    return it ? it.id : null;
  });
  if (importedId) {
    const pop2 = ctx.waitForEvent('page', { timeout: 8000 }).catch(() => null);
    await page.evaluate(function (id) { window.__openPrayer(id); }, importedId);
    const p2 = await pop2;
    if (p2) {
      await p2.waitForLoadState('domcontentloaded');
      await p2.waitForTimeout(600);
      const len = (await p2.locator('#txt').textContent() || '').length;
      console.log(`chunkLoad id=${importedId} textLen=${len}`);
      await p2.close();
    } else {
      console.log('chunkLoad: popup not opened');
    }
  }

  // поиск
  await page.locator('#search').fill('акафист');
  await page.waitForTimeout(600);
  console.log('search "акафист" -> ' + (await page.locator('#count').textContent()).trim());

  // переключение РСЛ/ЦСЛ на записи с двумя вариантами
  const dualId = await page.evaluate(() => {
    const it = window.__prayersApp.items.filter(function (x) { return x.textSlav && x.textRus; })[0];
    return it ? it.id : null;
  });
  if (dualId) {
    await page.evaluate(function (id) { window.__openPrayer(id); }, dualId);
    await page.waitForTimeout(700);
    console.log('dual item: ' + dualId);
  }

  console.log('errors: ' + (errs.length ? errs.slice(0, 3).join(' | ') : 'none'));
  await browser.close();
})();
