/* Проверка страницы икон: пагинация по 30, поиск, чипы, картинки */
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on('pageerror', e => errors.push(String(e.message).slice(0, 120)));

  await page.goto('http://127.0.0.1:8080/icons.html', { waitUntil: 'networkidle' });

  const info = await page.evaluate(() => ({
    cards: document.querySelectorAll('.icon-card').length,
    count: document.getElementById('icons-count').textContent,
    pagerBtns: [...document.querySelectorAll('.pager__btn')].map(b => b.textContent.trim()),
    imgs: document.querySelectorAll('.icon-card img').length,
    lazy: [...document.querySelectorAll('.icon-card img')].every(i => i.loading === 'lazy')
  }));
  console.log(JSON.stringify(info));

  // переход на 2-ю страницу
  await page.click('.pager__btn:not(.disabled):not(.active) >> nth=1');
  await page.waitForTimeout(500);
  const page2 = await page.evaluate(() => ({
    cards: document.querySelectorAll('.icon-card').length,
    url: location.search,
    active: document.querySelector('.pager__btn.active') ? document.querySelector('.pager__btn.active').textContent.trim() : null,
    firstTitle: document.querySelector('.icon-card__title') ? document.querySelector('.icon-card__title').textContent.slice(0, 40) : null
  }));
  console.log('page2 ' + JSON.stringify(page2));

  // поиск
  await page.goto('http://127.0.0.1:8080/icons.html?q=казан', { waitUntil: 'networkidle' });
  const q = await page.evaluate(() => ({
    cards: document.querySelectorAll('.icon-card').length,
    count: document.getElementById('icons-count').textContent
  }));
  console.log('search ' + JSON.stringify(q));

  // проверка загрузки картинок на первой странице
  await page.goto('http://127.0.0.1:8080/icons.html', { waitUntil: 'networkidle' });
  const broken = await page.evaluate(() => Promise.all(
    [...document.querySelectorAll('.icon-card img')].slice(0, 12).map(i => new Promise(res => {
      if (i.complete) return res(i.naturalWidth > 0 ? 1 : 0);
      i.addEventListener('load', () => res(i.naturalWidth > 0 ? 1 : 0));
      i.addEventListener('error', () => res(0));
      setTimeout(() => res(i.naturalWidth > 0 ? 1 : 0), 4000);
    }))
  ));
  console.log('загрузилось картинок из 12: ' + broken.filter(Boolean).length);
  console.log('JS errors: ' + (errors.length ? errors.join(' | ') : 'none'));

  await browser.close();
})();
