/* Эффект снега в hero: canvas, лёгкий (аккуратно к CPU), с уважением к prefers-reduced-motion */
(function () {
  'use strict';

  var canvas = document.getElementById('snow');
  if (!canvas || !canvas.getContext) return;

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) { canvas.style.display = 'none'; return; }

  var ctx = canvas.getContext('2d');
  var flakes = [];
  var w = 0, h = 0, raf = null, running = true;

  function resize() {
    var hero = canvas.parentElement;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = hero.clientWidth;
    h = hero.clientHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seed();
  }

  function seed() {
    var count = Math.max(40, Math.min(140, Math.round((w * h) / 16000)));
    flakes = [];
    for (var i = 0; i < count; i++) {
      flakes.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 0.8 + Math.random() * 2.4,
        vy: 0.35 + Math.random() * 1.15,
        vx: -0.25 + Math.random() * 0.5,
        a: 0.35 + Math.random() * 0.5,
        ph: Math.random() * Math.PI * 2
      });
    }
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.ph += 0.01;
      f.x += f.vx + Math.sin(f.ph) * 0.35;
      f.y += f.vy;
      if (f.y > h + 4) { f.y = -4; f.x = Math.random() * w; }
      if (f.x > w + 4) f.x = -4;
      if (f.x < -4) f.x = w + 4;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, ' + f.a + ')';
      ctx.fill();
    }
    if (running) raf = window.requestAnimationFrame(draw);
  }

  function start() { if (!running) { running = true; draw(); } }
  function stop() { running = false; if (raf) window.cancelAnimationFrame(raf); }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stop(); else start();
  });

  var t = null;
  window.addEventListener('resize', function () {
    clearTimeout(t);
    t = setTimeout(resize, 200);
  });

  resize();
  draw();
})();
