/* Дополнение икон: картинки из Wikimedia Commons по названию, даты празднований из текста.
   Результат: data/icons-patch.js  (window.ICON_PATCH = { id: { feast, img } })
   Запуск: node tools/fix-icons.js */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'data', 'icons-patch.js');
const IMG_DIR = path.join(ROOT, 'assets', 'icons');
const UA = 'PrayersSiteBuilder/1.0';

const sleep = ms => new Promise(r => setTimeout(r, ms));

global.window = { ICONS: [], ICON_IMAGES: {} };
require(path.join(ROOT, 'data', 'icons.js'));
require(path.join(ROOT, 'data', 'icons-auto.js'));
const icons = global.window.ICONS;
const imgMap = global.window.ICON_IMAGES || {};
icons.forEach(i => { if (!i.img && imgMap[i.id]) i.img = imgMap[i.id]; });

const MONTHS = 'января|февраля|марта|апреля|мая|июня|июля|августа|сентября|октября|ноября|декабря';

function feastFromText(text) {
  const t = String(text || '');
  const rx = new RegExp('(\\d{1,2})\\s+(' + MONTHS + ')', 'gi');
  const all = [];
  let m;
  while ((m = rx.exec(t)) !== null) all.push({ d: Number(m[1]), mon: m[2].toLowerCase(), idx: m.index, raw: m[1] + ' ' + m[2].toLowerCase() });
  if (!all.length) return '';
  const near = all.find(x => /праздн/i.test(t.slice(Math.max(0, x.idx - 160), x.idx)));
  const pick = near || all[0];
  const second = all.find(x => x !== pick && near);
  if (!second) return pick.raw;
  return pick.raw + ' · ' + second.raw;
}

async function commonsSearch(title) {
  const url = 'https://commons.wikimedia.org/w/api.php?' + new URLSearchParams({
    action: 'query', format: 'json', formatversion: '2', generator: 'search',
    gsrsearch: title + ' filetype:bitmap', gsrnamespace: '6', gsrlimit: '5',
    prop: 'imageinfo', iiprop: 'url', iiurlwidth: '420'
  });
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) return [];
  const j = await res.json();
  return (j.query && j.query.pages) || [];
}

(async () => {
  const patch = {};
  let newImgs = 0;
  let dates = 0;

  for (const icon of icons) {
    const p = {};

    const feast = feastFromText(icon.text);
    if (feast && (!icon.feast || icon.feast === '—')) { p.feast = feast; dates++; }

    if (!icon.img) {
      try {
        const pages = await commonsSearch(icon.title);
        const cand = pages
          .filter(x => x.imageinfo && x.imageinfo[0] && x.imageinfo[0].thumburl)
          .find(x => /\.(jpe?g|png)$/i.test(x.title) && !/logo|icon|map|coat/i.test(x.title));
        if (cand) {
          const url = cand.imageinfo[0].thumburl;
          const file = path.join(IMG_DIR, icon.id + '.jpg');
          const r = await fetch(url, { headers: { 'User-Agent': UA } });
          if (r.ok) {
            const buf = Buffer.from(await r.arrayBuffer());
            if (buf.length > 3000) {
              fs.writeFileSync(file, buf);
              p.img = 'assets/icons/' + icon.id + '.jpg';
              newImgs++;
            }
          }
        }
      } catch (e) { }
      await sleep(700);
    }

    if (Object.keys(p).length) patch[icon.id] = p;
  }

  const js = 'window.ICON_PATCH = Object.assign(window.ICON_PATCH || {}, ' + JSON.stringify(patch) + ');\n';
  fs.writeFileSync(OUT, js, 'utf8');
  console.log('икон всего: ' + icons.length + ' | новых картинок: ' + newImgs + ' | дат: ' + dates);
})();
