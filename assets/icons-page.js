/* Страница икон: категории, поиск, карточки */
(function () {
  'use strict';

  var icons = Array.isArray(window.ICONS) ? window.ICONS : [];
  var imgMap = window.ICON_IMAGES || {};
  var patch = window.ICON_PATCH || {};
  icons.forEach(function (i) {
    if (!i.img && imgMap[i.id]) i.img = imgMap[i.id];
    var p = patch[i.id];
    if (p) {
      if (!i.img && p.img) i.img = p.img;
      if (p.feast) i.feast = p.feast;
    }
    delete i.credit; /* без внешних упоминаний */
  });
  var list = document.getElementById('icons-list');
  var chips = document.getElementById('icons-cats');
  var search = document.getElementById('icons-search');
  var countEl = document.getElementById('icons-count');
  var emptyEl = document.getElementById('icons-empty');
  if (!list) return;

  var ALL = 'Все';
  var state = { type: ALL, q: '' };

  (function initFromUrl() {
    try {
      var p = new URLSearchParams(location.search);
      var q = p.get('q');
      if (q && search) { state.q = q.trim().toLowerCase(); search.value = q; }
      var t = p.get('type');
      if (t) state.type = t;
    } catch (e) {}
  })();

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
    return hay.indexOf(state.q) !== -1;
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
      img.width = 220;
      img.height = 300;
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

  function render() {
    var found = icons.filter(matches);
    list.innerHTML = '';
    var frag = document.createDocumentFragment();
    found.forEach(function (i) { frag.appendChild(card(i)); });
    list.appendChild(frag);
    if (countEl) countEl.textContent = String(found.length);
    if (emptyEl) emptyEl.hidden = found.length > 0;
  }

  document.addEventListener('click', function (e) {
    var chip = e.target.closest('.chip');
    if (chip) {
      state.type = chip.dataset.type;
      renderChips();
      render();
    }
  });

  var timer = null;
  if (search) {
    search.addEventListener('input', function (e) {
      var v = e.target.value.trim().toLowerCase();
      clearTimeout(timer);
      timer = setTimeout(function () { state.q = v; render(); }, 200);
    });
  }

  renderChips();
  render();
})();
