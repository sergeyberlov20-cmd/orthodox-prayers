/* Банк молитв святым: часть 3 (доводим базу до ~200 позиций). */
(function () {
  'use strict';

  var more =
    'svt-arseniy-tverskoy|svt|Арсений Тверской|тверь,молитва;' +
    'svt-simeon-tverskoy|svt|Симеон Тверской|тверь,мир;' +
    'svt-evfimiy-novgorodskiy|svt|Евфимий Новгородский|новгород;' +
    'svt-moisey-novgorodskiy|svt|Моисей Новгородский|новгород;' +
    'svt-ioann-novgorodskiy|svt|Иоанн Новгородский|новгород;' +
    'svt-innokentiy-moskovskiy|svt|Иннокентий Московский|миссия;' +
    'svt-filaret-moskovskiy|svt|Филарет Московский|наставление;' +
    'svt-makariy-nevskiy|svt|Макарий Невский|миссия,алтай;' +
    'svt-feodosiy-chernigovskiy|svt|Феодосий Черниговский|помощь;' +
    'svt-ioann-tobolskiy|svt|Иоанн Тобольский|сибирь,миссия;' +
    'svt-dimitriy-rostovskiy|svt|Димитрий Ростовский|учение,жития;' +
    'svt-mitrophan-voronezhskiy|svt|Митрофан Воронежский|помощь,жилье;' +
    'svt-tihon-zadonskiy|svt|Тихон Задонский|наставление,утешение;' +
    'svt-georgiy-konisskiy|svt|Георгий Конисский|правда,вера;' +
    'svt-ioasaf-belgorodskiy|svt|Иоасаф Белгородский|здравие,дети;' +
    'svt-sofroniy-irkutskiy|svt|Софроний Иркутский|сибирь;' +
    'svt-innokentiy-irkutskiy|svt|Иннокентий Иркутский|сибирь,миссия;' +
    'prp-ioannikiy|prp|Иоанникий Великий|подвиг;' +
    'prp-gerasim-iordanskiy|prp|Герасим Иорданский|животные,пост;' +
    'prp-hariton|prp|Харитон Исповедник|терпение;' +
    'prp-ilarion-velikiy|prp|Иларион Великий|молитва;' +
    'prp-dorofey-gazskiy|prp|Дорофей Газский|смирение,совет;' +
    'prp-isidor-pelusiot|prp|Исидор Пелусиот|наставление;' +
    'prp-nil-sinayskiy|prp|Нил Синайский|молитва,безмолвие;' +
    'prp-simeon-stolpnik|prp|Симеон Столпник|терпение,подвиг;' +
    'prp-daniel-stolpnik|prp|Даниил Столпник|пост,молитва;' +
    'prp-feodosiy-velikiy|prp|Феодосий Великий|общежитие;' +
    'prp-avraamiy-rostovskiy|prp|Авраамий Ростовский|миссия;' +
    'prp-irinarh-rostovskiy|prp|Иринарх Ростовский|терпение,молитва;' +
    'prp-sergiy-obnorskiy|prp|Сергий Обнорский|пустынножительство;' +
    'prp-pavel-obnorskiy|prp|Павел Обнорский|молитва;' +
    'prp-kirill-belozerskiy|prp|Кирилл Белозерский|учение,монастырь;' +
    'prp-ferapont-belozerskiy|prp|Ферапонт Белозерский|север,молитва;' +
    'prp-dimitriy-prilutskiy|prp|Димитрий Прилуцкий|помощь,жилье;' +
    'prp-korniliy-komelskiy|prp|Корнилий Комельский|устав;' +
    'prp-kassian-uchenskiy|prp|Кассиан Учемский|мир,молитва;' +
    'mch-antipa|mch|Антипа Пергамский|зубная боль,здравие;' +
    'mch-polikarp|mch|Поликарп Смирнский|вера,терпение;' +
    'mch-tarasij|mch|Тарасий|защита,мужество;' +
    'mch-prokopiy|mch|Прокопий|помощь,вера;' +
    'mch-merkuriy|mch|Меркурий Смоленский|защита,воины;' +
    'mch-artemij|mch|Артемий Антиохийский|здравие;' +
    'mch-savva-stratilat|mch|Савва Стратилат|воины,мужество;' +
    'mch-viktor|mch|Виктор|терпение;' +
    'mch-modest|mch|Модест|животные,скот;' +
    'mch-flor|mch|Флор и Лавр|кони,животные;' +
    'mch-kosma|mch|Косма и Дамиан|врачи,бессребреники;' +
    'mch-kir|mch|Кир и Иоанн|здравие,помощь;' +
    'mch-gavriil-belostokskiy|mch|Гавриил Белостокский|дети,здравие;' +
    'prav-iulianiya|prav|Иулиания Лазаревская|семья,милосердие;' +
    'prav-ioann-russkiy|prav|Иоанн Русский|издалека,терпение;' +
    'prav-pavel-taganrogskiy|prav|Павел Таганрогский|помощь,жилье;' +
    'kn-feador-ushakov|kn|Феодор Ушаков|флот,воины;' +
    'kn-petr-fevroniya|kn|Пётр и Феврония|семья,брак;' +
    'kn-oleg-ryazanskiy|kn|Олег Рязанский|мир,отечество;' +
    'blzh-andrey|blzh|Андрей Христа ради юродивый|прозорливость;' +
    'blzh-maksim|blzh|Максим Московский|утешение;' +
    'blzh-ioann-vologodskiy|blzh|Иоанн Вологодский|помощь;' +
    'prp-simeon-pochaevskiy|prp|Симеон Почаевский|молитва;' +
    'prp-ioann-vyshenskiy|prp|Иоанн Вышенский|молитва,наставление;' +
    'prp-paisiy-velichkovskiy|prp|Паисий Величковский|молитва Иисусова;';

  var rows = more.split(';').filter(function (s) { return s; }).map(function (s) { return s.split('|'); });
  var T = window.__SAINT_T || { prav: '{n}! Моли Бога о нас.\n\nАминь.' };

  window.PRAYERS = (window.PRAYERS || []).concat(rows.map(function (row) {
    return {
      id: 'm-' + row[0],
      title: 'Молитва святому: ' + row[2],
      category: 'Святым',
      tags: ['святой'].concat((row[3] || '').split(',')),
      source: 'Краткое прошение по образцу — сверьте с молитвословом',
      verify: true,
      text: (T[row[1]] || T.prav).replace('{n}', row[2])
    };
  }));
})();
