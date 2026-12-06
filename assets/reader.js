(function () {
  'use strict';

  var APP = window.__prayersApp;
  if (!APP) return;
  var state = APP.state;

  var el = {
    list: document.getElementById('list'),
    favorites: document.getElementById('favorites'),
    favSection: document.getElementById('favorites-section'),
    count: document.getElementById('count'),
    total: document.getElementById('total'),
    empty: document.getElementById('empty'),
    search: document.getElementById('search'),
    categories: document.getElementById('categories'),
    reader: document.getElementById('reader'),
    readerTitle: document.getElementById('reader-title'),
    readerMeta: document.getElementById('reader-meta'),
    readerText: document.getElementById('reader-text'),
    readerWarn: document.getElementById('reader-warning'),
    langRus: document.getElementById('lang-rus'),
    langSlav: document.getElementById('lang-slav'),
    favBtn: document.querySelector('[data-action="fav"]')
  };

  function save(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function pickText(it) {
    if (state.lang === 'slav' && it.textSlav) return it.textSlav;
    return it.textRus || it.text || it.textSlav || '';
  }
  function dual(it) { return !!(it.textSlav && it.textRus); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  var CSS = ':root{--bg:#fbf6ee;--panel:#fffdf8;--text:#2b2118;--muted:#7a6a57;--accent:#a9762f;--border:#e6d9c3}' +
    '@media (prefers-color-scheme:dark){:root{--bg:#14110e;--panel:#1e1a15;--text:#efe6d7;--muted:#a89a86;--accent:#d9a55f;--border:#332b21}}' +
    'body{margin:0;padding:26px 30px 44px;background:var(--bg);color:var(--text);font-family:Georgia,"PT Serif",serif;line-height:1.75}' +
    'h1{font-size:23px;margin:0 0 6px;line-height:1.25}.meta{color:var(--muted);font-size:13px;margin:0 0 8px}' +
    '.warn{color:#a2441f;font-style:italic;font-size:13px}.bar{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0 16px;align-items:center}' +
    'button{font:inherit;font-size:13px;padding:7px 12px;border-radius:9px;border:1px solid var(--border);background:var(--panel);color:inherit;cursor:pointer}' +
    'button:hover{border-color:var(--accent)}button.active{background:var(--accent);border-color:var(--accent);color:#fff}' +
    'pre{white-space:pre-wrap;word-wrap:break-word;font:inherit;font-size:17px;margin:0}' +
    '.src{margin-top:22px;font-size:12px;color:var(--muted)}a{color:var(--accent)}' +
    '@media print{.bar{display:none}body{padding:0;background:#fff;color:#000}pre{font-size:13pt}}';

  var JS = 'var SLV=__SLV__,RUS=__RUS__;' +
    'document.getElementById("pr").onclick=function(){window.print()};' +
    'document.getElementById("cl").onclick=function(){window.close()};' +
    'document.getElementById("cp").onclick=function(){var t=document.getElementById("txt").textContent;' +
    'if(navigator.clipboard)navigator.clipboard.writeText(t);else{var a=document.createElement("textarea");a.value=t;document.body.appendChild(a);a.select();document.execCommand("copy");a.remove();}' +
    'this.textContent="Скопировано";var b=this;setTimeout(function(){b.textContent="Копировать"},1500)};' +
    'var bs=document.querySelectorAll("[data-lang]");for(var i=0;i<bs.length;i++){bs[i].onclick=function(){' +
    'var l=this.getAttribute("data-lang");try{localStorage.setItem("prayers.lang",l)}catch(e){}' +
    'document.getElementById("txt").textContent=(l==="slav")?SLV:RUS;' +
    'for(var j=0;j<bs.length;j++)bs[j].className="lang"+(bs[j]===this?" active":"");};}';

  function buildReaderHtml(it) {
    var toggle = dual(it)
      ? '<div class="bar"><button type="button" class="lang' + (state.lang === 'rus' ? ' active' : '') + '" data-lang="rus">Русский</button>' +
        '<button type="button" class="lang' + (state.lang === 'slav' ? ' active' : '') + '" data-lang="slav">Церковнослав.</button></div>'
      : '';
    var warn = it.verify ? '<p class="warn">Текст требует сверки с печатным молитвословом.</p>' : '';
    var meta = it.category + (it.source ? ' · ' + it.source : '');
    var js = JS.replace('__SLV__', JSON.stringify(it.textSlav || '')).replace('__RUS__', JSON.stringify(it.textRus || it.text || ''));
    return '<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><title>' + esc(it.title) + '</title><style>' + CSS + '</style></head><body>' +
      '<h1>' + esc(it.title) + '</h1><p class="meta">' + esc(meta) + '</p>' + warn + toggle +
      '<div class="bar"><button type="button" id="pr">Печать</button><button type="button" id="cp">Копировать</button>' +
      '<button type="button" id="cl">Закрыть</button></div><pre id="txt">' + esc(pickText(it)) + '</pre>' +
      (it.sourceUrl ? '<p class="src">Источник: <a href="' + esc(it.sourceUrl) + '" target="_blank" rel="noopener">' + esc(it.source) + '</a></p>' : '') +
      '<script>' + js + '</scr' + 'ipt></body></html>';
  }
  function openStandalone(it) {
    var w = window.open('', 'prayer_' + it.id, 'width=860,height=920');
    if (!w) return false;
    w.document.open();
    w.document.write(buildReaderHtml(it));
    w.document.close();
    return true;
  }

  function fillModal(it) {
    el.readerTitle.textContent = it.title || '';
    el.readerMeta.textContent = it.category + (it.source ? ' · ' + it.source : '');
    el.readerText.textContent = pickText(it);
    el.readerWarn.hidden = !it.verify;
    var d = dual(it);
    if (el.langRus && el.langSlav) {
      el.langRus.hidden = !d; el.langSlav.hidden = !d;
      el.langRus.classList.toggle('active', state.lang === 'rus');
      el.langSlav.classList.toggle('active', state.lang === 'slav');
    }
    el.reader.hidden = false;
    syncFavBtn();
    el.readerText.style.fontSize = state.fontSize + 'px';
  }

  function syncFavBtn() {
    if (!el.favBtn) return;
    var on = state.favs.indexOf(state.openId) !== -1;
    el.favBtn.textContent = on ? '★ В избранном' : '☆ В избранное';
    el.favBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
  }

  function openPrayer(id) {
    var it = APP.byId[id];
    if (!it) return;
    state.openId = id;
    var ready = (it.text || it.textRus || it.textSlav) ? Promise.resolve() : APP.loadChunk(it.chunk).catch(function () {});
    ready.then(function () {
      save('prayers.lastId', id);
      if (!openStandalone(it)) fillModal(it);
    });
  }

  function closeReader() { el.reader.hidden = true; state.openId = null; }

  function toggleFav() {
    if (!state.openId) return;
    var i = state.favs.indexOf(state.openId);
    if (i === -1) state.favs.push(state.openId); else state.favs.splice(i, 1);
    save('prayers.favs', JSON.stringify(state.favs));
    syncFavBtn();
    renderFavs();
  }

  function copyModal() {
    var t = el.readerText.textContent || '';
    if (navigator.clipboard) navigator.clipboard.writeText(t);
    var b = document.querySelector('[data-action="copy"]');
    if (b) { var o = b.textContent; b.textContent = 'Скопировано'; setTimeout(function () { b.textContent = o; }, 1500); }
  }

  function renderFavs() {
    var found = APP.items.filter(function (p) { return state.favs.indexOf(p.id) !== -1; });
    el.favorites.innerHTML = '';
    found.forEach(function (p) { el.favorites.appendChild(makeCard(p)); });
    el.favSection.hidden = found.length === 0;
  }

  function makeCard(p) {
    var d = document.createElement('div');
    d.className = 'card'; d.tabIndex = 0; d.dataset.id = p.id;
    d.setAttribute('role', 'button');
    d.setAttribute('aria-label', 'Открыть молитву: ' + p.title);
    var t = document.createElement('div'); t.className = 'card-title'; t.textContent = p.title;
    var m = document.createElement('p'); m.className = 'card-meta'; m.textContent = p.category;
    d.appendChild(t); d.appendChild(m);
    return d;
  }

  function renderList() {
    var found = APP.items.filter(function (p) {
      if (!p) return false;
      if (state.category !== 'Все' && p.category !== state.category) return false;
      if (!state.search) return true;
      return ((p.title || '') + ' ' + (p.category || '')).toLowerCase().indexOf(state.search) !== -1;
    });
    el.list.innerHTML = '';
    var frag = document.createDocumentFragment();
    var LIMIT = 300;
    found.slice(0, LIMIT).forEach(function (p) { frag.appendChild(makeCard(p)); });
    el.list.appendChild(frag);
    el.count.textContent = String(found.length) + (found.length > LIMIT ? ' (показаны первые ' + LIMIT + ')' : '');
    el.empty.hidden = found.length > 0;
  }

  function renderCategories() {
    el.categories.innerHTML = '';
    var seen = Object.create(null), cats = ['Все'];
    APP.items.forEach(function (p) { if (p.category && !seen[p.category]) { seen[p.category] = true; cats.push(p.category); } });
    cats.forEach(function (cat) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'chip' + (state.category === cat ? ' active' : '');
      b.dataset.category = cat; b.textContent = cat;
      el.categories.appendChild(b);
    });
  }

  document.addEventListener('click', function (e) {
    var act = e.target.closest('[data-action]');
    if (act) {
      switch (act.dataset.action) {
        case 'close': closeReader(); return;
        case 'fav': toggleFav(); return;
        case 'copy': copyModal(); return;
        case 'print': window.print(); return;
        case 'window': if (state.openId) openPrayer(state.openId); return;
      }
    }
    var lb = e.target.closest('[data-lang]');
    if (lb) {
      state.lang = lb.dataset.lang; save('prayers.lang', state.lang);
      if (state.openId) fillModal(APP.byId[state.openId]);
      return;
    }
    var chip = e.target.closest('.chip');
    if (chip) {
      state.category = chip.dataset.category;
      save('prayers.category', state.category);
      renderCategories(); renderList(); return;
    }
    if (e.target.classList && e.target.classList.contains('modal')) { closeReader(); return; }
    var c = e.target.closest('.card');
    if (c && c.dataset.id) openPrayer(c.dataset.id);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !el.reader.hidden) closeReader();
  });

  var timer = null;
  el.search.addEventListener('input', function (e) {
    var v = e.target.value.trim().toLowerCase();
    clearTimeout(timer);
    timer = setTimeout(function () { state.search = v; renderList(); }, 200);
  });

  document.documentElement.setAttribute('data-theme', state.theme);
  renderCategories();
  renderList();
  renderFavs();
  if (el.total) el.total.textContent = String(APP.items.length);
  var ft = document.getElementById('footer-total');
  if (ft) ft.textContent = String(APP.items.length);

  window.__openPrayer = openPrayer;

})();
