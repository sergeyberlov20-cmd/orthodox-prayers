/* Чистка текстов: вырезает соцкнопки/навигацию в конце, удаляет записи-«оглавления».
   Вход: data/scraped4.json → выход: data/scraped5.json */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'data', 'scraped4.json');
const OUT = path.join(ROOT, 'data', 'scraped5.json');

const JUNK = [/Vk·Tg·Max/i, /^Vk\b/i, /^Поделиться/i, /^Пожертвовать/i, /^Азбука веры/i,
  /^Подпишитесь/i, /^Реклама/i, /^Вверх$/i, /^Наверх$/i];

function cleanText(text) {
  const lines = String(text || '').split('\n').map(function (l) { return l.replace(/[ \t\u00a0]+/g, ' ').trim(); });
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (!l) continue;
    if (JUNK.some(function (re) { return re.test(l); })) continue;
    out.push(l);
  }
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

function isTocOnly(text) {
  const t = String(text || '');
  return t.indexOf('Ин канон') >= 0 && t.length < 900;
}

const items = JSON.parse(fs.readFileSync(SRC, 'utf8'));
const kept = [];
let cleaned = 0;
let dropped = 0;

items.forEach(function (it) {
  const t = cleanText(it.text);
  if (isTocOnly(t) || t.length < 60) { dropped++; return; }
  if (t !== it.text) cleaned++;
  const patch = { text: t };
  if (it.textRus) patch.textRus = cleanText(it.textRus);
  if (it.textSlav) patch.textSlav = cleanText(it.textSlav);
  kept.push(Object.assign({}, it, patch));
});

fs.writeFileSync(OUT, JSON.stringify(kept, null, 1), 'utf8');
console.log('всего: ' + items.length + ' | очищено: ' + cleaned + ' | удалено (оглавления/пустое): ' + dropped + ' | осталось: ' + kept.length);
const withJunk = kept.filter(function (it) { return /Vk·Tg·Max/i.test(it.text); }).length;
console.log('записей с остатками соцкнопок: ' + withJunk);
