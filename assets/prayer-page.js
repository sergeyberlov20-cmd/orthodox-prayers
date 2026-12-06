/* Страница молитвы (reader.html?id=...): та же вкладка, без попапов. */
(function () {
  'use strict';

  var el = {
    title: document.getElementById('pp-title'),
    meta: document.getElementById('pp-meta'),
    warn: document.getElementById('pp-warn'),
    text: document.getElementById('pp-text'),
    toast: document.getElementById('toast'),
    fav: document.getElementById('pp-fav')
  };

  function save(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function read(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }

  var BASE = (Array.isArray(window.PRAYERS) ? window.PRAYERS : [])
    .concat(Array.isArray(window.PSALMS) ? window.PSALMS : []);
  var MANIFEST = Array.isArray(window.SCRAPED_MANIFEST) ? window.SCRAPED_MANIFEST : [];

  var state = {
    lang: read('prayers.lang') || 'rus',
    theme: read('prayers.theme') || 'light',
    fontSize: parseInt(read('prayers.fontSize'), 10) || 17,
    favs: JSON.parse(read('prayers.favs') || '[]'),
    item: null
  };

  function getId() {
    var q = new URLSearchParams(location.search);
    var id = q.get('id') || '';
    if (!id && location.hash.indexOf('#id=') === 0) id = location.hash.slice(4);
    return decodeURIComponent(id);
  }

  function findLight(id) {
    for (var i = 0; i < BASE.length; i++) if (BASE[i].id === id) return BASE[i];
    for (var j = 0; j < MANIFEST.length; j++) if (MANIFEST[j].id === id) return { id: MANIFEST[j].id, title: MANIFEST[j].title, category: MANIFEST[j].category, chunk: MANIFEST[j].chunk, source: 'azbyka.ru/molitvoslov', text: '' };
    return null;
  }

  function loadChunk(n) {
    return new Promise(function (resolve) {
      if (!n) return resolve(null);
      var s = document.createElement('script');
      s.src = 'data/chunks/chunk-' + ('0' + n).slice(-2) + '.js';
      s.onload = function () { resolve(((window.SCRAPED_CHUNKS || {})[n] || [])[0] ? window.SCRAPED_CHUNKS[n] : null); };
      s.onerror = function () { resolve(null); };
      document.head.appendChild(s);
    });
  }

  function toast(msg) {
    if (!el.toast) return;
    el.toast.textContent = msg;
    el.toast.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.toast.hidden = true; }, 2200);
  }

  function pluck(it, lang) {
    if (lang === 'slav' && it.textSlav) return it.textSlav;
    return it.textRus || it.text || it.textSlav || '';
  }

  function render() {
    var it = state.item;
    if (!it) {
      el.title.textContent = 'Молитва не найдена';
      el.text.textContent = '';
      return;
    }
    document.title = it.title + ' — Православный молитвослов';
    el.title.textContent = it.title;
    el.meta.textContent = it.category || '';
    el.warn.hidden = !it.verify;
    el.text.textContent = pluck(it, state.lang) || 'Текст недоступен.';
    el.text.style.fontSize = state.fontSize + 'px';

    var dual = !!(it.textSlav && it.textRus);
    var btns = document.querySelectorAll('[data-lang]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].hidden = !dual;
      btns[i].classList.toggle('active', btns[i].getAttribute('data-lang') === state.lang);
    }

    var box = document.getElementById('pp-icons');
    if (box) {
      var map = window.ICON_FOR_PRAYER || {};
      var titles = map[it.id] || [];
      box.innerHTML = '';
      if (titles.length) {
        var lab = document.createElement('span');
        lab.className = 'card-meta';
        lab.textContent = 'Икона:';
        box.appendChild(lab);
        titles.slice(0, 3).forEach(function (t) {
          var a = document.createElement('a');
          a.className = 'btn';
          a.href = 'icons.html?q=' + encodeURIComponent(t);
          a.textContent = t + ' →';
          box.appendChild(a);
        });
        box.hidden = false;
      } else {
        box.hidden = true;
      }
    }
    if (el.fav) {
      el.fav.hidden = false;
      var on = state.favs.indexOf(it.id) !== -1;
      el.fav.textContent = on ? '★ В избранном' : '☆ В избранное';
    }
  }

  function init() {
    document.documentElement.setAttribute('data-theme', state.theme);
    var id = getId();
    var light = findLight(id);
    if (!light) { render(); return; }

    if (light.text || light.textRus || light.textSlav) {
      state.item = light;
      render();
      return;
    }
    loadChunk(light.chunk).then(function (arr) {
      var full = null;
      if (arr) for (var i = 0; i < arr.length; i++) if (arr[i].id === id) full = arr[i];
      state.item = full || light;
      render();
    });
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-action],[data-lang]');
    if (!t) return;
    var lang = t.getAttribute('data-lang');
    if (lang) { state.lang = lang; save('prayers.lang', lang); render(); return; }
    switch (t.getAttribute('data-action')) {
      case 'print': window.print(); break;
      case 'copy':
        var txt = el.text.textContent || '';
        if (navigator.clipboard) navigator.clipboard.writeText(txt);
        toast('Текст скопирован');
        break;
      case 'share':
        if (navigator.clipboard) navigator.clipboard.writeText(location.href);
        toast('Ссылка скопирована');
        break;
      case 'theme':
        state.theme = state.theme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', state.theme);
        save('prayers.theme', state.theme);
        break;
      case 'font-inc':
        state.fontSize = Math.min(30, state.fontSize + 1); save('prayers.fontSize', state.fontSize); render();
        break;
      case 'font-dec':
        state.fontSize = Math.max(12, state.fontSize - 1); save('prayers.fontSize', state.fontSize); render();
        break;
      case 'fav':
        var it = state.item; if (!it) break;
        var i = state.favs.indexOf(it.id);
        if (i === -1) state.favs.push(it.id); else state.favs.splice(i, 1);
        save('prayers.favs', JSON.stringify(state.favs));
        render();
        break;
    }
  });

  init();
})();
