const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

  // 1. шапка главной
  await page.goto('http://127.0.0.1:8080/index.html', { waitUntil: 'load' });
  await page.waitForTimeout(900);
  const blur = await page.evaluate(() => {
    const s = getComputedStyle(document.querySelector('.site-header'));
    return { bg: s.backgroundColor, blur: s.backdropFilter || s.webkitBackdropFilter };
  });
  console.log('header bg=' + blur.bg + ' backdropFilter=' + blur.blur);
  await page.screenshot({ path: 'shot-header.png', clip: { x: 0, y: 0, width: 1440, height: 220 } });

  // 2. Отче наш — оба варианта
  await page.goto('http://127.0.0.1:8080/reader.html?id=otche-nash', { waitUntil: 'load' });
  await page.waitForTimeout(700);
  const rusVisible = await page.locator('[data-lang="rus"]').isVisible();
  const slavVisible = await page.locator('[data-lang="slav"]').isVisible();
  const rusText = (await page.locator('#pp-text').textContent() || '').slice(0, 55);
  await page.locator('[data-lang="slav"]').click();
  await page.waitForTimeout(250);
  const slavText = (await page.locator('#pp-text').textContent() || '').slice(0, 55);
  console.log('otche-nash: rusBtn=' + rusVisible + ' slavBtn=' + slavVisible);
  console.log('  RUS: ' + rusText.replace(/\s+/g, ' '));
  console.log('  SLAV: ' + slavText.replace(/\s+/g, ' '));
  await page.screenshot({ path: 'shot-otche-slav.png', clip: { x: 0, y: 0, width: 1440, height: 420 } });

  // 3. запись с одним вариантом — кнопки должны быть скрыты
  await page.goto('http://127.0.0.1:8080/reader.html?id=azb-akafist-presvjatoj-bogorodice-pred-ikonoj-iverskaja', { waitUntil: 'load' });
  await page.waitForTimeout(900);
  const anyVisible = await page.locator('[data-lang]:visible').count();
  console.log('akathist: языковых кнопок видно = ' + anyVisible + ' (должно быть 0)');

  await browser.close();
})();
