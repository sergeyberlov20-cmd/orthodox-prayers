/* Сборка data/scraped.js из data/scraped.json с ограничением длины текста.
   Полные тексты остаются в scraped.json (для серверного режима). */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'data', 'scraped.json');
const OUT = path.join(ROOT, 'data', 'scraped.js');
const CAP = Number(process.argv[2] || 6000);

const items = JSON.parse(fs.readFileSync(SRC, 'utf8'));
let truncated = 0;

const out = items.map(function (it) {
  let text = it.text || '';
  if (text.length > CAP) {
    text = text.slice(0, CAP).replace(/\s+\S*$/, '') + '\n\n[…текст сокращён; полный текст — в data/scraped.json]';
    truncated++;
  }
  return {
    id: it.id,
    title: it.title,
    category: it.category,
    tags: it.tags || [],
    source: it.source,
    sourceUrl: it.sourceUrl,
    verify: false,
    text: text
  };
});

const js = '/* Сгенерировано tools/build-scraped-js.js. Источник текстов: azbyka.ru/molitvoslov */\n' +
  'window.PRAYERS = (window.PRAYERS || []).concat(' + JSON.stringify(out) + ');\n';
fs.writeFileSync(OUT, js, 'utf8');

console.log('items: ' + out.length + ' | сокращено: ' + truncated + ' | размер: ' + (fs.statSync(OUT).size / 1024 / 1024).toFixed(2) + ' MB');
