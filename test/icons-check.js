const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 1440, height: 1000 } });
  const page = await ctx.newPage();
  await page.goto('http://127.0.0.1:8080/icons.html', { waitUntil: 'load' });
  await page.waitForTimeout(1500);

  const cards = await page.locator('.icon-card').count();
  const imgs = await page.locator('.icon-card img').count();
  const broken = await page.evaluate(() => {
    const list = Array.from(document.querySelectorAll('.icon-card img'));
    return list.filter(i => !i.complete || i.naturalWidth === 0).length;
  });
  const links = await page.locator('.icon-card__link').count();
  const sample = await page.evaluate(() => Array.from(document.querySelectorAll('.icon-card')).slice(0, 4).map(c => {
    const a = c.querySelector('.icon-card__link');
    return (c.querySelector('.icon-card__title').textContent) + ' -> ' + (a ? a.getAttribute('href') : 'нет ссылки');
  }));
  console.log(`cards=${cards} imgs=${imgs} brokenImgs=${broken} prayerLinks=${links}`);
  sample.forEach(s => console.log('  ' + s));
  await browser.close();
})();
