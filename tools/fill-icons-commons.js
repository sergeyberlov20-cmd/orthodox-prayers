/* Добор картинок икон через открытый поиск файлов (без ссылок на источник в интерфейсе).
   Ищет растровые изображения по названию иконы, берёт миниатюру 500px.
   Запуск: node tools/fill-icons-commons.js */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const PATCH = path.join(ROOT, 'data', 'icons-patch.js');
const IMG_DIR = path.join(ROOT, 'assets', 'icons');
const UA = 'PrayersSiteBuilder/1.0 (personal offline site)';
const sleep = ms => new Promise(r => setTimeout(r, ms));

global.window = { ICONS: [], ICON_IMAGES: {} };
require(path.join(ROOT, 'data', 'icons.js'));
require(path.join(ROOT, 'data', 'icons-auto.js'));
try { require(PATCH); } catch (e) { /* нет файла — ок */ }
const patch = Object.assign({}, global.window.ICON_PATCH || {});
const icons = global.window.ICONS;
const imgMap = global.window.ICON_IMAGES || {};

icons.forEach(i => {
  if (!i.img && imgMap[i.id]) i.img = imgMap[i.id];
  const p = patch[i.id];
  if (p && p.img && !i.img) i.img = p.img;
});

// слова, которые в названии иконы не помогают поиску файла
const STOP = /^(икона|иконы|божией|матери|пресвятой|богородицы|господа|спасителя|господня)$/i;

function queries(title) {
  const clean = title.replace(/[«»"()]/g, ' ').replace(/\s+/g, ' ').trim();
  const words = clean.split(' ').filter(w => w.length > 2 && !STOP.test(w));
  const out = [clean];
  if (words.length) out.push(words.slice(0, 2).join(' '));
  if (words.length > 2) out.push(words.slice(-2).join(' '));
  return [...new Set(out)];
}

async function getJson(url, tries) {
  tries = tries || 4;
  for (let i = 0; i < tries; i++) {
    const res = await fetch(url, { headers: { 'User-Agent': UA } });
    if (res.status === 429) { await sleep(4000 + i * 4000); continue; }
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return res.json();
  }
  throw new Error('HTTP 429 (лимит запросов)');
}

async function searchFiles(q) {
  const url = 'https://commons.wikimedia.org/w/api.php?' + new URLSearchParams({
    action: 'query', format: 'json', generator: 'search', gsrnamespace: '6',
    gsrlimit: '8', gsrsearch: q + ' filetype:bitmap'
  });
  const j = await getJson(url);
  const pages = j.query && j.query.pages ? Object.values(j.query.pages) : [];
  return pages.map(p => ({
    title: p.title,
    width: p.imageinfo && p.imageinfo[0] ? p.imageinfo[0].width : 0,
    thumb: p.imageinfo && p.imageinfo[0] ? p.imageinfo[0].thumburl : null
  }));
}

async function searchInfo(fileTitles) {
  if (!fileTitles.length) return [];
  const url = 'https://commons.wikimedia.org/w/api.php?' + new URLSearchParams({
    action: 'query', format: 'json', titles: fileTitles.join('|'),
    prop: 'imageinfo', iiprop: 'url|size|mime', iiurlwidth: '500'
  });
  const j = await getJson(url);
  const pages = j.query && j.query.pages ? Object.values(j.query.pages) : [];
  return pages.map(p => {
    const ii = p.imageinfo && p.imageinfo[0];
    return ii ? { title: p.title, width: ii.width, height: ii.height, mime: ii.mime, thumb: ii.thumburl } : null;
  }).filter(Boolean);
}

async function pick(title) {
  for (const q of queries(title)) {
    const found = await searchFiles(q);
    const names = found.filter(f => /\.(jpe?g|png)$/i.test(f.title)).map(f => f.title).slice(0, 6);
    const info = await searchInfo(names);
    const good = info
      .filter(i => /^image\/(jpeg|png)$/.test(i.mime) && i.thumb && i.height >= 300 && i.height / Math.max(1, i.width) >= 1.0)
      .sort((a, b) => b.height - a.height)[0];
    if (good) return good.thumb;
    await sleep(1200);
  }
  return null;
}

(async () => {
  const missing = icons.filter(i => !i.img);
  console.log('без картинки на старте: ' + missing.length);
  let added = 0;
  for (const icon of missing) {
    try {
      const src = await pick(icon.title);
      if (!src) continue;
      const r = await fetch(src, { headers: { 'User-Agent': UA } });
      if (!r.ok) continue;
      const buf = Buffer.from(await r.arrayBuffer());
      if (buf.length < 5000) continue;
      fs.writeFileSync(path.join(IMG_DIR, icon.id + '.jpg'), buf);
      patch[icon.id] = Object.assign(patch[icon.id] || {}, { img: 'assets/icons/' + icon.id + '.jpg' });
      added++;
      console.log('+ ' + icon.title);
    } catch (e) {
      console.log('ошибка: ' + icon.title + ' -> ' + String(e.message).slice(0, 60));
    }
    await sleep(400);
  }
  fs.writeFileSync(PATCH, 'window.ICON_PATCH = Object.assign(window.ICON_PATCH || {}, ' + JSON.stringify(patch) + ');\n', 'utf8');
  console.log('итог: добавлено ' + added + ', всего в patch ' + Object.keys(patch).length);
})();
