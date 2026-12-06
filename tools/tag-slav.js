/* Отчёт по «церковнославянским» страницам в базе + перекатегоризация.
   Вход: data/scraped3.json → выход: data/scraped4.json */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'data', 'scraped3.json');
const OUT = path.join(ROOT, 'data', 'scraped4.json');

const RE = /(cerkovnoslav|slavjansk|slavyansk|staroslav)/i;
const items = JSON.parse(fs.readFileSync(SRC, 'utf8'));

/* чистка церковнославянского: убираем титла/лигатуры и служебную «шапку» */
function cleanSlav(text) {
  let t = String(text || '');
  t = t.replace(/[\u0300-\u036F\u0483-\u0489\u1DC0-\u1DFF\u2DE0-\u2DFF\uA66F\uA67C-\uA67D\uA670-\uA67D\uFE20-\uFE2F]/g, '');
  t = t.replace(/[\u00AD\u200B-\u200F\uFEFF]/g, '');
  const lines = t.split('\n').map(function (l) { return l.replace(/[ \t\u00a0]+/g, ' ').trim(); });
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (!l) continue;
    if (out.length < 3 && /шрифт|церковнославянск|молитвослов/i.test(l) && l.length < 90) continue;
    out.push(l);
  }
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

const slav = items.filter(function (it) {
  return RE.test(it.id || '') || RE.test(it.sourceUrl || '') || /церковнославянск/i.test(it.title || '');
});

console.log('всего в базе: ' + items.length);
console.log('церковнославянских страниц найдено: ' + slav.length);
slav.forEach(function (it) { console.log('  [' + it.category + '] ' + it.title + ' → ' + (it.id || '')); });

const out = items.map(function (it) {
  const isSlav = RE.test(it.id || '') || RE.test(it.sourceUrl || '') || /церковнославянск/i.test(it.title || '');
  if (!isSlav) return it;
  const text = cleanSlav(it.text || it.textSlav || '');
  return Object.assign({}, it, {
    category: 'Церковнославянский',
    tags: ['цсл', 'церковнославянский'],
    text: text,
    textSlav: text,
    textRus: ''
  });
});

fs.writeFileSync(OUT, JSON.stringify(out, null, 1), 'utf8');
console.log('записано: ' + out.length + ' → data/scraped4.json');
