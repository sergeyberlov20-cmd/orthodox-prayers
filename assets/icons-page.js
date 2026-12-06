/* Страница икон: категории, поиск, карточки */
(function () {
  'use strict';

  var icons = Array.isArray(window.ICONS) ? window.ICONS : [];
  var list = document.getElementById('icons-list');
  var chips = document.getElementById('icons-cats');
  var search = document.getElementById('icons-search');
  var countEl = document.getElementById('icons-count');
  var emptyEl = document.getElementById('icons-empty');
  if (!list) return;

  var ALL = 'Все';
  var state = { type: ALL, q: '' };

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

  function card(i) {
    var d = document.createElement('article');
    d.className = 'icon-card';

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
