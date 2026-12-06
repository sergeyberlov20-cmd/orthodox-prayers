/* Календарь праздников: сетка месяцев + ближайшие праздники */
(function () {
  'use strict';

  var root = document.getElementById('calendar');
  if (!root || typeof window.feastsForYear !== 'function') return;

  var grid = document.getElementById('calendar-grid');
  var upcoming = document.getElementById('calendar-upcoming');
  var yearLabel = document.getElementById('cal-year');
  var today = new Date();
  var year = today.getFullYear();
  var MONTHS = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];

  function key(d) { return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }

  function renderYear() {
    var feasts = window.feastsForYear(year);
    var byDay = {};
    feasts.forEach(function (f) {
      var k = key(f.date);
      (byDay[k] = byDay[k] || []).push(f);
    });

    yearLabel.textContent = String(year);
    grid.innerHTML = '';

    for (var m = 0; m < 12; m++) {
      var card = document.createElement('div');
      card.className = 'cal-month';

      var h = document.createElement('div');
      h.className = 'cal-month__title';
      h.textContent = MONTHS[m];
      card.appendChild(h);

      var days = document.createElement('div');
      days.className = 'cal-month__days';

      var first = new Date(year, m, 1);
      var startPad = (first.getDay() + 6) % 7; /* неделя с понедельника */
      for (var p = 0; p < startPad; p++) {
        var pad = document.createElement('span');
        pad.className = 'cal-day cal-day--empty';
        days.appendChild(pad);
      }

      var last = new Date(year, m + 1, 0).getDate();
      for (var d = 1; d <= last; d++) {
        var dt = new Date(year, m, d);
        var k = key(dt);
        var cell = document.createElement('button');
        cell.type = 'button';
        cell.className = 'cal-day';
        cell.textContent = String(d);
        cell.dataset.date = k;

        if (byDay[k]) {
          cell.classList.add('cal-day--feast');
          var great = byDay[k].some(function (f) { return f.type === 'great'; });
          if (great) cell.classList.add('cal-day--great');
          cell.title = byDay[k].map(function (f) { return f.title; }).join(' · ');
          cell.addEventListener('click', function (e) {
            showFeasts(byDay[e.currentTarget.dataset.date]);
          });
        }
        if (dt.getFullYear() === today.getFullYear() && dt.getMonth() === today.getMonth() && dt.getDate() === today.getDate()) {
          cell.classList.add('cal-day--today');
        }
        days.appendChild(cell);
      }
      card.appendChild(days);
      grid.appendChild(card);
    }

    renderUpcoming(feasts);
  }

  function renderUpcoming(feasts) {
    if (!upcoming) return;
    var list = feasts.filter(function (f) { return f.date >= new Date(today.getFullYear(), today.getMonth(), today.getDate()); }).slice(0, 8);
    upcoming.innerHTML = '';
    list.forEach(function (f) {
      var li = document.createElement('button');
      li.type = 'button';
      li.className = 'cal-upcoming__item' + (f.type === 'great' ? ' cal-upcoming__item--great' : '');
      li.innerHTML = '';
      var date = document.createElement('span');
      date.className = 'cal-upcoming__date';
      date.textContent = f.date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
      var t = document.createElement('span');
      t.className = 'cal-upcoming__title';
      t.textContent = f.title;
      li.appendChild(date);
      li.appendChild(t);
      if (f.prayerId) {
        li.addEventListener('click', function () {
          var card = document.querySelector('#list .card[data-id="' + f.prayerId + '"]');
          if (card) { card.click(); }
          else {
            location.hash = 'prayer=' + f.prayerId;
          }
        });
      } else {
        li.disabled = true;
      }
      upcoming.appendChild(li);
    });
  }

  function showFeasts(items) {
    if (!upcoming || !items) return;
    upcoming.innerHTML = '';
    items.forEach(function (f) {
      var row = document.createElement('div');
      row.className = 'cal-upcoming__item' + (f.type === 'great' ? ' cal-upcoming__item--great' : '');
      row.innerHTML = '';
      var date = document.createElement('span');
      date.className = 'cal-upcoming__date';
      date.textContent = f.date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
      var t = document.createElement('span');
      t.className = 'cal-upcoming__title';
      t.textContent = f.title;
      row.appendChild(date);
      row.appendChild(t);
      upcoming.appendChild(row);
    });
  }

  var prev = document.getElementById('cal-prev');
  var next = document.getElementById('cal-next');
  if (prev) prev.addEventListener('click', function () { year--; renderYear(); });
  if (next) next.addEventListener('click', function () { year++; renderYear(); });

  renderYear();
})();
