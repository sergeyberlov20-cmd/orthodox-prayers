const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const bad = [];
  page.on('response', r => {
    if (r.status() >= 400) bad.push(r.status() + ' ' + r.url());
  });
  await page.goto(process.argv[2] || 'http://127.0.0.1:8080/index.html', { waitUntil: 'networkidle' }).catch(() => {});
  await page.waitForTimeout(2500);
  const uniq = Array.from(new Set(bad));
  console.log('bad responses: ' + uniq.length);
  uniq.slice(0, 15).forEach(u => console.log('  ' + u));
  await browser.close();
})();
