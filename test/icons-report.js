/* Отчёт по иконам: сколько с картинкой, сколько без, битые ссылки */
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');

global.window = { ICONS: [], ICON_IMAGES: {} };
['data/icons.js', 'data/icons-auto.js', 'data/icons-patch.js'].forEach(f => {
  const p = path.join(ROOT, f);
  if (fs.existsSync(p)) require(p);
});

const icons = global.window.ICONS;
const map = global.window.ICON_IMAGES || {};
const patch = global.window.ICON_PATCH || {};

let withImg = 0, broken = 0, missing = [];
icons.forEach(i => {
  const src = i.img || map[i.id] || (patch[i.id] && patch[i.id].img);
  if (src) {
    withImg++;
    if (!fs.existsSync(path.join(ROOT, src))) { broken++; console.log('MISSING FILE: ' + src); }
  } else {
    missing.push(i.title);
  }
});

console.log('icons total: ' + icons.length);
console.log('with image: ' + withImg + ' | broken files: ' + broken + ' | without image: ' + missing.length);
console.log('without: ' + missing.slice(0, 10).join(' | '));

const dir = path.join(ROOT, 'assets', 'icons');
const files = fs.readdirSync(dir);
const size = files.reduce((a, f) => a + fs.statSync(path.join(dir, f)).size, 0);
console.log('image files: ' + files.length + ' | MB: ' + (size / 1048576).toFixed(2) +
  ' | median KB: ' + (files.map(f => fs.statSync(path.join(dir, f)).size).sort((a, b) => a - b)[Math.floor(files.length / 2)] / 1024).toFixed(0));
