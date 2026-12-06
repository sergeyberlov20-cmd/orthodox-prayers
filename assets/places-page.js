/* Кнопки темы и «поделиться» на странице святых мест */
(function () {
  'use strict';

  function read(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function save(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  var theme = read('prayers.theme') || 'light';
  document.documentElement.setAttribute('data-theme', theme);

  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-action]');
    if (!el) return;
    var a = el.getAttribute('data-action');
    if (a === 'theme') {
      theme = theme === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', theme);
      save('prayers.theme', theme);
    } else if (a === 'share') {
      if (navigator.clipboard) navigator.clipboard.writeText(location.href);
      var t = document.getElementById('toast');
      if (t) {
        t.textContent = 'Ссылка скопирована';
        t.hidden = false;
        setTimeout(function () { t.hidden = true; }, 1800);
      }
    }
  });

  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    navigator.serviceWorker.register('sw.js').catch(function () {});
  }
})();
