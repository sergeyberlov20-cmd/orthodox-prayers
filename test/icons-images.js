const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 1440, height: 1000 } });
  const page = await ctx.newPage();
  await page.goto('http://127.0.0.1:8080/icons.html', { waitUntil: 'load' });
  await page.waitForTimeout(1500);

  const first = await page.evaluate(() => {
    const list = Array.from(document.querySelectorAll('.icon-card img')).slice(0, 12);
    return list.map(i => ({ src: i.getAttribute('src').split('/').pop(), w: i.naturalWidth, h: i.naturalHeight }));
  });
  console.log('первые 12 картинок:');
  first.forEach(f => console.log(`  ${f.src} -> ${f.w}x${f.h}`));

  const ok = first.filter(f => f.w > 50).length;
  console.log(`валидных из 12: ${ok}`);
  await page.screenshot({ path: 'E:\\AI\\logs\\icons-page.png', clip: { x: 0, y: 0, width: 1440, height: 900 } });
  await browser.close();
})();
