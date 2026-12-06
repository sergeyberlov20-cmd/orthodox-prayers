/* Импорт икон: список из ru.wikipedia (страница-список), описания из преамбул статей,
   картинки — миниатюры Wikimedia Commons. Результат: data/icons-wiki.js + assets/icons/*.jpg
   Запуск: node tools/import-icons.js [limit] */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const OUT_JS = path.join(ROOT, 'data', 'icons-wiki.js');
const IMG_DIR = path.join(ROOT, 'assets', 'icons');
const LIMIT = Number(process.argv[2] || 150);
const UA = 'PrayersSiteBuilder/1.0 (local project; personal use)';

fs.mkdirSync(IMG_DIR, { recursive: true });

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function api(params, attempt = 1) {
  const url = 'https://ru.wikipedia.org/w/api.php?' + new URLSearchParams(Object.assign({ format: 'json', formatversion: '2' }, params));
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (res.status === 429 && attempt <= 5) {
    const wait = 4000 * attempt;
    console.log('429, ждём ' + wait + ' мс');
    await sleep(wait);
    return api(params, attempt + 1);
  }
  if (!res.ok) throw new Error('HTTP ' + res.status);
  return res.json();
}

function slug(s) {
  const map = { 'а':'a','б':'b','в':'v','г':'g','д':'d','е':'e','ё':'e','ж':'zh','з':'z','и':'i','й':'y','к':'k','л':'l','м':'m','н':'n','о':'o','п':'p','р':'r','с':'s','т':'t','у':'u','ф':'f','х':'h','ц':'c','ч':'ch','ш':'sh','щ':'sch','ъ':'','ы':'y','ь':'','э':'e','ю':'yu','я':'ya' };
  return String(s).toLowerCase().split('').map(c => map[c] !== undefined ? map[c] : c).join('')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
}

function cleanExtract(text) {
  let t = String(text || '').replace(/\s+/g, ' ').trim();
  t = t.replace(/\([^)]{0,40}\)\s*/g, ' '); /* убрать мелкие уточнения в скобках */
  const sentences = t.split(/(?<=[.!?])\s+/).filter(s => s.length > 25);
  t = sentences.slice(0, 3).join(' ');
  if (t.length > 420) t = t.slice(0, 400).replace(/\s+\S*$/, '') + '…';
  return t.trim();
}

async function getList() {
  const titles = new Set();
  const queries = [
    'икона Божией Матери', 'чудотворная икона Богородицы', 'икона Спасителя', 'икона Николы',
    'икона Богоматери', 'образ Богородицы', 'местночтимая икона', 'икона святителя',
    'икона преподобного', 'русская икона', 'икона праздника', 'икона мученика'
  ];
  for (const q of queries) {
    try {
      const j = await api({ action: 'query', list: 'search', srsearch: q, srnamespace: '0', srlimit: '500' });
      (j.query.search || []).forEach(s => {
        const t = s.title;
        if (/значени|Список|Категория|\(икона\)/i.test(t)) return;
        if (!/икон|Спас|Троиц/i.test(t)) return;
        titles.add(t);
      });
      console.log(q + ' -> всего ' + titles.size);
    } catch (e) { console.log(q + ' -> ошибка ' + e.message.slice(0, 60)); }
    await sleep(300);
  }
  return Array.from(titles);
}

function guessType(title) {
  if (/Спас|Христ|Троиц|Боголюбск/i.test(title)) return 'Спасителя';
  if (/Праздн|Рождеств|Введени|Сретени|Преображ|Успени|Воздвиж|Богоявлен|Вход|Вознесен|Пятидесятниц/i.test(title)) return 'Праздничные';
  return 'Богородичные';
}

(async () => {
  const all = await getList();
  const curated = (() => {
    try {
      global.window = {};
      require(path.join(ROOT, 'data', 'icons.js'));
      return Array.isArray(global.window.ICONS) ? global.window.ICONS : [];
    } catch (e) { return []; }
  })();
  const used = new Set(curated.map(c => c.title.toLowerCase()));
  console.log('уже есть: ' + curated.length);

  const items = [];
  const batchSize = 8;

  function writePartial() {
    const js = '/* Сгенерировано tools/import-icons.js. Источник: ru.wikipedia (CC BY-SA), изображения — Wikimedia Commons */\n' +
      'window.ICONS = (window.ICONS || []).concat(' + JSON.stringify(items) + ');\n' +
      'window.ICON_IMAGES = Object.assign(window.ICON_IMAGES || {}, ' + JSON.stringify(curatedImgsFinal) + ');\n';
    fs.writeFileSync(OUT_JS, js, 'utf8');
  }
  const curatedImgsFinal = {};

  for (let i = 0; i < all.length && items.length < LIMIT; i += batchSize) {
    const batch = all.slice(i, i + batchSize).filter(t => !used.has(t.toLowerCase()));
    if (!batch.length) continue;
    try {
      const j = await api({
        action: 'query', titles: batch.join('|'), redirects: '1',
        prop: 'extracts|pageimages', exintro: '1', explaintext: '1',
        piprop: 'thumbnail|name', pithumbsize: '420'
      });
      for (const p of (j.query.pages || [])) {
        if (!p.extract || p.extract.length < 80) continue;
        const title = p.title;
        if (/\(|неоднознач/i.test(title)) continue;
        const id = 'wi-' + slug(title);
        const item = {
          id: id,
          title: title,
          type: guessType(title),
          feast: '—',
          tags: ['икона'],
          text: cleanExtract(p.extract),
          img: '',
          credit: p.pageimage ? 'Wikimedia Commons: ' + p.pageimage : ''
        };

        if (p.thumbnail && p.thumbnail.source) {
          const file = path.join(IMG_DIR, id + '.jpg');
          try {
            const r = await fetch(p.thumbnail.source, { headers: { 'User-Agent': UA } });
            if (r.ok) {
              const buf = Buffer.from(await r.arrayBuffer());
              if (buf.length > 3000) {
                fs.writeFileSync(file, buf);
                item.img = 'assets/icons/' + id + '.jpg';
              }
            }
          } catch (e) { }
        }

        items.push(item);
        if (items.length >= LIMIT) break;
      }
      console.log('обработано: ' + items.length + ' из ' + all.length);
      writePartial();
    } catch (e) {
      console.log('batch error: ' + e.message.slice(0, 80));
    }
    await sleep(400);
  }

  /* картинки для моих 20 икон */
  for (const c of curated) {
    try {
      const j = await api({ action: 'query', titles: c.title, prop: 'pageimages', piprop: 'thumbnail|name', pithumbsize: '420', redirects: '1' });
      const p = (j.query.pages || [])[0];
      if (p && p.thumbnail && p.thumbnail.source) {
        const file = path.join(IMG_DIR, c.id + '.jpg');
        const r = await fetch(p.thumbnail.source, { headers: { 'User-Agent': UA } });
        if (r.ok) {
          const buf = Buffer.from(await r.arrayBuffer());
          if (buf.length > 3000) {
            fs.writeFileSync(file, buf);
            curatedImgsFinal[c.id] = 'assets/icons/' + c.id + '.jpg';
          }
        }
      }
    } catch (e) { }
    await sleep(200);
  }
  console.log('картинок для моих икон: ' + Object.keys(curatedImgsFinal).length);
  writePartial();
  const withImg = items.filter(i => i.img).length;
  console.log('DONE: добавлено ' + items.length + ', с картинками: ' + withImg);
})();
