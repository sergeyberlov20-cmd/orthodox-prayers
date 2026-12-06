/* Перепроверка автоматически подобранных картинок икон.
   Отбрасывает фото храмов/пейзажей: имя файла должно указывать на икону.
   Запуск: node tools/revalidate-icons.js */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const PATCH = path.join(ROOT, 'data', 'icons-patch.js');
const IMG_DIR = path.join(ROOT, 'assets', 'icons');
const UA = 'PrayersSiteBuilder/1.0 (personal offline site)';
const sleep = ms => new Promise(r => setTimeout(r, ms));

global.window = { ICONS: [], ICON_IMAGES: {} };
['data/icons.js', 'data/icons-auto.js', 'data/icons-patch.js'].forEach(f => {
  const p = path.join(ROOT, f);
  if (fs.existsSync(p)) require(p);
});
const patch = Object.assign({}, global.window.ICON_PATCH || {});
const icons = global.window.ICONS;
const curated = global.window.ICON_IMAGES || {};

const STOP = /^(икона|иконы|божией|матери|пресвятой|богородицы|господа|спасителя|господня|святая|святый)$/i;
// имя файла должно говорить о том, что это икона/образ
const IS_ICON = /(икон|icona|ikon|obra|obraz|богомат|богородиц|христ|спас|небесн|иконы|icon_of|icon-of)/i;
const NOT_ICON = /(church|храм|собор|temple|monaster|монаст|kostel|cerkov|bell|колокол|landscape|пейзаж|panorama|scheme|map|план|герб|coat_of_arms)/i;

async function getJson(url, tries = 4) {
  for (let i = 0; i < tries; i++) {
    const res = await fetch(url, { headers: { 'User-Agent': UA } });
    if (res.status === 429) { await sleep(4000 + i * 4000); continue; }
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return res.json();
  }
  throw new Error('429');
}

function queries(title) {
  const clean = title.replace(/[«»"()]/g, ' ').replace(/\s+/g, ' ').trim();
  const words = clean.split(' ').filter(w => w.length > 2 && !STOP.test(w));
  const out = [clean + ' икона'];
  if (words.length) out.push(words.slice(0, 2).join(' ') + ' икона');
  return [...new Set(out)];
}

async function search(q) {
  const url = 'https://commons.wikimedia.org/w/api.php?' + new URLSearchParams({
    action: 'query', format: 'json', generator: 'search', gsrnamespace: '6',
    gsrlimit: '10', gsrsearch: q + ' filetype:bitmap'
  });
  const j = await getJson(url);
  const pages = j.query && j.query.pages ? Object.values(j.query.pages) : [];
  return pages.map(p => p.title);
}

async function info(titles) {
  if (!titles.length) return [];
  const url = 'https://commons.wikimedia.org/w/api.php?' + new URLSearchParams({
    action: 'query', format: 'json', titles: titles.join('|'),
    prop: 'imageinfo', iiprop: 'url|size|mime', iiurlwidth: '500'
  });
  const j = await getJson(url);
  const pages = j.query && j.query.pages ? Object.values(j.query.pages) : [];
  return pages.map(p => {
    const ii = p.imageinfo && p.imageinfo[0];
    return ii ? { title: p.title, w: ii.width, h: ii.height, mime: ii.mime, thumb: ii.thumburl } : null;
  }).filter(Boolean);
}

function goodTitle(t) {
  return IS_ICON.test(t) && !NOT_ICON.test(t);
}

async function find(title) {
  for (const q of queries(title)) {
    const names = (await search(q)).filter(t => /\.(jpe?g|png)$/i.test(t) && goodTitle(t)).slice(0, 8);
    const list = await info(names);
    const pick = list
      .filter(i => /^image\/(jpeg|png)$/.test(i.mime) && i.thumb && i.h >= 300 && i.h / Math.max(1, i.w) >= 1.15)
      .sort((a, b) => b.h - a.h)[0];
    if (pick) return pick;
    await sleep(1200);
  }
  return null;
}

(async () => {
  // проверяем все иконы, у которых картинка уже есть: подбор по названию надёжнее случайного
  const auto = icons.filter(i => i.img || (patch[i.id] && patch[i.id].img));
  console.log('проверяю картинок: ' + auto.length);
  let fixed = 0, kept = 0;

  for (const icon of auto) {
    try {
      const pick = await find(icon.title);
      if (!pick) { kept++; await sleep(600); continue; }
      const r = await fetch(pick.thumb, { headers: { 'User-Agent': UA } });
      if (!r.ok) continue;
      const buf = Buffer.from(await r.arrayBuffer());
      if (buf.length < 5000) continue;

      // заменяем только если картинка явно про икону
      fs.writeFileSync(path.join(IMG_DIR, icon.id + '.jpg'), buf);
      patch[icon.id].img = 'assets/icons/' + icon.id + '.jpg';
      fixed++;
      console.log('~ ' + icon.title + '  [' + pick.title.replace('File:', '').slice(0, 50) + ']');
    } catch (e) {
      console.log('ошибка: ' + icon.title + ' -> ' + String(e.message).slice(0, 40));
    }
    await sleep(700);
  }

  fs.writeFileSync(PATCH, 'window.ICON_PATCH = Object.assign(window.ICON_PATCH || {}, ' + JSON.stringify(patch) + ');\n', 'utf8');
  console.log('заменено: ' + fixed + ' | осталось как было (нет подходящей): ' + kept);
})();
