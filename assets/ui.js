/* UI главной: категории, поиск, избранное, пагинация по 30. Молитва открывается в той же вкладке. */
(function () {
  'use strict';

  var APP = window.__prayersApp;
  if (!APP) return;

  var HOME_CARDS = 10;
  var state = APP.state;
  var shown = HOME_CARDS;

  var el = {
    categories: document.getElementById('categories'),
    list: document.getElementById('list'),
    favorites: document.getElementById('favorites'),
    favSection: document.getElementById('favorites-section'),
    count: document.getElementById('count'),
    total: document.getElementById('total'),
    empty: document.getElementById('empty'),
    search: document.getElementById('search'),
    toast: document.getElementById('toast')
  };

  function save(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  function toast(msg) {
    if (!el.toast) return;
    el.toast.textContent = msg;
    el.toast.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.toast.hidden = true; }, 2000);
  }

  function go(id) { location.href = 'reader.html?id=' + encodeURIComponent(id); }

  function makeCard(p) {
    var d = document.createElement('div');
    d.className = 'card';
    d.tabIndex = 0;
    d.dataset.id = p.id;
    d.setAttribute('role', 'button');
    d.setAttribute('aria-label', 'Открыть молитву: ' + p.title);

    var star = document.createElement('button');
    star.type = 'button';
    star.className = 'card-fav';
    var on = state.favs.indexOf(p.id) !== -1;
    star.textContent = on ? '★' : '☆';
    star.setAttribute('aria-label', on ? 'Убрать из избранного' : 'В избранное');
    star.dataset.fav = p.id;

    var t = document.createElement('div');
    t.className = 'card-title';
    t.textContent = p.title;

    var m = document.createElement('p');
    m.className = 'card-meta';
    m.textContent = p.category;

    d.appendChild(star);
    d.appendChild(t);
    d.appendChild(m);
    return d;
  }

  function filtered() {
    return APP.items.filter(function (p) {
      if (state.category !== 'Все' && p.category !== state.category) return false;
      if (!state.search) return true;
      return ((p.title || '') + ' ' + (p.category || '')).toLowerCase().indexOf(state.search) !== -1;
    });
  }

  function renderList() {
    var found = filtered();
    el.list.innerHTML = '';
    var frag = document.createDocumentFragment();
    found.slice(0, HOME_CARDS).forEach(function (p) { frag.appendChild(makeCard(p)); });
    el.list.appendChild(frag);

    if (el.count) {
      el.count.textContent = found.length > HOME_CARDS
        ? Math.min(HOME_CARDS, found.length) + ' из ' + found.length
        : String(found.length);
    }
    if (el.empty) el.empty.hidden = found.length > 0;

    var old = document.getElementById('all-link');
    if (old) old.remove();
    var a = document.createElement('a');
    a.id = 'all-link';
    a.className = 'btn btn-more';
    a.href = 'catalog.html' + (state.category && state.category !== 'Все' ? '?cat=' + encodeURIComponent(state.category) : '');
    a.textContent = 'Все молитвы (' + APP.items.length + ') →';
    el.list.parentNode.insertBefore(a, el.list.nextSibling);
  }
  function renderFavs() {
    var found = APP.items.filter(function (p) { return state.favs.indexOf(p.id) !== -1; });
    el.favorites.innerHTML = '';
    found.slice(0, 60).forEach(function (p) { el.favorites.appendChild(makeCard(p)); });
    if (el.favSection) el.favSection.hidden = found.length === 0;
  }

  function renderCats() {
    el.categories.innerHTML = '';
    var seen = Object.create(null), cats = ['Все'];
    APP.items.forEach(function (p) { if (p.category && !seen[p.category]) { seen[p.category] = true; cats.push(p.category); } });
    cats.forEach(function (cat) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip' + (state.category === cat ? ' active' : '');
      b.dataset.category = cat;
      b.textContent = cat;
      el.categories.appendChild(b);
    });
  }

  function toggleFav(id) {
    var i = state.favs.indexOf(id);
    if (i === -1) state.favs.push(id); else state.favs.splice(i, 1);
    save('prayers.favs', JSON.stringify(state.favs));
    renderList();
    renderFavs();
  }

  function applyTheme() {
    document.documentElement.setAttribute('data-theme', state.theme);
    save('prayers.theme', state.theme);
  }

  document.addEventListener('click', function (e) {
    var f = e.target.closest('[data-fav]');
    if (f) { e.stopPropagation(); toggleFav(f.dataset.fav); return; }

    if (e.target.id === 'more') { shown += PAGE; renderList(); return; }

    var act = e.target.closest('[data-action]');
    if (act) {
      switch (act.dataset.action) {
        case 'theme': state.theme = state.theme === 'dark' ? 'light' : 'dark'; applyTheme(); return;
        case 'share':
          if (navigator.clipboard) navigator.clipboard.writeText(location.href);
          toast('Ссылка скопирована'); return;
        case 'font-inc': state.fontSize = Math.min(30, state.fontSize + 1); save('prayers.fontSize', state.fontSize); return;
        case 'font-dec': state.fontSize = Math.max(12, state.fontSize - 1); save('prayers.fontSize', state.fontSize); return;
      }
    }

    var chip = e.target.closest('.chip');
    if (chip) {
      var c = chip.dataset.category;
      location.href = 'catalog.html' + (c && c !== 'Все' ? '?cat=' + encodeURIComponent(c) : '');
      return;
    }

    var c = e.target.closest('.card');
    if (c && c.dataset.id) go(c.dataset.id);
  });

  document.addEventListener('keydown', function (e) {
    var a = document.activeElement;
    if ((e.key === 'Enter' || e.key === ' ') && a && a.classList && a.classList.contains('card')) {
      e.preventDefault(); go(a.dataset.id);
    }
  });

  var timer = null;
  el.search.addEventListener('input', function (e) {
    var v = e.target.value.trim().toLowerCase();
    clearTimeout(timer);
    timer = setTimeout(function () { state.search = v; shown = PAGE; renderList(); }, 200);
  });

  var iconSearch = document.getElementById('icon-search');
  if (iconSearch) {
    iconSearch.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter') return;
      var v = (iconSearch.value || '').trim();
      location.href = 'icons.html' + (v ? '?q=' + encodeURIComponent(v) : '');
    });
  }

  applyTheme();
  renderCats();
  renderList();
  renderFavs();
  if (el.total) el.total.textContent = String(APP.items.length);
  var ft = document.getElementById('footer-total');
  if (ft) ft.textContent = String(APP.items.length);

  /* Deep-link: #prayer=<id> → открыть страницу молитвы в этой же вкладке */
  (function () {
    var h = location.hash || '';
    if (h.indexOf('#prayer=') === 0) {
      go(decodeURIComponent(h.slice(8)).replace(/["'<>]/g, ''));
    }
  })();

  /* PWA: регистрируем service worker только по http(s) */
  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    navigator.serviceWorker.register('sw.js').catch(function () {});
  }

})();
