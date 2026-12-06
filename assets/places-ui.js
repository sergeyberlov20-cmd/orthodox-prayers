/* Поиск по святым местам + порционная выдача (поверх уже отрисованного списка) */
(function () {
  'use strict';

  var list = document.getElementById('places-list');
  if (!list) return;

  var STEP = 60;
  var shown = STEP;

  var wrap = document.createElement('div');
  wrap.className = 'places-filter';
  var input = document.createElement('input');
  input.type = 'search';
  input.id = 'places-search';
  input.className = 'search-input';
  input.placeholder = 'Поиск по названию или городу';
  wrap.appendChild(input);

  var more = document.createElement('button');
  more.type = 'button';
  more.className = 'btn btn-more';
  more.id = 'places-more';

  list.insertBefore(wrap, list.firstChild);
  list.appendChild(more);

  function nodes() { return Array.prototype.slice.call(list.querySelectorAll('.place')); }

  function apply() {
    var q = (input.value || '').trim().toLowerCase();
    var all = nodes();
    var matched = all.filter(function (n) {
      var txt = (n.textContent || '').toLowerCase();
      return !q || txt.indexOf(q) !== -1;
    });
    all.forEach(function (n) { n.style.display = 'none'; });
    matched.slice(0, shown).forEach(function (n) { n.style.display = ''; });
    more.style.display = matched.length > shown ? '' : 'none';
    more.textContent = 'Показать ещё ' + STEP + ' (всего ' + matched.length + ')';
  }

  input.addEventListener('input', function () { shown = STEP; apply(); });
  more.addEventListener('click', function () { shown += STEP; apply(); });

  var total = document.getElementById('places-total');
  var n = nodes().length;
  if (total) total.textContent = String(n);

  apply();
})();
