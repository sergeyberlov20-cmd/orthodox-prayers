/* Импортёр v2: тянет молитвы с azbyka.ru/molitvoslov и вытаскивает ОБА варианта текста
   (церковнославянский и русский), если они есть на странице.
   Запуск: node tools/import-azbyka2.js --limit 1500 --delay 100 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const STATE = path.join(ROOT, 'data', '_scraped2-state.json');
const OUT_JSON = path.join(ROOT, 'data', 'scraped2.json');
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36';

const argv = process.argv.slice(2);
const getArg = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 && argv[i + 1] ? Number(argv[i + 1]) : d; };
const LIMIT = getArg('limit', 1500);
const DELAY = getArg('delay', 100);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const readJson = (p, d) => { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch (e) { return d; } };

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
  /^Слушать молитву/i, /^\d{1,2}:\d{2}$/, /^Поделиться/i, /^Азбука веры/i,
  /^Комментарии/i, /^Читайте также/i, /^Смотрите также/i, /^Другие молитвы/i,
  /^Похожие/i, /^Источник/i, /^©/i, /^Пожертвовать/i, /^Вход/i, /^Главная/i,
  /^Аудио:?$/i, /^Видео:?$/i, /^Подпишитесь/i, /^Реклама/i, /^Тропарь,/i, /^Кондак,/i
];

function toLines(raw) {
  return clean(raw).split('\n').map(l => l.replace(/[ \t\u00a0]+/g, ' ').trim()).filter(Boolean);
}

function tidy(lines) {
  const out = [];
  for (const line of lines) {
    if (line.length < 2 && !/[А-Яа-яЁё]/.test(line)) continue;
    if (DROP.some(re => re.test(line))) continue;
    out.push(line);
  }
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

const RE_SLAV = /на\s+церковнославянск/i;
const RE_RUS = /на\s+русск/i;

/* Возвращает { slav, rus } — либо один общий текст в rus при отсутствии разметки */
function extractVariants(bodyHtml) {
  const lines = toLines(bodyHtml);
  let iSlav = -1, iRus = -1;
  for (let i = 0; i < lines.length; i++) {
    if (iSlav < 0 && RE_SLAV.test(lines[i])) iSlav = i;
    else if (iRus < 0 && RE_RUS.test(lines[i])) iRus = i;
  }
  if (iSlav >= 0 && iRus > iSlav) {
    return { slav: tidy(lines.slice(iSlav + 1, iRus)), rus: tidy(lines.slice(iRus + 1)) };
  }
  if (iSlav >= 0) return { slav: tidy(lines.slice(iSlav + 1)), rus: '' };
  if (iRus >= 0) return { slav: '', rus: tidy(lines.slice(iRus + 1)) };
  return { slav: '', rus: tidy(lines) };
}

module.exports = { extractVariants, clean };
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

async function getPage(url) {
  const res = await fetch(url, { headers: { 'User-Agent': UA, 'Accept-Language': 'ru' } });
  if (!res.ok) throw new Error('HTTP ' + res.status);
  const html = await res.text();
  const h1 = (html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i) || [, ''])[1];
  const title = clean(h1).replace(/\s+/g, ' ').trim();
  const art = html.match(/<article[\s\S]*?<\/article>/i) || html.match(/<main[\s\S]*?<\/main>/i) || [html];
  return { title, variants: extractVariants(art[0]) };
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

(async () => {
  console.log('state: ' + state.items.length + ' items | done: ' + Object.keys(state.done).length);
  const urls = await listUrls();
  console.log('sitemap urls: ' + urls.length);

  const titles = new Set(state.items.map(it => it.title.toLowerCase().replace(/\s+/g, ' ')));
  let processed = 0;

  for (const url of urls) {
    if (processed >= LIMIT) break;
    const slug = url.split('/').pop().replace(/\.html$/, '');
    if (state.done[slug]) continue;
    processed++;
    try {
      const p = await getPage(url);
      const rus = p.variants.rus, slav = p.variants.slav;
      const main = (rus && rus.length >= 150) ? rus : slav;
      if (!p.title || !main || main.length < 150) throw new Error('short');
      const norm = p.title.toLowerCase().replace(/\s+/g, ' ');
      if (titles.has(norm)) {
        state.done[slug] = 'dup';
      } else {
        titles.add(norm);
        state.items.push({
          id: 'azb-' + slug,
          title: p.title,
          category: pickCategory(slug, p.title),
          tags: [],
          source: 'azbyka.ru/molitvoslov',
          sourceUrl: url,
          verify: false,
          text: main,
          textSlav: slav || '',
          textRus: rus || ''
        });
        state.done[slug] = 'ok';
      }
    } catch (e) {
      state.failed.push({ url, err: String(e.message || e) });
      state.done[slug] = 'fail';
    }
    if (processed % 50 === 0) {
      fs.writeFileSync(STATE, JSON.stringify(state), 'utf8');
      const dual = state.items.filter(i => i.textSlav && i.textRus).length;
      console.log('  ... ' + state.items.length + ' items | оба варианта: ' + dual + ' (' + processed + ' this run)');
    }
    await sleep(DELAY);
  }

  fs.writeFileSync(STATE, JSON.stringify(state), 'utf8');
  fs.writeFileSync(OUT_JSON, JSON.stringify(state.items, null, 1), 'utf8');
  const dual = state.items.filter(i => i.textSlav && i.textRus).length;
  console.log('DONE: items=' + state.items.length + ' | оба варианта: ' + dual + ' | failed=' + state.failed.length);
})();

