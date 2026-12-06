/* Удаляет из assets/icons файлы, которые нигде не используются */
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');

global.window = { ICONS: [], ICON_IMAGES: {} };
['data/icons.js', 'data/icons-auto.js', 'data/icons-patch.js'].forEach(f => {
  const p = path.join(ROOT, f);
  if (fs.existsSync(p)) require(p);
});

const used = new Set();
(global.window.ICONS || []).forEach(i => {
  const src = i.img || (global.window.ICON_IMAGES || {})[i.id] || ((global.window.ICON_PATCH || {})[i.id] || {}).img;
  if (src) used.add(path.basename(src));
});

const dir = path.join(ROOT, 'assets', 'icons');
let removed = 0, freed = 0;
for (const f of fs.readdirSync(dir)) {
  if (!used.has(f)) {
    const p = path.join(dir, f);
    freed += fs.statSync(p).size;
    fs.unlinkSync(p);
    removed++;
  }
}
console.log('removed: ' + removed + ' files, freed MB: ' + (freed / 1048576).toFixed(2) +
  ', left: ' + fs.readdirSync(dir).length);
