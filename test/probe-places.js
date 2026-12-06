const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 1440, height: 1000 } });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(e.message));
  const t0 = Date.now();
  await page.goto('http://127.0.0.1:8080/index.html', { waitUntil: 'load' });
  await page.waitForTimeout(1500);
  const loadMs = Date.now() - t0;

  const places = await page.locator('.place').count();
  const total = (await page.locator('#places-total').textContent() || '').trim();
  const footerPlaces = (await page.locator('#footer-places').textContent() || '').trim();
  console.log(`loadMs=${loadMs} placeCards=${places} places-total=${total} footer=${footerPlaces}`);

  const firstPlace = await page.locator('.place').nth(20).getAttribute('data-id');
  await page.locator('.place').nth(20).click();
  await page.waitForTimeout(400);
  const src = await page.locator('#map').getAttribute('src');
  const cap = (await page.locator('#map-caption').textContent() || '').trim();
  console.log(`click #21 id=${firstPlace} ll=${/ll=[\d.]+%2C[\d.]+/.test(src)} caption="${cap.slice(0, 60)}"`);

  await page.locator('#places').scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  await page.screenshot({ path: 'shot-places-many.png' });
  console.log('errors: ' + (errs.length ? errs.slice(0, 2).join(' | ') : 'none'));
  await browser.close();
})();
