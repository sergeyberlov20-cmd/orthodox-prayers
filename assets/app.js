(function () {
  'use strict';

  var LS = { cat: 'prayers.category', favs: 'prayers.favs', theme: 'prayers.theme', font: 'prayers.fontSize', lang: 'prayers.lang' };
  var ALL = 'Все';

  function readLS(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function writeLS(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  var BASE_RAW = (Array.isArray(window.PRAYERS) ? window.PRAYERS : [])
    .concat(Array.isArray(window.PSALMS) ? window.PSALMS : []);
  var MANIFEST = Array.isArray(window.SCRAPED_MANIFEST) ? window.SCRAPED_MANIFEST : [];

  /* Убираем дубли: если импортированная запись совпадает по названию с базовой — оставляем импорт */
  var importedTitles = Object.create(null);
  MANIFEST.forEach(function (m) { importedTitles[String(m.title).toLowerCase().replace(/\s+/g, ' ')] = true; });
  var BASE = BASE_RAW.filter(function (p) {
    return !importedTitles[String(p.title).toLowerCase().replace(/\s+/g, ' ')];
  });

  /* Лёгкий индекс: базовые записи целиком + манифест импортированных (без текста) */
  var ITEMS = BASE.map(function (p) {
    return { id: p.id, title: p.title, category: p.category, tags: p.tags || [], source: p.source || '', sourceUrl: p.sourceUrl || '', verify: !!p.verify, text: p.text || '', textSlav: p.textSlav || '', textRus: p.textRus || '', chunk: 0 };
  }).concat(MANIFEST.map(function (m) {
    return { id: m.id, title: m.title, category: m.category, tags: [], source: 'azbyka.ru/molitvoslov', sourceUrl: '', verify: false, text: '', textSlav: '', textRus: '', chunk: m.chunk };
  }));

  var byId = Object.create(null);
  ITEMS.forEach(function (it) { byId[it.id] = it; });

  var chunkCache = Object.create(null);
  var fullTextLoaded = false;

  function loadChunk(n) {
    return new Promise(function (resolve, reject) {
      if (!n) return resolve([]);
      if (chunkCache[n]) return resolve(chunkCache[n]);
      var name = ('0' + n).slice(-2);
      var s = document.createElement('script');
      s.src = 'data/chunks/chunk-' + name + '.js';
      s.async = true;
      s.onload = function () {
        var arr = (window.SCRAPED_CHUNKS || {})[n] || [];
        chunkCache[n] = arr;
        arr.forEach(function (full) {
          var light = byId[full.id];
          if (light) { light.text = full.text; light.textSlav = full.textSlav || ''; light.textRus = full.textRus || ''; light.sourceUrl = full.sourceUrl || ''; }
        });
        resolve(arr);
      };
      s.onerror = function () { reject(new Error('chunk ' + name)); };
      document.head.appendChild(s);
    });
  }

  var state = {
    category: readLS(LS.cat) || ALL,
    search: '',
    favs: JSON.parse(readLS(LS.favs) || '[]'),
    theme: readLS(LS.theme) || 'light',
    fontSize: parseInt(readLS(LS.font), 10) || 17,
    lang: readLS(LS.lang) || 'rus',
    openId: null
  };

  var el = {
    categories: document.getElementById('categories'),
    list: document.getElementById('list'),
    favorites: document.getElementById('favorites'),
    favSection: document.getElementById('favorites-section'),
    count: document.getElementById('count'),
    total: document.getElementById('total'),
    empty: document.getElementById('empty'),
    search: document.getElementById('search'),
    reader: document.getElementById('reader'),
    readerTitle: document.getElementById('reader-title'),
    readerMeta: document.getElementById('reader-meta'),
    readerText: document.getElementById('reader-text'),
    readerWarn: document.getElementById('reader-warning'),
    langRus: document.getElementById('lang-rus'),
    langSlav: document.getElementById('lang-slav'),
    favBtn: document.querySelector('[data-action="fav"]')
  };

  function applyTheme() {
    document.documentElement.setAttribute('data-theme', state.theme);
    writeLS(LS.theme, state.theme);
  }

  function applyFont() {
    if (el.readerText) el.readerText.style.fontSize = state.fontSize + 'px';
    writeLS(LS.font, String(state.fontSize));
  }

  function categories() {
    var seen = Object.create(null), out = [ALL];
    ITEMS.forEach(function (p) {
      if (p && p.category && !seen[p.category]) { seen[p.category] = true; out.push(p.category); }
    });
    return out;
  }

  function renderCategories() {
    el.categories.innerHTML = '';
    categories().forEach(function (cat) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip' + (state.category === cat ? ' active' : '');
      b.dataset.category = cat;
      b.textContent = cat;
      el.categories.appendChild(b);
    });
  }

  function matches(p) {
    if (!p) return false;
    if (state.category !== ALL && p.category !== state.category) return false;
    if (!state.search) return true;
    var hay = (p.title || '') + ' ' + (p.tags || []).join(' ') + ' ' + (p.category || '');
    if (fullTextLoaded) hay += ' ' + (p.text || '');
    return hay.toLowerCase().indexOf(state.search) !== -1;
  }

  function card(p) {
    var d = document.createElement('div');
    d.className = 'card';
    d.tabIndex = 0;
    d.dataset.id = p.id;
    d.setAttribute('role', 'button');
    d.setAttribute('aria-label', 'Открыть молитву: ' + p.title);
    var t = document.createElement('div');
    t.className = 'card-title';
    t.textContent = p.title;
    var m = document.createElement('p');
    m.className = 'card-meta';
    m.textContent = p.category + (p.source ? ' · ' + p.source : '');
    d.appendChild(t);
    d.appendChild(m);
    return d;
  }

  function renderList() {
    var found = ITEMS.filter(matches);
    el.list.innerHTML = '';
    var frag = document.createDocumentFragment();
    found.forEach(function (p) { frag.appendChild(card(p)); });
    el.list.appendChild(frag);
    el.count.textContent = String(found.length);
    el.empty.hidden = found.length > 0;
  }

  function renderFavs() {
    var found = ITEMS.filter(function (p) { return state.favs.indexOf(p.id) !== -1; });
    el.favorites.innerHTML = '';
    found.forEach(function (p) { el.favorites.appendChild(card(p)); });
    el.favSection.hidden = found.length === 0;
  }

  window.__prayersApp = { items: ITEMS, byId: byId, loadChunk: loadChunk, state: state, openById: null };
})();
