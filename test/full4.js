const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 1440, height: 1000 } });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(e.message));

  // главная
  await page.goto('http://127.0.0.1:8080/index.html', { waitUntil: 'load' });
  await page.waitForTimeout(1100);
  const homeCards = await page.locator('#list .card').count();
  const allLink = await page.locator('#all-link').textContent().catch(() => '');
  const headerBtn = await page.evaluate(() => {
    const b = document.querySelector('.site-header .btn');
    const s = getComputedStyle(b);
    return { color: s.color, bg: s.backgroundColor };
  });
  console.log(`home cards=${homeCards} allLink="${(allLink || '').trim()}"`);
  console.log(`header btn color=${headerBtn.color} bg=${headerBtn.bg}`);
  await page.screenshot({ path: 'shot-home-10.png', clip: { x: 0, y: 0, width: 1440, height: 200 } });

  // каталог
  await page.locator('#all-link').click();
  await page.waitForLoadState('load');
  await page.waitForTimeout(1200);
  const catCards = await page.locator('#list .card').count();
  const count = (await page.locator('#count').textContent() || '').trim();
  const pagerBtns = await page.locator('.pager__btn').count();
  const pageBtns = await page.locator('.pager__btn').allTextContents();
  console.log(`catalog cards=${catCards} | ${count}`);
  console.log('pager: ' + pageBtns.slice(0, 10).join(' '));
  await page.screenshot({ path: 'shot-catalog.png' });

  // страница 2
  const p2 = page.locator('.pager__btn', { hasText: /^2$/ }).first();
  if (await p2.count()) {
    await p2.click();
    await page.waitForTimeout(500);
    const firstId = await page.locator('#list .card').first().getAttribute('data-id');
    console.log(`page2 firstId=${firstId} url=${page.url().split('/').pop()}`);
  }

  // фильтр по категории
  await page.goto('http://127.0.0.1:8080/catalog.html?cat=' + encodeURIComponent('Церковнославянский'), { waitUntil: 'load' });
  await page.waitForTimeout(900);
  console.log('cat filter: cards=' + (await page.locator('#list .card').count()) + ' | ' + (await page.locator('#count').textContent()).trim());

  // поиск
  await page.goto('http://127.0.0.1:8080/catalog.html', { waitUntil: 'load' });
  await page.waitForTimeout(900);
  await page.locator('#search').fill('акафист');
  await page.waitForTimeout(600);
  console.log('search: ' + (await page.locator('#count').textContent()).trim());

  console.log('errors: ' + (errs.length ? errs.slice(0, 2).join(' | ') : 'none'));
  await browser.close();
})();
