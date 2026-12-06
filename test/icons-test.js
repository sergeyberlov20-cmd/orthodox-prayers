const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 1440, height: 1000 } });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(e.message));

  // главная: календарь = один месяц
  await page.goto('http://127.0.0.1:8080/index.html', { waitUntil: 'load' });
  await page.waitForTimeout(1200);
  const months = await page.locator('.cal-month').count();
  const label = (await page.locator('#cal-year').textContent() || '').trim();
  const iconsLink = await page.locator('.nav__link', { hasText: 'Иконы' }).count();
  console.log(`index: calMonths=${months} label="${label}" iconsNavLink=${iconsLink}`);
  await page.screenshot({ path: 'E:\\AI\\logs\\i-index-cal.png', clip: { x: 0, y: 620, width: 1440, height: 380 } });

  // страница икон
  await page.goto('http://127.0.0.1:8080/icons.html', { waitUntil: 'load' });
  await page.waitForTimeout(900);
  const cards = await page.locator('.icon-card').count();
  const chips = await page.locator('.chip').count();
  const count = (await page.locator('#icons-count').textContent() || '').trim();
  console.log(`icons: cards=${cards} chips=${chips} count=${count}`);
  await page.locator('#icons-search').fill('казан');
  await page.waitForTimeout(500);
  console.log('search "казан" -> cards=' + (await page.locator('.icon-card').count()));
  await page.locator('#icons-search').fill('');
  await page.waitForTimeout(400);
  await page.screenshot({ path: 'E:\\AI\\logs\\i-icons.png', clip: { x: 0, y: 0, width: 1440, height: 820 } });

  console.log('errors: ' + (errs.length ? errs.slice(0, 3).join(' | ') : 'none'));
  await browser.close();
})();
