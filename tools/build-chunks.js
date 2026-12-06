/* Разбивает data/scraped2.json (или scraped.json) на чанки + манифест для ленивой загрузки.
   data/chunks/manifest.js  → window.SCRAPED_MANIFEST = [{id,title,category,chunk}]
   data/chunks/chunk-XX.js  → window.SCRAPED_CHUNKS[XX] = [полные записи]
   Запуск: node tools/build-chunks.js [chunkSize] */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SRC5 = path.join(ROOT, 'data', 'scraped5.json');
const SRC4 = path.join(ROOT, 'data', 'scraped4.json');
const SRC3 = path.join(ROOT, 'data', 'scraped3.json');
const SRC2 = path.join(ROOT, 'data', 'scraped2.json');
const SRC1 = path.join(ROOT, 'data', 'scraped.json');
const OUTDIR = path.join(ROOT, 'data', 'chunks');
const SIZE = Number(process.argv[2] || 40);

const src = [SRC5, SRC4, SRC3, SRC2, SRC1].find(function (p) { return fs.existsSync(p); });
const items = JSON.parse(fs.readFileSync(src, 'utf8'));

fs.mkdirSync(OUTDIR, { recursive: true });
for (const f of fs.readdirSync(OUTDIR)) {
  if (/^chunk-\d+\.js$/.test(f)) fs.unlinkSync(path.join(OUTDIR, f));
}

const manifest = [];
const chunks = {};
items.forEach((it, i) => {
  const chunk = Math.floor(i / SIZE) + 1;
  (chunks[chunk] = chunks[chunk] || []).push({
    id: it.id,
    title: it.title,
    category: it.category,
    tags: it.tags || [],
    source: it.source,
    sourceUrl: it.sourceUrl || '',
    verify: false,
    text: it.text || it.textRus || it.textSlav || '',
    textSlav: it.textSlav || '',
    textRus: it.textRus || ''
  });
  manifest.push({ id: it.id, title: it.title, category: it.category, chunk: chunk });
});

let dual = 0, totalBytes = 0;
Object.keys(chunks).forEach(k => {
  const body = 'window.SCRAPED_CHUNKS=window.SCRAPED_CHUNKS||{};window.SCRAPED_CHUNKS[' + k + ']=' + JSON.stringify(chunks[k]) + ';\n';
  const p = path.join(OUTDIR, 'chunk-' + String(k).padStart(2, '0') + '.js');
  fs.writeFileSync(p, body, 'utf8');
  totalBytes += fs.statSync(p).size;
  chunks[k].forEach(it => { if (it.textSlav && it.textRus) dual++; });
});

fs.writeFileSync(path.join(OUTDIR, 'manifest.js'),
  'window.SCRAPED_MANIFEST=' + JSON.stringify(manifest) + ';\n', 'utf8');

console.log('источник: ' + path.basename(src));
console.log('items: ' + items.length + ' | чанков: ' + Object.keys(chunks).length +
  ' | с двумя вариантами: ' + dual + ' | всего JS: ' + (totalBytes / 1024 / 1024).toFixed(2) + ' MB');
