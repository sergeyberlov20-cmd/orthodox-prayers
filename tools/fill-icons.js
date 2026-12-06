/* Добор картинок икон из Openverse (свободные лицензии Flickr/Wikimedia и др.).
   Дополняет data/icons-patch.js. Запуск: node tools/fill-icons.js */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const PATCH = path.join(ROOT, 'data', 'icons-patch.js');
const IMG_DIR = path.join(ROOT, 'assets', 'icons');
const UA = 'PrayersSiteBuilder/1.0';
const sleep = ms => new Promise(r => setTimeout(r, ms));

global.window = { ICONS: [], ICON_IMAGES: {} };
require(path.join(ROOT, 'data', 'icons.js'));
require(path.join(ROOT, 'data', 'icons-auto.js'));
require(PATCH);
const patch = Object.assign({}, global.window.ICON_PATCH || {});
const icons = global.window.ICONS;
const imgMap = global.window.ICON_IMAGES || {};

icons.forEach(i => {
  if (!i.img && imgMap[i.id]) i.img = imgMap[i.id];
  const p = patch[i.id];
  if (p && p.img && !i.img) i.img = p.img;
});

const GOOD_LICENSES = ['cc0', 'pdm', 'by', 'by-sa'];

async function openverse(q) {
  const url = 'https://api.openverse.org/v1/images/?' + new URLSearchParams({
    q: q, page_size: '12', license: GOOD_LICENSES.join(',')
  });
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error('HTTP ' + res.status);
  const j = await res.json();
  return j.results || [];
}

(async () => {
  const missing = icons.filter(i => !i.img);
  console.log('без картинки: ' + missing.length);
  let added = 0;

  for (const icon of missing) {
    try {
      const q = icon.title.replace(/икона|иконы/gi, '').replace(/[«»"()]/g, ' ').replace(/\s+/g, ' ').trim();
      const results = await openverse(q || icon.title);
      const best = results.find(r => (r.thumbnail || r.url) && (r.width || 0) >= 200);
      if (!best) { await sleep(400); continue; }

      const src = best.thumbnail || best.url;
      const file = path.join(IMG_DIR, icon.id + '.jpg');
      const r = await fetch(src, { headers: { 'User-Agent': UA } });
      if (r.ok) {
        const buf = Buffer.from(await r.arrayBuffer());
        if (buf.length > 3000) {
          fs.writeFileSync(file, buf);
          patch[icon.id] = Object.assign(patch[icon.id] || {}, { img: 'assets/icons/' + icon.id + '.jpg' });
          added++;
          console.log('+ ' + icon.title);
        }
      }
    } catch (e) {
      console.log('ошибка: ' + icon.title + ' -> ' + e.message.slice(0, 50));
    }
    await sleep(500);
  }

  const js = 'window.ICON_PATCH = Object.assign(window.ICON_PATCH || {}, ' + JSON.stringify(patch) + ');\n';
  fs.writeFileSync(PATCH, js, 'utf8');
  console.log('добавлено картинок: ' + added + ' | всего в patch: ' + Object.keys(patch).length);
})();
