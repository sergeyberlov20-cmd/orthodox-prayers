const fs = require('fs');

const PAGES = [
  'https://giphy.com/search/church',
  'https://giphy.com/search/orthodox-church',
  'https://tenor.com/search/church-gifs',
  'https://tenor.com/search/orthodox-gifs',
  'https://gifer.com/en/search/church',
  'https://gifer.com/en/search/temple'
];

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36';
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function getHtml(url) {
  const r = await fetch(url, { headers: { 'User-Agent': UA, 'Accept': 'text/html,application/xhtml+xml' } });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return await r.text();
}

function extractGifs(html) {
  const out = new Set();
  const re = /https?:\\?\/\\?\/[^\s"'\\<>]+?\.gif/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    let u = m[0].replace(/\\\//g, '/');
    if (/\.gif$/i.test(u)) out.add(u);
  }
  return Array.from(out);
}

async function head(url) {
  try {
    const r = await fetch(url, { method: 'HEAD', headers: { 'User-Agent': UA }, redirect: 'follow' });
    const type = r.headers.get('content-type') || '';
    const len = Number(r.headers.get('content-length') || 0);
    return { ok: r.ok, type, len };
  } catch (e) {
    return { ok: false, type: '', len: 0 };
  }
}

(async () => {
  const all = new Set();
  for (const p of PAGES) {
    try {
      const html = await getHtml(p);
      const gifs = extractGifs(html);
      gifs.forEach(g => all.add(g));
      console.log(p + ' -> ' + gifs.length + ' gif, total ' + all.size);
    } catch (e) {
      console.log(p + ' -> ERROR ' + e.message.slice(0, 70));
    }
    await sleep(1200);
  }

  const list = Array.from(all).filter(u => !/avatar|profile|emoji/i.test(u));
  console.log('--- проверка HTTP (' + list.length + ') ---');
  const good = [];
  for (const u of list.slice(0, 40)) {
    const h = await head(u);
    if (h.ok && /image\/gif/i.test(h.type) && h.len > 50000 && h.len < 12 * 1024 * 1024) {
      good.push({ url: u, kb: Math.round(h.len / 1024) });
    }
    await sleep(300);
    if (good.length >= 15) break;
  }

  fs.writeFileSync('gifs-found.json', JSON.stringify(good, null, 2));
  good.forEach((g, i) => console.log((i + 1) + '. ' + g.url + '  (' + g.kb + ' KB)'));
  if (!good.length) console.log('не найдено — нужен другой источник');
})();
