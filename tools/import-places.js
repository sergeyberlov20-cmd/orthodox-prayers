/* Импорт православных монастырей/храмов России из Wikidata (координаты + русские названия).
   Результат: data/places-wd.js  (window.PLACES = window.PLACES.concat([...]))
   Запуск: node tools/import-places.js [limit] */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'data', 'places-wd.js');
const LIMIT = Number(process.argv[2] || 150);
const UA = 'PrayersSiteBuilder/1.0 (local project)';

const QUERY = `
SELECT ?item ?itemLabel ?coord ?desc ?adminLabel ?religionLabel WHERE {
  ?item wdt:P31/wdt:P279* wd:Q44613 .
  ?item wdt:P17 wd:Q159 .
  ?item wdt:P625 ?coord .
  OPTIONAL { ?item wdt:P131 ?admin . }
  OPTIONAL { ?item wdt:P140 ?religion . }
  OPTIONAL { ?item schema:description ?desc . FILTER(LANG(?desc) = "ru") }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "ru,en". }
}
LIMIT ${LIMIT}`;

function slug(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/[^a-zа-яё0-9\s-]/gi, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 60);
}

(async () => {
  const url = 'https://query.wikidata.org/sparql?format=json&query=' + encodeURIComponent(QUERY);
  const res = await fetch(url, { headers: { 'User-Agent': UA, 'Accept': 'application/sparql-results+json' } });
  if (!res.ok) throw new Error('HTTP ' + res.status);
  const json = await res.json();
  const rows = (json.results && json.results.bindings) || [];
  console.log('строк из Wikidata: ' + rows.length);

  const seen = Object.create(null);
  const out = [];
  const skipped = [];

  rows.forEach(function (r) {
    const label = r.itemLabel && r.itemLabel.value;
    const coord = r.coord && r.coord.value;
    if (!label || !coord) return;
    const rel = ((r.religionLabel && r.religionLabel.value) || '').toLowerCase();
    /* оставляем православные и те, где конфессия не указана */
    if (rel && rel.indexOf('православ') === -1 && rel.indexOf('orthodox') === -1) {
      skipped.push(label + ' [' + rel + ']');
      return;
    }
    /* отсекаем инославное и нехристианское по названию + записи без рус. названия */
    if (/^Q\d+$/.test(label)) { skipped.push(label + ' [нет русского названия]'); return; }
    if (/(дацан|костёл|костел|кирха|мечет|синагог|пагод|храм будд|монастырь будд)/i.test(label)) {
      skipped.push(label + ' [не православное]');
      return;
    }
    const m = /Point\(([-\d.]+)\s+([-\d.]+)\)/.exec(coord);
    if (!m) return;
    const lon = parseFloat(m[1]), lat = parseFloat(m[2]);
    if (!isFinite(lat) || !isFinite(lon)) return;
    const key = label.toLowerCase();
    if (seen[key]) return;
    seen[key] = true;

    const city = (r.adminLabel && r.adminLabel.value) || '';
    const desc = (r.desc && r.desc.value) || '';

    out.push({
      id: 'wd-' + (r.item.value.split('/').pop() || slug(label)),
      title: label,
      city: city,
      lat: Math.round(lat * 10000) / 10000,
      lon: Math.round(lon * 10000) / 10000,
      tags: ['монастырь', 'россия'],
      text: desc || 'Православный монастырь России. Точные сведения и расписание богослужений уточняйте в епархии.'
    });
  });

  const js = '/* Сгенерировано tools/import-places.js. Источник координат: Wikidata (CC0) */\n' +
    'window.PLACES = (window.PLACES || []).concat(' + JSON.stringify(out) + ');\n';
  fs.writeFileSync(OUT, js, 'utf8');
  console.log('записано мест: ' + out.length + ' → data/places-wd.js');
  out.slice(0, 8).forEach(function (p) { console.log('  ' + p.title + ' | ' + p.city + ' | ' + p.lat + ',' + p.lon); });
})();
