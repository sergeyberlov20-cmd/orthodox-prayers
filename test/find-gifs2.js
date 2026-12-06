const fs = require('fs');

const QUERIES = [
  'church filetype:gif',
  'orthodox church filetype:gif',
  'monastery filetype:gif',
  'храм filetype:gif'
];

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) PrayersSiteBuilder/1.0 (local project; contact: local)';
const sleep = ms => new Promise(r => setTimeout(r, ms));

const API = 'https://commons.wikimedia.org/w/api.php';

async function search(q, limit = 40) {
  const url = API + '?action=query&format=json&generator=search'
    + '&gsrsearch=' + encodeURIComponent(q)
    + '&gsrnamespace=6&gsrlimit=' + limit
    + '&prop=imageinfo&iiprop=url|size|mime';
  const r = await fetch(url, { headers: { 'User-Agent': UA, 'Accept': 'application/json' } });
  const j = await r.json();
  const pages = j && j.query && j.query.pages ? Object.values(j.query.pages) : [];
  return pages
    .map(p => (p.imageinfo && p.imageinfo[0]) ? { title: p.title, ...p.imageinfo[0] } : null)
    .filter(Boolean);
}

(async () => {
  const found = new Map();
  for (const q of QUERIES) {
    try {
      const items = await search(q);
      let added = 0;
      items.forEach(it => {
        const isGif = (it.mime === 'image/gif') || /\.gif$/i.test(it.url);
        if (!isGif) return;
        if (it.width < 400) return;
        if (it.size > 12 * 1024 * 1024) return;
        if (!found.has(it.url)) { found.set(it.url, it); added++; }
      });
      console.log(q + ' -> ' + items.length + ' (new ' + added + ', total ' + found.size + ')');
      if (added === 0 && items.length) {
        items.slice(0, 3).forEach(it => console.log('      debug: ' + it.mime + ' | ' + it.width + 'px | ' + it.title));
      }
      await sleep(1600);
    } catch (e) {
      console.log(q + ' -> ERROR ' + e.message.slice(0, 90));
    }
  }

  const list = Array.from(found.values())
    .sort((a, b) => (b.width * b.height) - (a.width * a.height))
    .slice(0, 20);

  fs.writeFileSync('gifs-found.json', JSON.stringify(list, null, 2));
  console.log('--- кандидаты (' + list.length + ') ---');
  list.forEach((it, i) => {
    console.log((i + 1) + '. ' + it.url);
    console.log('   ' + it.width + 'x' + it.height + ' | ' + (it.size / 1024 / 1024).toFixed(2) + ' MB | ' + it.title);
  });
})();
