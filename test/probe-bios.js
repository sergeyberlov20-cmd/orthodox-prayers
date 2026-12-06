const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ args: ['--disable-blink-features=AutomationControlled'] });
  const ctx = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    locale: 'ru-RU'
  });
  const page = await ctx.newPage();
  const url = 'https://www.gigabyte.com/Motherboard/B550M-AORUS-ELITE-AX/support';
  try {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(6000);
    // попытка открыть вкладку BIOS
    try {
      const tab = page.locator('a:has-text("BIOS"), button:has-text("BIOS"), li:has-text("BIOS")').first();
      if (await tab.count()) { await tab.click().catch(() => {}); await page.waitForTimeout(4000); }
    } catch (e) {}

    const text = await page.evaluate(() => document.body.innerText);
    const versions = [...new Set((text.match(/\bF\d+[a-z]?\b/g) || []))];
    console.log('URL: ' + page.url());
    console.log('версии на странице: ' + versions.join(', '));
    const idx = text.indexOf('BIOS');
    console.log('---- фрагмент вокруг BIOS ----');
    console.log(text.slice(Math.max(0, idx - 200), idx + 2500).replace(/\n{2,}/g, '\n'));
  } catch (e) {
    console.log('ERROR: ' + e.message.slice(0, 120));
  }
  await browser.close();
})();
