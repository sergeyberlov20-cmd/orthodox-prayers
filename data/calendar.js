/* Православный календарь: неподвижные праздники + переходящие (от Пасхи).
   Даты даны по гражданскому (новому) стилю. prayerId связывает праздник с молитвой/тропарём. */
window.FEASTS_FIXED = [
  { m: 1, d: 7,  title: 'Рождество Христово', type: 'great', prayerId: 'tropar-rozhdestvo' },
  { m: 1, d: 14, title: 'Обрезание Господне, свт. Василия Великого', type: 'feast' },
  { m: 1, d: 19, title: 'Крещение Господне (Богоявление)', type: 'great', prayerId: 'tropar-kreshchenie' },
  { m: 2, d: 15, title: 'Сретение Господне', type: 'great', prayerId: 'tropar-sretenie' },
  { m: 3, d: 8,  title: 'Обретение главы Иоанна Предтечи', type: 'feast' },
  { m: 4, d: 7,  title: 'Благовещение Пресвятой Богородицы', type: 'great', prayerId: 'bogoroditse-devo-raduysya' },
  { m: 5, d: 6,  title: 'Вмч. Георгия Победоносца', type: 'saint' },
  { m: 5, d: 9,  title: 'Свт. Николая, архиеп. Мир Ликийских (перенесение мощей)', type: 'saint' },
  { m: 5, d: 22, title: 'Свт. Николая Чудотворца (летний)', type: 'saint', prayerId: 'svyatitelyu-nikolayu' },
  { m: 7, d: 7,  title: 'Рождество Иоанна Предтечи', type: 'great' },
  { m: 7, d: 12, title: 'Святых первоверховных апостолов Петра и Павла', type: 'great' },
  { m: 7, d: 18, title: 'Прп. Сергия Радонежского (обретение мощей)', type: 'saint', prayerId: 'sergiyu-radonezhskomu' },
  { m: 8, d: 2,  title: 'Прор. Илии', type: 'feast' },
  { m: 8, d: 9,  title: 'Вмч. и целителя Пантелеимона', type: 'saint', prayerId: 'panteleimonu' },
  { m: 8, d: 19, title: 'Преображение Господне', type: 'great', prayerId: 'tropar-preobrazhenie' },
  { m: 8, d: 28, title: 'Успение Пресвятой Богородицы', type: 'great', prayerId: 'tropar-uspenie' },
  { m: 9, d: 11, title: 'Усекновение главы Иоанна Предтечи', type: 'great' },
  { m: 9, d: 21, title: 'Рождество Пресвятой Богородицы', type: 'great', prayerId: 'tropar-rozhdestvo-bogorodicy' },
  { m: 9, d: 27, title: 'Воздвижение Креста Господня', type: 'great', prayerId: 'tropar-vozdvizhenie' },
  { m: 10, d: 8,  title: 'Прп. Сергия Радонежского (преставление)', type: 'saint', prayerId: 'sergiyu-radonezhskomu' },
  { m: 10, d: 14, title: 'Покров Пресвятой Богородицы', type: 'great', prayerId: 'tropar-pokrov' },
  { m: 11, d: 4,  title: 'Казанской иконы Божией Матери', type: 'feast' },
  { m: 11, d: 21, title: 'Собор Архистратига Михаила и прочих Небесных Сил', type: 'great' },
  { m: 11, d: 22, title: 'Блж. Матроны Московской', type: 'saint', prayerId: 'matrone-moskovskoy' },
  { m: 11, d: 28, title: 'Мчч. и исп. Гурия, Самона и Авива', type: 'saint' },
  { m: 12, d: 4,  title: 'Введение во храм Пресвятой Богородицы', type: 'great', prayerId: 'tropar-vvedenie' },
  { m: 12, d: 19, title: 'Свт. Николая Чудотворца (зимний)', type: 'great', prayerId: 'svyatitelyu-nikolayu' },
  { m: 12, d: 25, title: 'Свт. Спиридона Тримифунтского', type: 'saint' }
];

/* Юлианская Пасха (алгоритм Меёса) -> перевод в гражданский стиль (+13 дней для 1900-2099) */
window.orthodoxEaster = function (year) {
  var a = year % 4, b = year % 7, c = year % 19;
  var d = (19 * c + 15) % 30;
  var e = (2 * a + 4 * b - d + 34) % 7;
  var month = Math.floor((d + e + 114) / 31);
  var day = ((d + e + 114) % 31) + 1;
  var dt = new Date(Date.UTC(year, month - 1, day));
  dt.setUTCDate(dt.getUTCDate() + 13);
  return dt;
};

window.MOVABLE_DEFS = [
  { offset: -49, title: 'Прощёное воскресенье', type: 'feast' },
  { offset: -8,  title: 'Лазарева суббота', type: 'feast' },
  { offset: -7,  title: 'Вход Господень в Иерусалим', type: 'great' },
  { offset: 0,   title: 'Пасха Христова. Светлое Христово Воскресение', type: 'great', prayerId: 'tropar-pasha' },
  { offset: 9,   title: 'Радоница (поминовение усопших)', type: 'feast', prayerId: 'o-usopshih' },
  { offset: 39,  title: 'Вознесение Господне', type: 'great', prayerId: 'tropar-voznesenie' },
  { offset: 49,  title: 'День Святой Троицы. Пятидесятница', type: 'great', prayerId: 'tsaryu-nebesnyy' }
];

window.feastsForYear = function (year) {
  var out = [];
  window.FEASTS_FIXED.forEach(function (f) {
    out.push({ date: new Date(year, f.m - 1, f.d), title: f.title, type: f.type, prayerId: f.prayerId || '' });
  });
  var easter = window.orthodoxEaster(year);
  window.MOVABLE_DEFS.forEach(function (m) {
    var d = new Date(easter.getTime());
    d.setDate(d.getDate() + m.offset);
    out.push({ date: d, title: m.title, type: m.type, prayerId: m.prayerId || '' });
  });
  out.sort(function (x, y) { return x.date - y.date; });
  return out;
};
