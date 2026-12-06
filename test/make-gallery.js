const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const list = JSON.parse(fs.readFileSync(path.join(root, 'gifs-found.json'), 'utf8')).slice(0, 10);

const cards = list.map((g, i) => `
    <figure class="card">
      <div class="num">Вариант ${i + 1}</div>
      <img src="${g.url}" alt="GIF ${i + 1}" loading="lazy">
      <figcaption>
        <code>${Math.round(g.kb)} KB</code>
        <button type="button" data-url="${g.url}">Скопировать URL</button>
      </figcaption>
    </figure>`).join('');

const html = `<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="utf-8">
<title>GIF-фоны с храмами — 10 вариантов</title>
<style>
  body { margin:0; font-family: system-ui, sans-serif; background:#14110e; color:#efe6d7; padding:24px; }
  h1 { font-family: Georgia, serif; font-size:26px; margin:0 0 6px; }
  p.hint { color:#a89a86; margin:0 0 22px; font-size:14px; }
  .grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(300px,1fr)); gap:16px; }
  .card { margin:0; background:#1e1a15; border:1px solid #332b21; border-radius:14px; overflow:hidden; }
  .num { padding:8px 12px; font-size:13px; color:#d9a55f; border-bottom:1px solid #332b21; }
  .card img { display:block; width:100%; height:220px; object-fit:cover; background:#0d0b09; }
  figcaption { display:flex; gap:10px; align-items:center; justify-content:space-between; padding:10px 12px; font-size:12px; }
  code { color:#a89a86; }
  button { background:#a9762f; color:#fff; border:0; border-radius:8px; padding:7px 12px; cursor:pointer; font-size:12px; }
  button:hover { background:#c9a227; color:#1a1208; }
</style>
</head>
<body>
  <h1>GIF-фоны с храмами — 10 вариантов</h1>
  <p class="hint">Скажите номер — вставлю как фон hero. Источник: Giphy (поиск «church», «orthodox church»).</p>
  <div class="grid">${cards}
  </div>
  <script>
    document.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-url]');
      if (!b) return;
      navigator.clipboard.writeText(b.dataset.url).then(function () {
        var t = b.textContent; b.textContent = 'Скопировано'; setTimeout(function () { b.textContent = t; }, 1500);
      });
    });
  </script>
</body>
</html>`;

fs.writeFileSync(path.join(root, 'gifs-gallery.html'), html);
console.log('gallery: ' + list.length + ' вариантов -> gifs-gallery.html');
