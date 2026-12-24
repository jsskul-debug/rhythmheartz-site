/* RHYTHMHEARTZ 시즌 테마 (크리스마스 · 연말연시) — 기간이 지나면 스스로 꺼집니다.
   - 크리스마스: XMAS_END 전까지 / 연말연시: SEASON_END 전까지 (한국 시간)
   - 미리 보기: 주소 끝에 ?season=xmas · ?season=newyear · ?season=off */
(function () {
  var XMAS_END = Date.parse('2026-12-26T00:00:00+09:00');
  var SEASON_END = Date.parse('2027-01-04T00:00:00+09:00');

  var now = Date.now();
  var mode = now < XMAS_END ? 'xmas' : now < SEASON_END ? 'newyear' : 'off';
  var q = /[?&]season=(xmas|newyear|off)\b/.exec(location.search);
  if (q) mode = q[1];
  if (mode === 'off') return;

  var root = document.documentElement;
  root.classList.add('rhz-season', 'rhz-' + mode);
  var en = (root.getAttribute('lang') || '').toLowerCase().indexOf('en') === 0;

  var TEXT = {
    xmas: { b: 'MERRY CHRISTMAS', ko: '리듬하츠와 함께 춤추는 겨울', en: 'Dance through the winter with us' },
    newyear: { b: 'HAPPY NEW YEAR 2027', ko: '새해에도 리듬하츠와 함께', en: 'See you on the floor in 2027' }
  };
  var FLAKE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M12 2v20M3.3 7l17.4 10M20.7 7 3.3 17M12 5.5 9.8 3.6M12 5.5l2.2-1.9M12 18.5l-2.2 1.9M12 18.5l2.2 1.9"/></svg>';
  var STAR = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 1.5c.9 6.2 4.3 9.6 10.5 10.5-6.2.9-9.6 4.3-10.5 10.5-.9-6.2-4.3-9.6-10.5-10.5 6.2-.9 9.6-4.3 10.5-10.5z"/></svg>';

  function build() {
    if (document.getElementById('rhz-season-bar')) return;
    var t = TEXT[mode];
    var icon = mode === 'xmas' ? FLAKE : STAR;
    var bar = document.createElement('div');
    bar.id = 'rhz-season-bar';
    bar.innerHTML = icon + '<b>' + t.b + '</b><span>' + (en ? t.en : t.ko) + '</span>' + icon;
    document.body.insertBefore(bar, document.body.firstChild);
    snow();
  }

  function snow() {
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var c = document.createElement('canvas');
    c.id = 'rhz-season-snow';
    c.setAttribute('aria-hidden', 'true');
    document.body.appendChild(c);
    var ctx = c.getContext('2d');
    if (!ctx) return;
    var W = 0, H = 0, dpr = 1, flakes = [], raf = 0, last = 0;
    var gold = mode === 'newyear';

    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight;
      c.width = W * dpr; c.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(90, Math.max(26, W / 15)));
      while (flakes.length < n) flakes.push(make(true));
      flakes.length = n;
    }
    function make(anywhere) {
      var z = Math.random();
      return {
        x: Math.random() * W,
        y: anywhere ? Math.random() * H : -8,
        r: 0.9 + z * 2.4,
        v: 16 + z * 34,
        sway: 8 + Math.random() * 18,
        ph: Math.random() * 6.28,
        a: 0.3 + z * 0.5,
        g: gold && Math.random() < 0.35
      };
    }
    function frame(ts) {
      raf = requestAnimationFrame(frame);
      var dt = Math.min(0.05, (ts - last) / 1000 || 0);
      last = ts;
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.y += f.v * dt;
        f.ph += dt * 0.9;
        var x = f.x + Math.sin(f.ph) * f.sway;
        if (f.y > H + 8) { flakes[i] = make(false); continue; }
        ctx.globalAlpha = f.a;
        ctx.fillStyle = f.g ? '#F2D9A0' : '#FFFFFF';
        ctx.beginPath();
        ctx.arc(x, f.y, f.r, 0, 6.2832);
        ctx.fill();
      }
    }
    function start() { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } }
    function stop() { cancelAnimationFrame(raf); raf = 0; }

    size();
    window.addEventListener('resize', size);
    document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
    start();
  }

  if (document.body) build();
  else document.addEventListener('DOMContentLoaded', build);
})();
