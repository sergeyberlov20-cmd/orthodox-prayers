/* Исправляет картинки, на которых оказались храмы/пейзажи вместо икон.
   Список подозрительных берётся из tools/sky-check.ps1 (файлы с большим % неба).
   Запуск: node tools/fix-bad-icons.js [skyThreshold] */
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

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

const GOOD = /(икон|icona|ikon|obra|obraz|богомат|богородиц)/i;
const BAD = /(храм|hram|собор|sobor|церков|cerkov|church|temple|монаст|monast|часовн|chasovn|колокол|bell|пейзаж|landscape|панорам)/i;

async function getJson(url, tries = 3) {
  for (let i = 0; i < tries; i++) {
    const res = await fetch(url, { headers: { 'User-Agent': UA } });
    if (res.status === 429) { await sleep(5000 + i * 5000); continue; }
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return res.json();
  }
  throw new Error('429');
}

async function search(q) {
  const url = 'https://commons.wikimedia.org/w/api.php?' + new URLSearchParams({
    action: 'query', format: 'json', generator: 'search', gsrnamespace: '6',
    gsrlimit: '12', gsrsearch: q + ' filetype:bitmap'
  });
  const j = await getJson(url);
  return (j.query && j.query.pages ? Object.values(j.query.pages) : []).map(p => p.title);
}

async function info(titles) {
  if (!titles.length) return [];
  const url = 'https://commons.wikimedia.org/w/api.php?' + new URLSearchParams({
    action: 'query', format: 'json', titles: titles.join('|'),
    prop: 'imageinfo', iiprop: 'url|size|mime', iiurlwidth: '500'
  });
  const j = await getJson(url);
  return (j.query && j.query.pages ? Object.values(j.query.pages) : []).map(p => {
    const ii = p.imageinfo && p.imageinfo[0];
    return ii ? { title: p.title, w: ii.width, h: ii.height, mime: ii.mime, thumb: ii.thumburl } : null;
  }).filter(Boolean);
}

function keywords(title) {
  return title.replace(/[«»"()]/g, ' ').replace(/\s+/g, ' ')
    .split(' ').filter(w => w.length > 3 && !/^(икона|иконы|божией|матери|пресвятой|богородицы)$/i.test(w));
}

async function find(title) {
  const kw = keywords(title);
  const queries = [kw.slice(0, 2).join(' ') + ' икона', title + ' икона'];
  for (const q of [...new Set(queries)]) {
    const names = (await search(q)).filter(t => /\.(jpe?g|png)$/i.test(t) && GOOD.test(t) && !BAD.test(t)).slice(0, 10);
    const list = await info(names);
    const pick = list
      .filter(i => /^image\/(jpeg|png)$/.test(i.mime) && i.thumb && i.h >= 300 && i.h / Math.max(1, i.w) >= 1.15)
      .sort((a, b) => b.h - a.h)[0];
    if (pick) return pick;
    await sleep(1000);
  }
  return null;
}

(async () => {
  const threshold = Number(process.argv[2] || 20);
  const out = execSync('powershell -NoProfile -ExecutionPolicy Bypass -File "' + path.join(ROOT, 'tools', 'sky-check.ps1') + '"', { encoding: 'utf8' });
  const suspects = out.split(/\r?\n/)
    .map(l => /^(\S+\.jpg)\s+sky=([\d,\.]+)%/.exec(l))
    .filter(Boolean)
    .map(m => ({ file: m[1], sky: Number(m[2].replace(',', '.')) }))
    .filter(x => x.sky >= threshold);

  console.log('подозрительных картинок: ' + suspects.length);
  let fixed = 0, droppedImg = 0;

  for (const s of suspects) {
    const id = s.file.replace(/\.jpg$/, '');
    const icon = icons.find(i => i.id === id);
    if (!icon) continue;
    try {
      const pick = await find(icon.title);
      if (pick) {
        const r = await fetch(pick.thumb, { headers: { 'User-Agent': UA } });
        if (r.ok) {
          const buf = Buffer.from(await r.arrayBuffer());
          if (buf.length > 5000) {
            fs.writeFileSync(path.join(IMG_DIR, s.file), buf);
            fixed++;
            console.log('~ ' + icon.title + '  [' + pick.title.replace('File:', '').slice(0, 45) + ']');
            await sleep(700);
            continue;
          }
        }
      }
      // не нашли икону — убираем картинку, чтобы не показывать храм
      if (fs.existsSync(path.join(IMG_DIR, s.file))) fs.unlinkSync(path.join(IMG_DIR, s.file));
      delete icon.img;
      patch[id] = Object.assign(patch[id] || {}, { img: '' });
      droppedImg++;
      console.log('- без картинки: ' + icon.title);
    } catch (e) {
      console.log('ошибка: ' + icon.title + ' -> ' + String(e.message).slice(0, 40));
    }
    await sleep(800);
  }

  fs.writeFileSync(PATCH, 'window.ICON_PATCH = Object.assign(window.ICON_PATCH || {}, ' + JSON.stringify(patch) + ');\n', 'utf8');
  console.log('заменено: ' + fixed + ' | убрано картинок: ' + droppedImg);
})();
