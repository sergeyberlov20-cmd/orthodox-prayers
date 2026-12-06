/* Фильтр инославного контента: сильные термины — в заголовке и тексте, мягкие — только в заголовке.
   Вход: data/scraped2.json → выход: data/scraped3.json + отчёт. */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'data', 'scraped2.json');
const OUT = path.join(ROOT, 'data', 'scraped3.json');

/* явные маркеры католической/протестантской практики — ищем везде */
const STRONG = [
  'франциск ассизск', 'франциска ассизск', 'розарий', 'розария', 'игнатий лойола',
  'фома аквинск', 'бенедикт нурсийск', 'мать тереза', 'тереза калькуттск',
  'свидетелей иеговы', 'свидетели иеговы', 'месса', 'мессы', 'конфирмация',
  'лютеранск', 'кальвинизм', 'англиканск', 'баптистск', 'адвентист', 'пятидесятническ'
];

/* конфессиональные слова — только если они в самом названии страницы */
const TITLE_ONLY = [
  'католич', 'протестант', 'иезуит', 'ватикан', 'папа римск', 'папск',
  'доминиканск', 'францисканск', 'униатск'
];

const items = JSON.parse(fs.readFileSync(SRC, 'utf8'));
const kept = [];
const removed = [];

items.forEach(function (it) {
  const title = String(it.title || '').toLowerCase();
  const body = String(it.text || '').slice(0, 1500).toLowerCase();
  let hit = STRONG.find(function (b) { return title.indexOf(b) >= 0 || body.indexOf(b) >= 0; });
  if (!hit) hit = TITLE_ONLY.find(function (b) { return title.indexOf(b) >= 0; });
  if (hit) removed.push({ hit: hit, title: it.title });
  else kept.push(it);
});

fs.writeFileSync(OUT, JSON.stringify(kept, null, 1), 'utf8');
console.log('всего: ' + items.length + ' | оставлено: ' + kept.length + ' | убрано: ' + removed.length);
removed.forEach(function (r) { console.log('  [' + r.hit + '] ' + r.title); });
