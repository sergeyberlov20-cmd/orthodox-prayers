/* Проверки базы: «только православное» + наличие двух языковых вариантов. */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'data', 'scraped2.json');
const items = JSON.parse(fs.readFileSync(SRC, 'utf8'));

const BAD = ['месс', 'розари', 'пастор', 'конфирмац', 'лютеран', 'кальвин', 'англикан',
  'католич', 'иезуит', 'униат', 'протестант', 'баптист', 'адвент', 'пятидесятник', 'свидетел'];

let hits = [];
items.forEach(function (it) {
  const hay = (it.title + ' ' + String(it.text || '').slice(0, 400)).toLowerCase();
  BAD.forEach(function (b) { if (hay.indexOf(b) >= 0) hits.push(b + ' :: ' + it.title); });
});
const uniq = [...new Set(hits)];

console.log('=== проверка «только православное» ===');
console.log('проверено записей: ' + items.length);
console.log('подозрительных: ' + uniq.length);
uniq.slice(0, 12).forEach(function (h) { console.log('  ' + h); });

const dual = items.filter(function (x) { return x.textSlav && x.textRus; });
console.log('=== варианты языков ===');
console.log('с двумя вариантами (ЦСЛ+РСЛ): ' + dual.length);
dual.slice(0, 8).forEach(function (x) { console.log('  ' + x.id + ' | ' + x.title); });

const cats = {};
items.forEach(function (it) { cats[it.category] = (cats[it.category] || 0) + 1; });
console.log('=== категории ===');
Object.keys(cats).sort(function (a, b) { return cats[b] - cats[a]; })
  .forEach(function (k) { console.log('  ' + k + ': ' + cats[k]); });
