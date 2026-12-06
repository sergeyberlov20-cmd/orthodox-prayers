const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');

const man = fs.readFileSync(path.join(ROOT, 'data', 'chunks', 'manifest.js'), 'utf8');
const arr = JSON.parse(man.slice(man.indexOf('=[') + 1, man.lastIndexOf(']') + 1));
const cats = {};
arr.forEach(function (x) { cats[x.category] = (cats[x.category] || 0) + 1; });
console.log('всего в манифесте: ' + arr.length);
Object.keys(cats).sort(function (a, b) { return cats[b] - cats[a]; })
  .forEach(function (k) { console.log('  ' + k + ': ' + cats[k]); });

const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'scraped5.json'), 'utf8'));
const slav = data.filter(function (x) { return x.category === 'Церковнославянский'; });
console.log('--- церковнославянских: ' + slav.length);
slav.slice(0, 5).forEach(function (x) {
  console.log('  ' + x.title + ' | ' + x.text.length + ' симв. | начало: ' + JSON.stringify(x.text.slice(0, 50)));
});
