/* Каталог всех молитв: по 30 на страницу, номера страниц, фильтры в URL. */
(function () {
  'use strict';

  var APP = window.__prayersApp;
  if (!APP) return;

  var PAGE = 30;
  var state = APP.state;
  var params = new URLSearchParams(location.search);
  var page = Math.max(1, parseInt(params.get('page'), 10) || 1);
  var q = (params.get('q') || '').trim();
  var cat = params.get('cat') || state.category || 'Все';
  state.category = cat;
  state.search = q;

  var el = {
    list: document.getElementById('list'),
    categories: document.getElementById('categories'),
    count: document.getElementById('count'),
    total: document.getElementById('total'),
    empty: document.getElementById('empty'),
    pager: document.getElementById('pager'),
    search: document.getElementById('search'),
    toast: document.getElementById('toast')
  };

  function save(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  function toast(msg) {
    if (!el.toast) return;
    el.toast.textContent = msg;
    el.toast.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.toast.hidden = true; }, 1800);
  }

  function syncUrl() {
    var p = new URLSearchParams();
    if (page > 1) p.set('page', String(page));
    if (cat && cat !== 'Все') p.set('cat', cat);
    if (q) p.set('q', q);
    var s = p.toString();
    history.replaceState(null, '', s ? '?' + s : location.pathname);
  }

  function filtered() {
    return APP.items.filter(function (p) {
      if (cat !== 'Все' && p.category !== cat) return false;
      if (!q) return true;
      return ((p.title || '') + ' ' + (p.category || '')).toLowerCase().indexOf(q.toLowerCase()) !== -1;
    });
  }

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

  function renderCats() {
    el.categories.innerHTML = '';
    var seen = Object.create(null), cats = ['Все'];
    APP.items.forEach(function (p) {
      if (p.category && !seen[p.category]) { seen[p.category] = true; cats.push(p.category); }
    });
    cats.forEach(function (c) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip' + (cat === c ? ' active' : '');
      b.dataset.category = c;
      b.textContent = c;
      el.categories.appendChild(b);
    });
  }
  function renderPager(total, pages) {
    el.pager.innerHTML = '';
    if (pages <= 1) return;

    function addBtn(label, target, opts) {
      opts = opts || {};
      var b = document.createElement(opts.disabled ? 'span' : 'button');
      if (!opts.disabled) b.type = 'button';
      b.className = 'pager__btn' + (opts.active ? ' active' : '') + (opts.disabled ? ' disabled' : '');
      b.textContent = label;
      if (!opts.disabled && !opts.active) b.addEventListener('click', function () { gotoPage(target); });
      el.pager.appendChild(b);
    }

    addBtn('← Назад', page - 1, { disabled: page <= 1 });

    var win = 2, shown = [];
    for (var i = 1; i <= pages; i++) {
      if (i === 1 || i === pages || Math.abs(i - page) <= win) shown.push(i);
    }
    var prev = 0;
    shown.forEach(function (n) {
      if (prev && n - prev > 1) {
        var dots = document.createElement('span');
        dots.className = 'pager__dots';
        dots.textContent = '…';
        el.pager.appendChild(dots);
      }
      addBtn(String(n), n, { active: n === page });
      prev = n;
    });

    addBtn('Вперёд →', page + 1, { disabled: page >= pages });
  }

  function render() {
    var found = filtered();
    var pages = Math.max(1, Math.ceil(found.length / PAGE));
    if (page > pages) page = pages;

    var slice = found.slice((page - 1) * PAGE, page * PAGE);
    el.list.innerHTML = '';
    var frag = document.createDocumentFragment();
    slice.forEach(function (p) { frag.appendChild(makeCard(p)); });
    el.list.appendChild(frag);

    el.empty.hidden = found.length > 0;
    if (el.count) {
      el.count.textContent = found.length
        ? 'Найдено: ' + found.length + ' · страница ' + page + ' из ' + pages
        : 'Ничего не найдено';
    }
    renderPager(found.length, pages);
    syncUrl();
  }

  function gotoPage(n) {
    page = n;
    render();
    var sec = document.querySelector('.section');
    if (sec) window.scrollTo({ top: sec.offsetTop - 20, behavior: 'smooth' });
  }

  document.addEventListener('click', function (e) {
    var f = e.target.closest('[data-fav]');
    if (f) {
      e.stopPropagation();
      var id = f.dataset.fav;
      var idx = state.favs.indexOf(id);
      if (idx === -1) state.favs.push(id); else state.favs.splice(idx, 1);
      save('prayers.favs', JSON.stringify(state.favs));
      f.textContent = idx === -1 ? '★' : '☆';
      return;
    }
    var chip = e.target.closest('.chip');
    if (chip) {
      cat = chip.dataset.category;
      page = 1;
      save('prayers.category', cat);
      renderCats();
      render();
      return;
    }
    var act = e.target.closest('[data-action]');
    if (act) {
      if (act.dataset.action === 'theme') {
        state.theme = state.theme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', state.theme);
        save('prayers.theme', state.theme);
      } else if (act.dataset.action === 'share') {
        if (navigator.clipboard) navigator.clipboard.writeText(location.href);
        toast('Ссылка скопирована');
      }
      return;
    }
    var c = e.target.closest('.card');
    if (c && c.dataset.id) location.href = 'reader.html?id=' + encodeURIComponent(c.dataset.id);
  });

  var timer = null;
  el.search.value = q;
  el.search.addEventListener('input', function (e) {
    var v = e.target.value;
    clearTimeout(timer);
    timer = setTimeout(function () { q = v.trim(); page = 1; render(); }, 250);
  });

  document.documentElement.setAttribute('data-theme', state.theme);
  if (el.total) el.total.textContent = String(APP.items.length);
  document.title = 'Все молитвы — Православный молитвослов';
  renderCats();
  render();

})();
