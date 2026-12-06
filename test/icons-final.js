const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 1440, height: 1000 } });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(e.message));

  // иконы: даты и картинки
  await page.goto('http://127.0.0.1:8080/icons.html', { waitUntil: 'load' });
  await page.waitForTimeout(1200);
  const stats = await page.evaluate(() => {
    const all = window.ICONS || [];
    const withImg = all.filter(i => i.img).length;
    const withFeast = all.filter(i => i.feast && i.feast !== '—').length;
    return { total: all.length, withImg, withFeast };
  });
  console.log(`icons: total=${stats.total} withImg=${stats.withImg} withFeast=${stats.withFeast}`);

  // поиск из URL
  await page.goto('http://127.0.0.1:8080/icons.html?q=' + encodeURIComponent('Казанская'), { waitUntil: 'load' });
  await page.waitForTimeout(900);
  console.log('url?q=Казанская -> cards=' + (await page.locator('.icon-card').count()));

  // страница молитвы: блок иконы
  await page.goto('http://127.0.0.1:8080/reader.html?id=' + encodeURIComponent('azb-akafist-presvjatoj-bogorodice-pred-ikonoj-kazanskaja'), { waitUntil: 'load' });
  await page.waitForTimeout(1400);
  const boxVisible = await page.locator('#pp-icons').isVisible();
  const boxText = (await page.locator('#pp-icons').textContent() || '').replace(/\s+/g, ' ').trim();
  const boxLink = await page.locator('#pp-icons a').first().getAttribute('href').catch(() => '');
  console.log(`prayer: iconBlock=${boxVisible} text="${boxText}" href="${boxLink}"`);

  // главная: поиск икон
  await page.goto('http://127.0.0.1:8080/index.html', { waitUntil: 'load' });
  await page.waitForTimeout(1000);
  const hasSearch = await page.locator('#icon-search').count();
  await page.locator('#icon-search').fill('Неупиваемая');
  await page.locator('#icon-search').press('Enter');
  await page.waitForLoadState('load');
  await page.waitForTimeout(900);
  console.log('index search -> url=' + page.url().split('/').pop() + ' cards=' + (await page.locator('.icon-card').count()));

  console.log('errors: ' + (errs.length ? errs.slice(0, 3).join(' | ') : 'none'));
  await browser.close();
})();
