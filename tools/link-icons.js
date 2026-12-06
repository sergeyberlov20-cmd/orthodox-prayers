/* Обратная связь: для каждой молитвы — подходящие иконы (по названию).
   Результат: data/icon-links.js  (window.ICON_FOR_PRAYER = { prayerId: [названия икон] }) */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'data', 'icon-links.js');

global.window = { ICONS: [], ICON_IMAGES: {} };
require(path.join(ROOT, 'data', 'icons.js'));
require(path.join(ROOT, 'data', 'icons-wiki.js'));
const icons = global.window.ICONS;

const manRaw = fs.readFileSync(path.join(ROOT, 'data', 'chunks', 'manifest.js'), 'utf8');
const manifest = JSON.parse(manRaw.slice(manRaw.indexOf('=[') + 1, manRaw.lastIndexOf(']') + 1));

function phraseOf(title) {
  return String(title)
    .replace(/икона|иконы|Божией Матери|Пресвятой Богородицы|Богородицы|преподобного|Спасителя/gi, '')
    .replace(/[«»"()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .filter(w => w.length > 3)
    .slice(0, 2)
    .join(' ');
}

const map = {};
let matched = 0;

icons.forEach(icon => {
  const phrase = phraseOf(icon.title);
  if (!phrase) return;
  const hit = manifest.find(p => p.title && p.title.toLowerCase().indexOf(phrase.toLowerCase()) !== -1);
  if (!hit) return;
  (map[hit.id] = map[hit.id] || []).push(icon.title);
  matched++;
});

const js = 'window.ICON_FOR_PRAYER = Object.assign(window.ICON_FOR_PRAYER || {}, ' + JSON.stringify(map) + ');\n';
fs.writeFileSync(OUT, js, 'utf8');
console.log('икон: ' + icons.length + ' | привязано к молитвам: ' + matched + ' | молитв с иконами: ' + Object.keys(map).length);
