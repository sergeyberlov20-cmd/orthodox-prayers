const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto('http://127.0.0.1:8080/index.html', { waitUntil: 'load' });
  await page.waitForTimeout(1100);

  const chips = await page.locator('.chip').allTextContents();
  console.log('чипы: ' + chips.join(' | '));

  const chip = page.locator('.chip', { hasText: 'Церковнославянский' }).first();
  if (await chip.count()) {
    await chip.click();
    await page.waitForTimeout(500);
    const cnt = (await page.locator('#count').textContent() || '').trim();
    const cards = await page.locator('#list .card').count();
    console.log(`после клика: count="${cnt}" cards=${cards}`);
    await page.screenshot({ path: 'shot-slav-category.png', clip: { x: 0, y: 640, width: 1440, height: 260 } });

    const first = page.locator('#list .card').first();
    const id = await first.getAttribute('data-id');
    await first.click();
    await page.waitForLoadState('load');
    await page.waitForTimeout(1000);
    const t = (await page.locator('#pp-title').textContent() || '').trim();
    const len = (await page.locator('#pp-text').textContent() || '').length;
    const sample = (await page.locator('#pp-text').textContent() || '').slice(0, 90).replace(/\s+/g, ' ');
    console.log(`открыто: id=${id} title="${t}" len=${len}`);
    console.log('фрагмент: ' + sample);
    await page.screenshot({ path: 'shot-slav-page.png' });
  } else {
    console.log('чип не найден!');
  }
  await browser.close();
})();
