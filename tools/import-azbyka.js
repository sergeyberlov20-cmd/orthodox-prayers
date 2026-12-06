/* Импортёр молитв с azbyka.ru/molitvoslov (канонические православные тексты).
   Запуск: node tools/import-azbyka.js --limit 400 --delay 150
   Состояние: data/_scraped-state.json → результат: data/scraped.json + data/scraped.js */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const STATE = path.join(ROOT, 'data', '_scraped-state.json');
const OUT_JSON = path.join(ROOT, 'data', 'scraped.json');
const OUT_JS = path.join(ROOT, 'data', 'scraped.js');
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36';

const argv = process.argv.slice(2);
const getArg = (name, def) => {
  const i = argv.indexOf('--' + name);
  return i >= 0 && argv[i + 1] ? Number(argv[i + 1]) : def;
};
const LIMIT = getArg('limit', 400);
const DELAY = getArg('delay', 150);
const sleep = ms => new Promise(r => setTimeout(r, ms));

function readJson(p, def) {
  try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch (e) { return def; }
}

const state = readJson(STATE, { done: {}, items: [], failed: [] });

function clean(html) {
  let s = html;
  s = s.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ');
  s = s.replace(/<br\s*\/?>/gi, '\n');
  s = s.replace(/<\/(p|div|h[1-6]|li|tr|blockquote)>/gi, '\n');
  s = s.replace(/<\/?(span|b|i|em|strong|a|sup|sub|small|u|font|abbr)[^>]*>/gi, '');
  s = s.replace(/<[^>]+>/g, ' ');
  s = s.replace(/&nbsp;/g, ' ').replace(/&laquo;/g, '\u00ab').replace(/&raquo;/g, '\u00bb')
       .replace(/&mdash;/g, '\u2014').replace(/&ndash;/g, '\u2013').replace(/&quot;/g, '"')
       .replace(/&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>')
       .replace(/&[a-z]+;/gi, ' ');
  s = s.replace(/[\u0300-\u036F\u0483-\u0489\u1DC0-\u1DFF]/g, '');
  return s;
}

const DROP = [
  /^Слушать молитву/i, /^\d{1,2}:\d{2}$/, /^Текст молитвы/i, /^на церковнославянском/i,
  /^на русском языке/i, /^Поделиться/i, /^Азбука веры/i, /^Молитвослов$/i,
  /^Комментарии/i, /^Читайте также/i, /^Смотрите также/i, /^Другие молитвы/i,
  /^Похожие/i, /^Источник/i, /^©/i, /^Пожертвовать/i, /^Вход/i, /^Главная/i,
  /^Аудио:?$/i, /^Видео:?$/i, /^Подпишитесь/i, /^Реклама/i
];

function normalizeText(raw, title) {
  const lines = clean(raw).split('\n').map(l => l.replace(/[ \t\u00a0]+/g, ' ').trim());
  const tNorm = (title || '').toLowerCase().replace(/\s+/g, ' ');
  const out = [];
  let head = 0;
  for (const line of lines) {
    if (!line) continue;
    if (line.length < 2 && !/[А-Яа-яЁё]/.test(line)) continue;
    if (DROP.some(re => re.test(line))) continue;
    if (head < 4 && tNorm && line.toLowerCase().replace(/\s+/g, ' ') === tNorm) { head++; continue; }
    if (head < 4 && out.length === 0 && line.length < 40 && !/[.!?;:]$/.test(line)) { head++; continue; }
    out.push(line);
  }
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

function pickCategory(slug, title) {
  const s = (slug + ' ' + title).toLowerCase();
  if (/akafist/.test(s)) return 'Акафисты';
  if (/tropar|kondak/.test(s)) return 'Тропари и кондаки';
  if (/psalom|psaltir/.test(s)) return 'Псалмы';
  if (/pricast|pricashchen/.test(s)) return 'Перед причастием';
  if (/usopsh|upokoen|pominal/.test(s)) return 'О усопших';
  if (/zdravi|bolyashch|iscelen/.test(s)) return 'О здравии';
  if (/bogorodic|presvjatoj|presvyatoy/.test(s)) return 'Богородице';
  if (/svjatomu|svyatomu|svjatitel|prpodobn|muchenik/.test(s)) return 'Святым';
  if (/utren/.test(s)) return 'Утренние';
  if (/vechern|na-son/.test(s)) return 'Вечерние';
  if (/blagodarstv/.test(s)) return 'Благодарственные';
  if (/prazdnik|rozhdestv|pasha|pashal|kreshchen|preobrazhen|uspen|sretenie|vozdvizhen|vvedenie|blagoveshchen/.test(s)) return 'Праздники';
  return 'Молитвы';
}
async function getText(url) {
  const res = await fetch(url, { headers: { 'User-Agent': UA, 'Accept-Language': 'ru' } });
  if (!res.ok) throw new Error('HTTP ' + res.status);
  const html = await res.text();
  const h1 = (html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i) || [, ''])[1];
  const title = clean(h1).replace(/\s+/g, ' ').trim();
  const art = html.match(/<article[\s\S]*?<\/article>/i);
  const body = art ? art[0] : (html.match(/<main[\s\S]*?<\/main>/i) || [html])[0];
  return { title, text: normalizeText(body, title) };
}

async function listUrls() {
  const urls = [];
  for (const n of [1, 2]) {
    const res = await fetch('https://azbyka.ru/molitvoslov/post-sitemap' + n + '.xml', { headers: { 'User-Agent': UA } });
    const xml = await res.text();
    [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(x => x[1])
      .filter(u => /\/molitvoslov\/[^/]+\.html$/.test(u))
      .forEach(u => urls.push(u));
  }
  return urls;
}

function writeOutput() {
  fs.writeFileSync(OUT_JSON, JSON.stringify(state.items, null, 1), 'utf8');
  const js = '/* Сгенерировано tools/import-azbyka.js. Источник: azbyka.ru/molitvoslov */\n' +
    'window.PRAYERS = (window.PRAYERS || []).concat(' + JSON.stringify(state.items) + ');\n';
  fs.writeFileSync(OUT_JS, js, 'utf8');
  return state.items.length;
}

(async () => {
  console.log('state: ' + state.items.length + ' items, ' + Object.keys(state.done).length + ' done');
  const urls = await listUrls();
  console.log('sitemap urls: ' + urls.length);

  let processed = 0;
  const titles = new Set(state.items.map(it => it.title.toLowerCase().replace(/\s+/g, ' ')));

  for (const url of urls) {
    if (processed >= LIMIT) break;
    const slug = url.split('/').pop().replace(/\.html$/, '');
    if (state.done[slug]) continue;
    processed++;
    try {
      const r = await getText(url);
      if (!r.title || r.text.length < 150) throw new Error('short (' + r.text.length + ')');
      const norm = r.title.toLowerCase().replace(/\s+/g, ' ');
      if (titles.has(norm)) {
        state.done[slug] = 'dup';
      } else {
        titles.add(norm);
        state.items.push({
          id: 'azb-' + slug,
          title: r.title,
          category: pickCategory(slug, r.title),
          tags: [],
          source: 'azbyka.ru/molitvoslov',
          sourceUrl: url,
          verify: false,
          text: r.text
        });
        state.done[slug] = 'ok';
      }
    } catch (e) {
      state.failed.push({ url: url, err: String(e.message || e) });
      state.done[slug] = 'fail';
    }
    if (processed % 20 === 0) {
      fs.writeFileSync(STATE, JSON.stringify(state), 'utf8');
      console.log('  ... ' + state.items.length + ' items (' + processed + ' this run)');
    }
    await sleep(DELAY);
  }

  fs.writeFileSync(STATE, JSON.stringify(state), 'utf8');
  const n = writeOutput();
  console.log('DONE: items=' + n + ' | failed=' + state.failed.length);
})();
