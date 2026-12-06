/* Подстановка выбранного фона hero: фото (приоритет) или GIF */
(function () {
  'use strict';
  try {
    var root = document.documentElement;
    var abs = function (p) { try { return new URL(p, location.href).href; } catch (e) { return p; } };
    if (window.HERO_PHOTO) {
      root.style.setProperty('--hero-photo', "url('" + abs(window.HERO_PHOTO) + "')");
      root.classList.add('has-hero-photo');
    }
    if (window.HERO_GIF) {
      root.style.setProperty('--hero-gif', "url('" + abs(window.HERO_GIF) + "')");
      root.classList.add('has-hero-gif');
    }
  } catch (e) { /* не мешаем странице работать */ }
})();
