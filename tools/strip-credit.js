/* Снимает поля credit и внешние упоминания из data/icons-auto.js */
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const FILE = path.join(ROOT, 'data', 'icons-auto.js');

global.window = { ICONS: [], ICON_IMAGES: {} };
require(path.join(ROOT, 'data', 'icons.js'));
require(path.join(ROOT, 'data', 'icons-auto.js'));

const wiki = global.window.ICONS.slice(20).map(i => {
  const copy = Object.assign({}, i);
  delete copy.credit;
  return copy;
});

const js = 'window.ICONS = (window.ICONS || []).concat(' + JSON.stringify(wiki) + ');\n';
fs.writeFileSync(FILE, js, 'utf8');
console.log('перезаписано икон: ' + wiki.length + ' (без credit)');
