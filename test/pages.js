const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 1440, height: 1000 } });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(e.message));

  // главная
  await page.goto('http://127.0.0.1:8080/index.html', { waitUntil: 'load' });
  await page.waitForTimeout(1200);
  const cards = await page.locator('#list .card').count();
  const countEl = await page.locator('#count').count();
  const heroNote = await page.locator('.hero__note').count();
  const months = await page.locator('.cal-month').count();
  const calLink = await page.locator('.nav__link', { hasText: 'Календарь' }).first().getAttribute('href');
  console.log(`index: cards=${cards} #count=${countEl} heroNote=${heroNote} calMonths=${months} calLink=${calLink}`);
  await page.screenshot({ path: 'E:\\AI\\logs\\p-index.png', clip: { x: 0, y: 0, width: 1440, height: 700 } });

  // календарь
  await page.goto('http://127.0.0.1:8080/calendar.html', { waitUntil: 'load' });
  await page.waitForTimeout(900);
  const label = (await page.locator('#cal-year').textContent() || '').trim();
  const calMonths = await page.locator('.cal-month').count();
  const days = await page.locator('.cal-day:not(.cal-day--empty)').count();
  const upcoming = await page.locator('.cal-upcoming__item').count();
  console.log(`calendar: label="${label}" months=${calMonths} days=${days} upcoming=${upcoming}`);
  await page.screenshot({ path: 'E:\\AI\\logs\\p-calendar.png', clip: { x: 0, y: 0, width: 1440, height: 820 } });

  // святые места
  await page.goto('http://127.0.0.1:8080/places.html', { waitUntil: 'load' });
  await page.waitForTimeout(1400);
  const places = await page.locator('.place').count();
  const visible = await page.locator('.place:visible').count();
  const search = await page.locator('#places-search').count();
  console.log(`places: total=${places} visible=${visible} searchInput=${search}`);
  await page.locator('#places-search').fill('Оптина');
  await page.waitForTimeout(400);
  console.log('places search "Оптина" visible=' + (await page.locator('.place:visible').count()));
  await page.screenshot({ path: 'E:\\AI\\logs\\p-places.png', clip: { x: 0, y: 0, width: 1440, height: 820 } });

  console.log('errors: ' + (errs.length ? errs.slice(0, 3).join(' | ') : 'none'));
  await browser.close();
})();
