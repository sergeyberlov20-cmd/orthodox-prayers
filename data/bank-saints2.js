/* Банк молитв святым: часть 2 (компактный формат) + сборка всех записей. */
(function () {
  'use strict';

  var more =
    'svt-aleksiy|svt|Алексий Московский|москва,молитва;' +
    'svt-petr-mosk|svt|Пётр Московский|москва,церковь;' +
    'svt-filipp-mosk|svt|Филипп Московский|москва,правда;' +
    'svt-iona|svt|Иона Московский|москва,чудо;' +
    'svt-makariy-mosk|svt|Макарий Московский|миссия,вера;' +
    'svt-nikolay-serbskiy|svt|Николай Сербский|наставление;' +
    'svt-savva-serbskiy|svt|Савва Сербский|просвещение;' +
    'svt-grigoriy-palama|svt|Григорий Палама|молитва,свет;' +
    'svt-mark-efesskiy|svt|Марк Ефесский|вера,твердость;' +
    'svt-ambrosiy-mediolanskiy|svt|Амвросий Медиоланский|наставление;' +
    'svt-kirill-aleksandriyskiy|svt|Кирилл Александрийский|вера,учение;' +
    'svt-kirill-ierusalimskiy|svt|Кирилл Иерусалимский|учение;' +
    'prp-aleksandr-svirskiy|prp|Александр Свирский|помощь,молитва;' +
    'prp-siluan|prp|Силуан Афонский|смирение,молитва;' +
    'prp-paisiy|prp|Паисий Святогорец|совет,утешение;' +
    'prp-porfiriy|prp|Порфирий Кавсокаливит|наставление;' +
    'prp-efrem-sirin|prp|Ефрем Сирин|покаяние,слезы;' +
    'prp-isaak-sirin|prp|Исаак Сирин|молитва,милость;' +
    'prp-makariy-velikiy|prp|Макарий Великий|молитва,трезвение;' +
    'prp-ioann-kassian|prp|Иоанн Кассиан|борьба со страстьми;' +
    'prp-varsonofiy|prp|Варсонофий Оптинский|совет,молитва;' +
    'prp-anatoliy|prp|Анатолий Оптинский|утешение;' +
    'prp-nektariy|prp|Нектарий Оптинский|терпение;' +
    'prp-nikon|prp|Никон Оптинский|исповедь,совет;' +
    'prp-ioann-karpafskiy|prp|Иоанн Карпафский|молитва;' +
    'prp-ioann-damaskin|prp|Иоанн Дамаскин|вера,песнопение;' +
    'prp-feador-osvyashchennyy|prp|Феодор Освященный|пост,подвиг;' +
    'prp-alipiy-pecherskiy|prp|Алипий Печерский|иконопись;' +
    'prp-feodosiy-pecherskiy|prp|Феодосий Печерский|монашество;' +
    'prp-antoniy-pecherskiy|prp|Антоний Печерский|основание,молитва;' +
    'prp-nestor-letopisets|prp|Нестор Летописец|учение,память;' +
    'prp-grigoriy-chudotvorets|prp|Григорий Чудотворец|вера,чудо;' +
    'prp-german-alyaskinskiy|prp|Герман Аляскинский|миссия;' +
    'prp-german-valaamskiy|prp|Герман Валаамский|север,молитва;' +
    'prp-zosima-solovetskiy|prp|Зосима Соловецкий|монастырь;' +
    'prp-savvatiy-solovetskiy|prp|Савватий Соловецкий|север,подвиг;' +
    'prp-aleksandr-oshevenskiy|prp|Александр Ошевенский|помощь;' +
    'prp-nil-stolobenskiy|prp|Нил Столобенский|покаяние;' +
    'prp-tihon-kaluzhskiy|prp|Тихон Калужский|помощь,жилье;' +
    'prp-sergiy-radonezhskiy-2|prp|Сергий Радонежский (Церковь)|помощь;' +
    'blzh-vasiliy|blzh|Василий Блаженный|юродство,смелость;' +
    'blzh-ioann|blzh|Иоанн Блаженный|терпение;' +
    'mch-trifon|mch|Трифон|беды,помощь;' +
    'mch-hristofor|mch|Христофор|вера,мужество;' +
    'mch-artemiy|prav|Артемий Веркольский|здравие,дети;' +
    'ap-timofey|ap|Тимофей|наставничество;' +
    'ap-tit|ap|Тит|церковь,служение;' +
    'ap-sila|ap|Сила|проповедь;' +
    'ap-akila|ap|Акила и Прискилла|семья,труд;' +
    'pror-malihiy|pror|Малахия|вера;' +
    'pror-avvakum|pror|Аввакум|терпение;' +
    'pror-zaHariya|pror|Захария Серповидец|вера;' +
    'pror-ieseia-2|pror|Осия|покаяние;' +
    'kn-mihail-tverskoy|kn|Михаил Тверской|отечество;' +
    'kn-vasiliy|kn|Василий Ярославский|мир;' +
    'kn-konstantin|kn|Константин Муромский|дети,вера;' +
    'prav-simeon|prav|Симеон Богоприимец|встреча,мир;' +
    'prav-anna|prav|Анна Пророчица|терпение;' +
    'prav-moisey-murin|prav|Моисей Мурин|покаяние;' +
    'prav-aleksey-chelovek|prav|Алексий, человек Божий|смирение;';

  var rows = more.split(';').filter(function (s) { return s; }).map(function (s) { return s.split('|'); });
  var list = (window.__SAINT_ROWS || []).concat(rows);
  var T = window.__SAINT_T || { prav: '{n}! Моли Бога о нас.\n\nАминь.' };

  var built = list.map(function (row) {
    var id = row[0], kind = row[1], name = row[2], tags = (row[3] || '').split(',');
    return {
      id: 'm-' + id,
      title: 'Молитва святому: ' + name,
      category: 'Святым',
      tags: ['святой'].concat(tags),
      source: 'Краткое прошение по образцу — сверьте с молитвословом',
      verify: true,
      text: (T[kind] || T.prav).replace('{n}', name)
    };
  });

  window.PRAYERS = (window.PRAYERS || []).concat(built);
})();
