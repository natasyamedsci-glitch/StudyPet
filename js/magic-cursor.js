/**
 * STUDYPET — Magical Pixel Cursor
 * - Kursor pixel-art ungu (panah+bintang, tangan, hourglass, I-beam, dll.)
 *   digambar lewat grid karakter -> SVG data-URI (tanpa file gambar!)
 * - Trail sparkle di canvas saat kursor digerakkan + ledakan bintang saat klik
 * - Kucing tidur muncul kalau kursor diam > 20 detik
 *
 * Kontrol dari console / Settings:
 *   window.magicCursor.setEnabled(true|false)
 *   window.magicCursor.setTrail(true|false)
 *   window.magicCursor.setStyle('star' | 'paw')
 */
(function () {
  'use strict';

  /* ---------- Palet ---------- */
  const PAL = {
    O: '#2e1065', // outline (otomatis)
    L: '#f3e8ff', // lavender terang
    S: '#c4b5fd', // lavender shade
    P: '#a78bfa', // ungu
    B: '#a5b4fc', // lensa biru
    G: '#fbbf24', // emas
    Y: '#f2a65a', // oranye kucing
    W: '#ffffff', // putih
    K: '#f9a8d4', // pink
    C: '#c4a7f5', // awan
    Z: '#8b5cf6'  // zzz
  };
  const N = 16;      // grid 16x16
  const SCALE = 2;   // tampil 32x32 px

  /* ---------- Helper grid ---------- */
  const blank = () => Array.from({ length: N }, () => Array(N).fill('.'));
  const fromRows = (rows) => {
    const g = blank();
    rows.forEach((r, y) => { for (let x = 0; x < N && x < r.length; x++) g[y][x] = r[x]; });
    return g;
  };
  const set = (g, x, y, c) => { if (x >= 0 && y >= 0 && x < N && y < N) g[y][x] = c; };
  const plus = (g, cx, cy, c) => {
    set(g, cx, cy, c); set(g, cx - 1, cy, c); set(g, cx + 1, cy, c);
    set(g, cx, cy - 1, c); set(g, cx, cy + 1, c);
  };
  const rotate90 = (g) => {
    const r = blank();
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) r[x][N - 1 - y] = g[y][x];
    return r;
  };
  const flipX = (g) => g.map(row => row.slice().reverse());

  // Outline otomatis di sekeliling pixel berisi (kecuali 'Z' = dekorasi)
  function outline(g) {
    const out = g.map(r => r.slice());
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      if (g[y][x] !== '.') continue;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (Math.abs(dx) + Math.abs(dy) !== 1) continue; // 4-neighbour
        const c = (g[y + dy] || [])[x + dx];
        if (c && c !== '.' && c !== 'Z') out[y][x] = 'O';
      }
    }
    return out;
  }

  // Grid -> SVG data URI (run-length per baris)
  function toURI(g) {
    let rects = '';
    for (let y = 0; y < N; y++) {
      let x = 0;
      while (x < N) {
        const c = g[y][x];
        if (c === '.') { x++; continue; }
        let w = 1;
        while (x + w < N && g[y][x + w] === c) w++;
        rects += `<rect x='${x}' y='${y}' width='${w}' height='1' fill='${PAL[c]}'/>`;
        x += w;
      }
    }
    const px = N * SCALE;
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${px}' height='${px}' viewBox='0 0 ${N} ${N}' shape-rendering='crispEdges'>${rects}</svg>`;
    return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
  }

  /* ---------- Desain kursor (fill saja, outline otomatis) ---------- */
  function arrowBase() {
    const g = fromRows([
      '................',
      '.L..............',
      '.LL.............',
      '.LLL............',
      '.LLLL...........',
      '.LLLLL..........',
      '.LLLLLL.........',
      '.LLLLLLL........',
      '.LLLLLLLL.......',
      '.LLLLLLLLL......',
      '.LLLLLLLLLL.....',
      '.LLLLLLL........',
      '.LLLSLLL........',
      '.LL..SLLL.......',
      '.L...SLLL.......',
      '......SS........'
    ]);
    // bevel: pixel paling kanan tiap baris badan jadi shade
    for (let y = 2; y <= 10; y++) {
      let last = -1;
      for (let x = 0; x < N; x++) if (g[y][x] === 'L') last = x;
      if (last > 0) g[y][last] = 'S';
    }
    return g;
  }
  const arrowStar = () => { const g = arrowBase(); plus(g, 13, 12, 'G'); return g; };
  const arrowPaw = () => {
    const g = arrowBase();
    [[11, 11], [13, 11], [10, 12], [14, 12]].forEach(([x, y]) => set(g, x, y, 'K'));
    [[11, 13], [12, 13], [13, 13], [10, 14], [11, 14], [12, 14], [13, 14], [14, 14]]
      .forEach(([x, y]) => set(g, x, y, 'K'));
    return g;
  };

  function hand() {
    const g = fromRows([
      '................',
      '....LL..........',
      '....LL..........',
      '....LL..........',
      '....LL..........',
      '....LLLLL.......',
      '....LLLLLLL.....',
      '.LL.LLLLLLLLL...',
      '.LLLLLLLLLLLL...',
      '..LLLLLLLLLLL...',
      '..LLLLLLLLLLL...',
      '...LLLLLLLLL....',
      '...LLLLLLLLL....',
      '....SSSSSSS.....',
      '................',
      '................'
    ]);
    plus(g, 13, 3, 'G');
    return g;
  }

  function hourglass() {
    const g = fromRows([
      '................',
      '..PPPPPPPPPPPP..',
      '..PPPPPPPPPPPP..',
      '...LLLLLLLLLL...',
      '...LLGGGGGGLL...',
      '....LLGGGGLL....',
      '.....LLGGLL.....',
      '......LGGL......',
      '......LGGL......',
      '.....LLGGLL.....',
      '....LLLGGLLL....',
      '...LLLGGGGLLL...',
      '...LLGGGGGGLL...',
      '..PPPPPPPPPPPP..',
      '..PPPPPPPPPPPP..',
      '................'
    ]);
    return g;
  }

  function ibeam() {
    const g = blank();
    for (let x = 4; x <= 11; x++) { set(g, x, 1, 'P'); set(g, x, 14, 'P'); }
    for (let y = 2; y <= 13; y++) { set(g, 7, y, 'L'); set(g, 8, y, 'S'); }
    set(g, 7, 1, 'G'); set(g, 8, 1, 'G'); set(g, 7, 14, 'G'); set(g, 8, 14, 'G');
    return g;
  }

  function crosshair() {
    const g = blank();
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const d = Math.hypot(x - 7.5, y - 7.5);
      if (d >= 4.2 && d <= 5.6) g[y][x] = 'P';
    }
    for (let i = 0; i <= 1; i++) {
      [7, 8].forEach(c => { set(g, c, i, 'S'); set(g, c, 15 - i, 'S'); set(g, i, c, 'S'); set(g, 15 - i, c, 'S'); });
    }
    [[7, 7], [8, 7], [7, 8], [8, 8]].forEach(([x, y]) => set(g, x, y, 'G'));
    return g;
  }

  function magnifier() {
    const g = blank();
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const d = Math.hypot(x - 6.5, y - 6.5);
      if (d <= 3.4) g[y][x] = 'B';
      else if (d <= 5.2) g[y][x] = 'P';
    }
    set(g, 4, 4, 'W'); set(g, 5, 4, 'W'); set(g, 4, 5, 'W');
    for (let i = 10; i <= 14; i++) { set(g, i, i, 'P'); set(g, i, i - 1, 'S'); }
    return g;
  }

  function arrowHeadUp(g) { // kepala panah ke atas, pusat grid 7.5
    set(g, 7, 1, 'P'); set(g, 8, 1, 'P');
    for (let x = 6; x <= 9; x++) set(g, x, 2, 'P');
    for (let x = 5; x <= 10; x++) set(g, x, 3, 'P');
  }
  function moveCursor() {
    let g = blank();
    for (let y = 3; y <= 12; y++) { set(g, 7, y, 'P'); set(g, 8, y, 'P'); }
    for (let x = 3; x <= 12; x++) { set(g, x, 7, 'P'); set(g, x, 8, 'P'); }
    const heads = blank(); arrowHeadUp(heads);
    let h = heads;
    for (let r = 0; r < 4; r++) {
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (h[y][x] !== '.') g[y][x] = h[y][x];
      h = rotate90(h);
    }
    [[7, 7], [8, 7], [7, 8], [8, 8]].forEach(([x, y]) => set(g, x, y, 'G'));
    return g;
  }

  function doubleArrowV() {
    const g = blank();
    for (let y = 3; y <= 12; y++) { set(g, 7, y, 'S'); set(g, 8, y, 'S'); }
    arrowHeadUp(g);
    const d = blank(); arrowHeadUp(d);
    const down = rotate90(rotate90(d));
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (down[y][x] !== '.') g[y][x] = down[y][x];
    return g;
  }

  function notAllowed() {
    const g = blank();
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const d = Math.hypot(x - 7.5, y - 7.5);
      if (d >= 4.6 && d <= 6.6) g[y][x] = 'K';
      if (Math.abs(x - y) <= 1 && d <= 6) g[y][x] = 'K';
    }
    return g;
  }

  function diagResize() { // nwse
    const g = blank();
    for (let i = 2; i <= 13; i++) { set(g, i, i, 'S'); set(g, i + 1, i, 'S'); }
    for (let i = 1; i <= 5; i++) {
      set(g, i, 1, 'P'); set(g, 1, i, 'P');
      set(g, 14 - i + 1, 14, 'P'); set(g, 14, 14 - i + 1, 'P');
    }
    return g;
  }

  function sleepingCat() {
    const g = fromRows([
      '........ZZZ.....',
      '..........Z.....',
      '.........Z......',
      '........ZZZ.....',
      '..Y..Y..........',
      '..YYYYY.........',
      '.WWWWWWYYYYYY...',
      '.WOWWOWYYYYYYY..',
      '.WWKWWWWWWYYYYY.',
      '..WWWWWWWWWWWY..',
      '..WWWWWWWWWWW...',
      '.CCCCCCCCCCCCCC.',
      'CCCCCCCCCCCCCCCC',
      '.CCCCCCCCCCCCC..',
      '................',
      '................'
    ]);
    return g;
  }

  /* ---------- Bangun semua kursor ---------- */
  const SPEC = {
    // nama: [fungsi-grid, hotspotX, hotspotY (dalam grid 16)]
    arrowStar: [arrowStar, 1, 1],
    arrowPaw: [arrowPaw, 1, 1],
    pointer: [hand, 4, 1],
    wait: [hourglass, 8, 8],
    text: [ibeam, 8, 8],
    cross: [crosshair, 8, 8],
    help: [magnifier, 6, 6],
    move: [moveCursor, 8, 8],
    no: [notAllowed, 8, 8],
    ns: [doubleArrowV, 8, 8],
    ew: [() => rotate90(doubleArrowV()), 8, 8],
    nwse: [diagResize, 8, 8],
    nesw: [() => flipX(diagResize()), 8, 8],
    sleep: [sleepingCat, 6, 8]
  };

  const CUR = {};
  Object.keys(SPEC).forEach(k => {
    const [fn, hx, hy] = SPEC[k];
    CUR[k] = { uri: toURI(outline(fn())), hx: hx * SCALE, hy: hy * SCALE };
  });
  const cur = (k, fallback) => `${CUR[k].uri} ${CUR[k].hx} ${CUR[k].hy}, ${fallback}`;

  /* ---------- Pengaturan (localStorage terpisah dari dataStore) ---------- */
  const KEY = 'studypet_magic_cursor';
  const prefs = { enabled: true, trail: true, style: 'star' };
  try { Object.assign(prefs, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* abaikan */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch (e) { /* abaikan */ } };

  const finePointer = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- CSS kursor ---------- */
  const styleEl = document.createElement('style');
  styleEl.id = 'magic-cursor-style';

  function buildCSS() {
    const def = prefs.style === 'paw' ? 'arrowPaw' : 'arrowStar';
    return `
html.mc-on, html.mc-on * { cursor: ${cur(def, 'default')} !important; }
html.mc-on a, html.mc-on button, html.mc-on label, html.mc-on select, html.mc-on summary,
html.mc-on [onclick], html.mc-on [role="button"], html.mc-on .btn, html.mc-on .nav-link,
html.mc-on .mobile-nav-item, html.mc-on [style*="cursor: pointer"], html.mc-on [style*="cursor:pointer"],
html.mc-on input[type="checkbox"], html.mc-on input[type="radio"], html.mc-on input[type="file"],
html.mc-on input[type="range"], html.mc-on input[type="submit"]
  { cursor: ${cur('pointer', 'pointer')} !important; }
html.mc-on input:not([type]), html.mc-on input[type="text"], html.mc-on input[type="number"],
html.mc-on input[type="search"], html.mc-on input[type="email"], html.mc-on input[type="password"],
html.mc-on input[type="date"], html.mc-on input[type="time"], html.mc-on input[type="datetime-local"],
html.mc-on textarea, html.mc-on [contenteditable="true"]
  { cursor: ${cur('text', 'text')} !important; }
html.mc-on [draggable="true"], html.mc-on [style*="cursor: move"], html.mc-on [style*="cursor: grab"]
  { cursor: ${cur('move', 'move')} !important; }
html.mc-on [style*="cursor: crosshair"] { cursor: ${cur('cross', 'crosshair')} !important; }
html.mc-on [style*="cursor: help"] { cursor: ${cur('help', 'help')} !important; }
html.mc-on [style*="cursor: ns-resize"] { cursor: ${cur('ns', 'ns-resize')} !important; }
html.mc-on [style*="cursor: ew-resize"] { cursor: ${cur('ew', 'ew-resize')} !important; }
html.mc-on button:disabled, html.mc-on [disabled], html.mc-on [aria-disabled="true"],
html.mc-on [style*="not-allowed"]
  { cursor: ${cur('no', 'not-allowed')} !important; }
html.mc-on.mc-busy, html.mc-on.mc-busy * { cursor: ${cur('wait', 'wait')} !important; }
html.mc-on.mc-sleep, html.mc-on.mc-sleep * { cursor: ${cur('sleep', 'default')} !important; }
`;
  }

  /* ---------- Trail sparkle (canvas) ---------- */
  const CELL = 3;
  const COLORS = ['#c4b5fd', '#a78bfa', '#f9a8d4', '#fbbf24', '#ffffff', '#ddd6fe'];
  let canvas, ctx, W = 0, H = 0, dpr = 1;
  let parts = [];
  let raf = 0, lastT = 0;
  let lastX = null, lastY = null, acc = 0;

  function makeCanvas() {
    canvas = document.createElement('canvas');
    canvas.id = 'magic-cursor-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2147483000;';
    document.body.appendChild(canvas);
    ctx = canvas.getContext('2d');
    resize();
  }
  function resize() {
    if (!canvas) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[(Math.random() * arr.length) | 0];

  function spawn(x, y, vx, vy, opts) {
    if (parts.length > 160) parts.shift();
    parts.push(Object.assign({
      x, y, vx, vy,
      life: 0, max: rand(26, 48),
      size: Math.random() < 0.5 ? 1 : 2,
      star: Math.random() < 0.55,
      color: pick(COLORS),
      twinkle: Math.random() * 6
    }, opts || {}));
    if (!raf) { lastT = performance.now(); raf = requestAnimationFrame(tick); }
  }

  function drawPixel(x, y, s, color, star) {
    const px = Math.round(x / CELL) * CELL, py = Math.round(y / CELL) * CELL;
    const u = CELL * s;
    ctx.fillStyle = color;
    if (star) {
      ctx.fillRect(px, py, u, u);
      ctx.fillRect(px - u, py, u, u); ctx.fillRect(px + u, py, u, u);
      ctx.fillRect(px, py - u, u, u); ctx.fillRect(px, py + u, u, u);
    } else {
      ctx.fillRect(px, py, u, u);
    }
  }

  function tick(t) {
    const dt = Math.min((t - lastT) / 16.67, 3);
    lastT = t;
    ctx.clearRect(0, 0, W, H);
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.life += dt;
      if (p.life >= p.max) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt;
      p.vx *= 0.97; p.vy = p.vy * 0.97 - 0.01 * dt; // melayang pelan ke atas
      const k = 1 - p.life / p.max;
      ctx.globalAlpha = Math.max(0, Math.min(1, k * 1.4));
      // berkedip + mengecil jadi titik di akhir hidup
      const blink = Math.sin((p.life + p.twinkle) * 0.9) > -0.6;
      if (!blink) continue;
      drawPixel(p.x, p.y, p.size, p.color, p.star && k > 0.35);
    }
    ctx.globalAlpha = 1;
    raf = parts.length ? requestAnimationFrame(tick) : 0;
    if (!raf) ctx.clearRect(0, 0, W, H);
  }

  function trailActive() {
    return prefs.enabled && prefs.trail && !reduceMotion &&
      !document.body.classList.contains('focus-lock-active');
  }

  function onMove(e) {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    wake();
    if (!trailActive()) { lastX = null; return; }
    if (lastX === null) { lastX = e.clientX; lastY = e.clientY; return; }
    const dx = e.clientX - lastX, dy = e.clientY - lastY;
    const dist = Math.hypot(dx, dy);
    acc += dist;
    const GAP = 12;
    while (acc >= GAP) {
      acc -= GAP;
      const f = Math.random();
      spawn(
        lastX + dx * f + rand(-4, 4), lastY + dy * f + rand(-4, 4),
        rand(-0.5, 0.5) - dx * 0.02, rand(-0.6, 0.1) - dy * 0.02
      );
    }
    lastX = e.clientX; lastY = e.clientY;
  }

  function burst(x, y) {
    for (let i = 0; i < 12; i++) {
      const a = (Math.PI * 2 * i) / 12 + rand(-0.2, 0.2), s = rand(1.2, 2.8);
      spawn(x, y, Math.cos(a) * s, Math.sin(a) * s, { max: rand(24, 40) });
    }
    for (let i = 0; i < 3; i++) {
      const a = rand(0, Math.PI * 2), s = rand(0.6, 1.6);
      spawn(x, y, Math.cos(a) * s, Math.sin(a) * s - 0.5,
        { star: true, size: 2, color: '#fbbf24', max: rand(34, 50) });
    }
  }
  function onDown(e) {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    wake();
    if (trailActive()) burst(e.clientX, e.clientY);
  }

  /* ---------- Idle -> kucing tidur ---------- */
  let idleTimer = 0;
  const root = document.documentElement;
  function wake() {
    if (root.classList.contains('mc-sleep')) root.classList.remove('mc-sleep');
    clearTimeout(idleTimer);
    if (prefs.enabled) idleTimer = setTimeout(() => root.classList.add('mc-sleep'), 20000);
  }

  /* ---------- Status loading (opsional) ---------- */
  // Panggil window.magicCursor.busy(true/false) untuk memunculkan hourglass.
  function busy(on) { root.classList.toggle('mc-busy', !!on); }

  /* ---------- API publik ---------- */
  function apply() {
    styleEl.textContent = buildCSS();
    root.classList.toggle('mc-on', prefs.enabled && finePointer);
    if (!prefs.enabled) { root.classList.remove('mc-sleep'); clearTimeout(idleTimer); }
    else wake();
  }
  const api = {
    prefs,
    setEnabled(v) { prefs.enabled = !!v; save(); apply(); },
    setTrail(v) { prefs.trail = !!v; save(); },
    setStyle(v) { prefs.style = v === 'paw' ? 'paw' : 'star'; save(); apply(); },
    busy,
    burst
  };
  window.magicCursor = api;

  function init() {
    if (!finePointer) return; // HP / tablet: tidak ada kursor
    document.head.appendChild(styleEl);
    makeCanvas();
    apply();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('keydown', wake, { passive: true });
    document.addEventListener('mouseleave', () => { lastX = null; });
  }

  if (document.body) init();
  else document.addEventListener('DOMContentLoaded', init);
})();
