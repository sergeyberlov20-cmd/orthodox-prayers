/* Deep-link: открыть молитву по #prayer=<id> при первой загрузке страницы */
(function () {
  'use strict';

  function openFromHash() {
    var h = location.hash || '';
    if (h.indexOf('#prayer=') !== 0) return;
    var id = decodeURIComponent(h.slice(8)).replace(/["'<>]/g, '');
    if (!id) return;
    var el = document.querySelector('[data-id="' + id + '"]');
    if (el) {
      el.click();
    } else {
      setTimeout(function () {
        var again = document.querySelector('[data-id="' + id + '"]');
        if (again) again.click();
      }, 300);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', openFromHash);
  } else {
    openFromHash();
  }
  window.addEventListener('hashchange', openFromHash);
})();
