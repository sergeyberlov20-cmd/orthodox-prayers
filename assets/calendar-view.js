/* Календарь праздников: на главной — все 12 месяцев, на calendar.html — только один месяц */
(function () {
  'use strict';

  var root = document.getElementById('calendar');
  if (!root || typeof window.feastsForYear !== 'function') return;

  var grid = document.getElementById('calendar-grid');
  var upcoming = document.getElementById('calendar-upcoming');
  var label = document.getElementById('cal-year');
  var prev = document.getElementById('cal-prev');
  var next = document.getElementById('cal-next');
  var today = new Date();

  var single = !!(grid && grid.classList.contains('cal-grid--single'));
  var year = today.getFullYear();
  var month = today.getMonth();

  var MONTHS = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];

  function key(d) { return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }

  function monthCard(y, m, byDay) {
    var card = document.createElement('div');
    card.className = 'cal-month';

    var h = document.createElement('div');
    h.className = 'cal-month__title';
    h.textContent = MONTHS[m];
    card.appendChild(h);

    var days = document.createElement('div');
    days.className = 'cal-month__days';

    var pad = (new Date(y, m, 1).getDay() + 6) % 7;
    for (var p = 0; p < pad; p++) {
      var ph = document.createElement('span');
      ph.className = 'cal-day cal-day--empty';
      days.appendChild(ph);
    }

    var last = new Date(y, m + 1, 0).getDate();
    for (var d = 1; d <= last; d++) {
      var dt = new Date(y, m, d);
      var k = key(dt);
      var cell = document.createElement('button');
      cell.type = 'button';
      cell.className = 'cal-day';
      cell.textContent = String(d);
      cell.dataset.date = k;

      if (byDay[k]) {
        cell.classList.add('cal-day--feast');
        if (byDay[k].some(function (f) { return f.type === 'great'; })) cell.classList.add('cal-day--great');
        cell.title = byDay[k].map(function (f) { return f.title; }).join(' · ');
        cell.addEventListener('click', function (e) { showFeasts(byDay[e.currentTarget.dataset.date]); });
      }
      if (dt.toDateString() === today.toDateString()) cell.classList.add('cal-day--today');
      days.appendChild(cell);
    }

    card.appendChild(days);
    return card;
  }

  function renderUpcoming(feasts) {
    if (!upcoming) return;
    var from = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    var list = feasts.filter(function (f) { return f.date >= from; }).slice(0, 8);
    upcoming.innerHTML = '';
    list.forEach(function (f) {
      var li = document.createElement('button');
      li.type = 'button';
      li.className = 'cal-upcoming__item' + (f.type === 'great' ? ' cal-upcoming__item--great' : '');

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
          location.href = 'reader.html?id=' + encodeURIComponent(f.prayerId);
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

  function render() {
    var feasts = window.feastsForYear(year);
    var byDay = {};
    feasts.forEach(function (f) {
      var k = key(f.date);
      (byDay[k] = byDay[k] || []).push(f);
    });

    label.textContent = single ? (MONTHS[month] + ' ' + year) : String(year);
    grid.innerHTML = '';

    if (single) {
      grid.appendChild(monthCard(year, month, byDay));
    } else {
      for (var m = 0; m < 12; m++) grid.appendChild(monthCard(year, m, byDay));
    }

    renderUpcoming(feasts);
  }

  if (prev) prev.addEventListener('click', function () {
    if (single) { month--; if (month < 0) { month = 11; year--; } } else { year--; }
    render();
  });

  if (next) next.addEventListener('click', function () {
    if (single) { month++; if (month > 11) { month = 0; year++; } } else { year++; }
    render();
  });

  render();
})();
