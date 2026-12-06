/* Страница икон: категории, поиск, пагинация по 30 */
(function () {
  'use strict';

  var icons = Array.isArray(window.ICONS) ? window.ICONS : [];
  var imgMap = window.ICON_IMAGES || {};
  var patch = window.ICON_PATCH || {};

  icons.forEach(function (i) {
    if (!i.img && imgMap[i.id]) i.img = imgMap[i.id];
    var p = patch[i.id];
    if (p) {
      if (typeof p.img === 'string') i.img = p.img;   // '' — картинку убрали специально
      if (p.feast) i.feast = p.feast;
    }
    delete i.credit;
  });

  // записи о храмах/соборах/монастырях, попавшие в список икон, убираем:
  // это описания зданий, а не чтимые образы
  var CHURCH = /^(храм|собор|церковь|монастырь|часовня|приход|соборный)/i;
  icons = icons.filter(function (i) { return !CHURCH.test(i.title); });

  // у оставшихся не показываем фото храма вместо иконы
  icons.forEach(function (i) {
    if (i.img && /(hram|cerkov|sobor|monastyr|chasovn)/i.test(i.img)) i.img = '';
  });

  var list = document.getElementById('icons-list');
  var chips = document.getElementById('icons-cats');
  var search = document.getElementById('icons-search');
  var countEl = document.getElementById('icons-count');
  var emptyEl = document.getElementById('icons-empty');
  var pagerEl = document.getElementById('icons-pager');
  if (!list) return;

  var PAGE = 30;
  var ALL = 'Все';
  var params = new URLSearchParams(location.search);
  var state = {
    type: params.get('type') || ALL,
    q: (params.get('q') || '').trim(),
    page: Math.max(1, parseInt(params.get('page'), 10) || 1)
  };
  if (search) search.value = state.q;

  function syncUrl() {
    var p = new URLSearchParams();
    if (state.q) p.set('q', state.q);
    if (state.type && state.type !== ALL) p.set('type', state.type);
    if (state.page > 1) p.set('page', String(state.page));
    var s = p.toString();
    history.replaceState(null, '', s ? '?' + s : location.pathname);
  }

  function types() {
    var seen = Object.create(null), out = [ALL];
    icons.forEach(function (i) { if (i.type && !seen[i.type]) { seen[i.type] = true; out.push(i.type); } });
    return out;
  }

  function renderChips() {
    if (!chips) return;
    chips.innerHTML = '';
    types().forEach(function (t) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip' + (state.type === t ? ' active' : '');
      b.dataset.type = t;
      b.textContent = t;
      chips.appendChild(b);
    });
  }

  function matches(i) {
    if (state.type !== ALL && i.type !== state.type) return false;
    if (!state.q) return true;
    var hay = (i.title + ' ' + i.text + ' ' + (i.tags || []).join(' ')).toLowerCase();
    return hay.indexOf(state.q.toLowerCase()) !== -1;
  }

  function prayerLink(i) {
    var manifest = Array.isArray(window.SCRAPED_MANIFEST) ? window.SCRAPED_MANIFEST : [];
    var key = String(i.title)
      .replace(/икона|иконы|Божией Матери|Пресвятой Богородицы|Богородицы|преподобного|Спасителя/gi, '')
      .replace(/[«»"()]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    var words = key.split(' ').filter(function (w) { return w.length > 3; });
    var phrase = words.slice(0, 2).join(' ') || key;
    if (phrase) {
      var found = manifest.find(function (p) { return p.title && p.title.toLowerCase().indexOf(phrase.toLowerCase()) !== -1; });
      if (found) return { href: 'reader.html?id=' + encodeURIComponent(found.id), label: 'Молитва: ' + found.title };
    }
    return { href: 'catalog.html?q=' + encodeURIComponent(phrase), label: 'Найти молитвы' };
  }

  function card(i) {
    var d = document.createElement('article');
    d.className = 'icon-card';

    if (i.img) {
      var media = document.createElement('div');
      media.className = 'icon-card__media';
      var img = document.createElement('img');
      img.src = i.img;
      img.alt = i.title;
      img.loading = 'lazy';
      img.decoding = 'async';
      media.appendChild(img);
      d.appendChild(media);
    }

    var t = document.createElement('h2');
    t.className = 'icon-card__title';
    t.textContent = i.title;

    var m = document.createElement('p');
    m.className = 'card-meta';
    m.textContent = i.type + (i.feast && i.feast !== '—' ? ' · ' + i.feast : '');

    var p = document.createElement('p');
    p.className = 'icon-card__text';
    p.textContent = i.text;

    d.appendChild(t);
    d.appendChild(m);
    d.appendChild(p);

    var link = prayerLink(i);
    var a = document.createElement('a');
    a.className = 'btn icon-card__link';
    a.href = link.href;
    a.textContent = link.label + ' →';
    d.appendChild(a);

    return d;
  }

  function renderPager(total, pages) {
    if (!pagerEl) return;
    pagerEl.innerHTML = '';
    if (pages <= 1) return;

    function btn(label, target, opts) {
      opts = opts || {};
      var b = document.createElement(opts.disabled ? 'span' : 'button');
      if (!opts.disabled) b.type = 'button';
      b.className = 'pager__btn' + (opts.active ? ' active' : '') + (opts.disabled ? ' disabled' : '');
      b.textContent = label;
      if (!opts.disabled && !opts.active) b.addEventListener('click', function () { gotoPage(target); });
      pagerEl.appendChild(b);
    }

    btn('← Назад', state.page - 1, { disabled: state.page <= 1 });

    var shown = [];
    for (var i = 1; i <= pages; i++) {
      if (i === 1 || i === pages || Math.abs(i - state.page) <= 2) shown.push(i);
    }
    var prev = 0;
    shown.forEach(function (n) {
      if (prev && n - prev > 1) {
        var dots = document.createElement('span');
        dots.className = 'pager__dots';
        dots.textContent = '…';
        pagerEl.appendChild(dots);
      }
      btn(String(n), n, { active: n === state.page });
      prev = n;
    });

    btn('Вперёд →', state.page + 1, { disabled: state.page >= pages });
  }

  function gotoPage(n) {
    state.page = n;
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function render() {
    var found = icons.filter(matches);
    var pages = Math.max(1, Math.ceil(found.length / PAGE));
    if (state.page > pages) state.page = pages;

    var slice = found.slice((state.page - 1) * PAGE, state.page * PAGE);
    list.innerHTML = '';
    var frag = document.createDocumentFragment();
    slice.forEach(function (i) { frag.appendChild(card(i)); });
    list.appendChild(frag);

    if (countEl) countEl.textContent = String(found.length);
    if (emptyEl) emptyEl.hidden = found.length > 0;
    renderPager(found.length, pages);
    syncUrl();
  }

  document.addEventListener('click', function (e) {
    var chip = e.target.closest('.chip');
    if (chip) {
      state.type = chip.dataset.type;
      state.page = 1;
      renderChips();
      render();
    }
  });

  var timer = null;
  if (search) {
    search.addEventListener('input', function (e) {
      var v = e.target.value.trim();
      clearTimeout(timer);
      timer = setTimeout(function () { state.q = v; state.page = 1; render(); }, 250);
    });
  }

  renderChips();
  render();

})();
