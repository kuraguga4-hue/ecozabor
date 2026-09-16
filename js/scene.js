/* EcoZabor — интерактивная сцена «Как работает EcoZabor»: 7 этапов, автопрокрутка, ручной выбор */
(function () {
  'use strict';
  var root = document.getElementById('scene');
  if (!root) return;

  var SCENES = [
    { title: 'Дождь', chain: ['RAIN', 'RAINWATER COLLECTION', 'WATER TANK'], text: 'Осадки попадают на крышку модуля, стекают в канал сбора и наполняют полупрозрачный резервуар.', dur: 6000 },
    { title: 'Автоматический полив', chain: ['WATER TANK', 'PUMP', 'IRRIGATION TUBES', 'MOSS CASSETTE'], text: 'Насос подаёт воду по трубкам к верхней кромке кассеты. Полив включается по датчику влажности и поддерживает мох живым.', dur: 6500 },
    { title: 'Дренаж', chain: ['MOSS', 'DRAINAGE', 'WATER TANK'], text: 'Излишки воды не теряются: они собираются в лотке под кассетой и возвращаются в резервуар. Контур воды замкнут.', dur: 5500 },
    { title: 'Забор воздуха', chain: ['OUTDOOR AIR', 'MOSS CASSETTE'], text: 'Воздух с пылью втягивается через переднюю поверхность модуля — не мимо мха, а прямо в него.', dur: 5500 },
    { title: 'Сквозь мох', chain: ['MOSS LAYER', 'CASSETTE', 'AIR CHANNEL'], text: 'Вырез корпуса: поток проходит через слой живого мха и влагоудерживающую кассету в герметичный воздушный канал. Сколько частиц задерживает кассета — измерит стенд.', dur: 6500 },
    { title: 'Вентилятор и выход', chain: ['AIR CHANNEL', 'FAN', 'CLEAN AIR OUT'], text: 'Вентилятор с регулируемым расходом тянет воздух через кассету и выбрасывает его вверх. Расход задаётся и измеряется.', dur: 5500 },
    { title: 'Датчики и контроль', chain: ['SENSORS', 'CONTROLLER', 'DISPLAY'], text: 'Датчики влажности, температуры и давления управляют поливом и потоком; текущие показания выводятся на дисплей.', dur: 5500 }
  ];

  var titleEl = document.getElementById('scene-title');
  var textEl = document.getElementById('scene-text');
  var chainEl = document.getElementById('scene-chain');
  var bar = document.getElementById('scene-bar');
  var playBtn = document.getElementById('scene-play');
  var buttons = Array.prototype.slice.call(root.querySelectorAll('.scene-steps button'));
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var current = 0, timer = null, playing = !reduce, startedAt = 0, raf = null;

  function render(i) {
    current = i;
    var s = SCENES[i];
    root.setAttribute('data-scene', String(i + 1));
    titleEl.textContent = s.title;
    textEl.textContent = s.text;
    chainEl.innerHTML = s.chain.map(function (c, k) {
      return (k ? '<i aria-hidden="true">→</i>' : '') + '<span>' + c + '</span>';
    }).join('');
    buttons.forEach(function (b, k) { b.setAttribute('aria-pressed', String(k === i)); });
  }

  function tick() {
    if (!playing) return;
    var p = Math.min((performance.now() - startedAt) / SCENES[current].dur, 1);
    bar.style.transform = 'scaleX(' + p + ')';
    raf = requestAnimationFrame(tick);
  }

  function schedule() {
    clearTimeout(timer); cancelAnimationFrame(raf);
    if (!playing) { bar.style.transform = 'scaleX(0)'; return; }
    startedAt = performance.now();
    raf = requestAnimationFrame(tick);
    timer = setTimeout(function () { render((current + 1) % SCENES.length); schedule(); }, SCENES[current].dur);
  }

  function setPlaying(v) {
    playing = v;
    playBtn.textContent = v ? 'Пауза' : 'Продолжить';
    playBtn.setAttribute('aria-pressed', String(v));
    schedule();
  }

  buttons.forEach(function (b) {
    b.addEventListener('click', function () {
      render(parseInt(b.getAttribute('data-step'), 10) - 1);
      schedule();
    });
  });
  playBtn.addEventListener('click', function () { setPlaying(!playing); });

  // не крутить сцену, пока её не видно
  if ('IntersectionObserver' in window && !reduce) {
    var seen = false;
    new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { seen = true; if (playing) schedule(); }
        else { clearTimeout(timer); cancelAnimationFrame(raf); }
      });
    }, { threshold: 0.15 }).observe(root);
  }
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { clearTimeout(timer); cancelAnimationFrame(raf); } else if (playing) schedule();
  });

  render(reduce ? 4 : 0);
  if (reduce) { playing = false; playBtn.textContent = 'Показать по шагам'; playBtn.setAttribute('aria-pressed', 'false'); }
  else schedule();
})();
