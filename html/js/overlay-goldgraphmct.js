/* ── MCT "Real Time Gold Graph" (Gold Graph Check, MCT theme) ───────────────
   Used instead of the generic #gold-graph-check panel when data-theme-name="mct"
   (hooks in overlay-goldgraphcheck.js: ggcAnimateIn/Out + the top of ggcRenderChart,
   so it shares that file's data fetch: V2 Gold Info API, else the /positions log).
   Coordinates are the 1920x1080 canvas, taken from mct_ingamegoldcurve_reference.png.
   Graph = gold DIFFERENCE over the game: a blue baseline (0), the line is CYAN while
   team 1 (top logo) leads and YELLOW while team 2 (bottom logo) leads. Y axis is
   symmetric around the baseline in nice steps (S, 2S, 3S); X axis runs 0 -> now with
   a gridline + label every 5 minutes.
   Logos: from the game API (camp.team_simple_name -> assets/team/logos/<TRI>.png);
   if NEITHER loads, the Match Board's teams are used instead. */
const ggmPanel = (function () {
  const SVGNS = 'http://www.w3.org/2000/svg';
  const PL = 663, PT = 834, PW = 480, PH = 187;           /* plot box (page coords) */
  const ROWS = 6, BASE_ROW = 3, BASE_Y = PT + PH * BASE_ROW / ROWS;
  const CYAN = '#43fff0', YELLOW = '#ffe100';
  const E = 'cubic-bezier(.2,.9,.1,1)';
  const root = document.getElementById('ggm-root');
  let built = false, shown = false, drawn = false, busy = Promise.resolve();
  let c1 = '', c2 = '', liveDiff = null;   /* liveDiff = camp1 - camp2 team gold from the live feed, used to sanity-check the recorded series' sign */
  const el = {};

  const mk = (tag, id, cls) => { const e = document.createElement(tag); if (id) e.id = id; if (cls) e.className = cls; return e; };
  const sv = (tag, attrs) => { const e = document.createElementNS(SVGNS, tag); Object.keys(attrs || {}).forEach(k => e.setAttribute(k, attrs[k])); return e; };

  function build() {
    if (built || !root) return; built = true;
    const bk = mk('img', 'ggm-backer'); bk.src = '/assets/overlay/MCT/ingame/mct_ingamegoldcurve_backer.png'; bk.alt = '';
    const ti = mk('div', 'ggm-title'); ti.textContent = 'REAL TIME GOLD GRAPH';
    const ic = mk('img', 'ggm-icon'); ic.src = '/assets/overlay/MCT/ingame/mct_ingamegoldcurve_goldicon.png'; ic.alt = '';
    const m1 = mk('div', 'ggm-mark1'), m2 = mk('div', 'ggm-mark2');
    const l1 = mk('img', 'ggm-logo1', 'ggm-logo'), l2 = mk('img', 'ggm-logo2', 'ggm-logo');
    [l1, l2].forEach(i => { i.alt = ''; i.style.display = 'none'; });
    const svg = sv('svg', { id: 'ggm-chart', viewBox: '610 748 701 309', width: 701, height: 309 });
    svg.innerHTML = `
      <defs>
        <linearGradient id="ggmPlotBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a9cb0" stop-opacity=".20"/><stop offset="1" stop-color="#2864e6" stop-opacity=".36"/></linearGradient>
        <linearGradient id="ggmLineGrad" gradientUnits="userSpaceOnUse" x1="0" y1="${PT}" x2="0" y2="${PT + PH}">
          <stop offset="0" stop-color="${CYAN}"/><stop offset="0.5" stop-color="${CYAN}"/><stop offset="0.5" stop-color="${YELLOW}"/><stop offset="1" stop-color="${YELLOW}"/>
        </linearGradient>
        <clipPath id="ggmClip"><rect x="${PL}" y="${PT}" width="${PW}" height="${PH}"/></clipPath>
      </defs>
      <rect id="ggm-plotbg" x="${PL}" y="${PT}" width="${PW}" height="${PH}" fill="url(#ggmPlotBg)"/>
      <g id="ggm-grid"></g>
      <line id="ggm-baseline" x1="${PL}" x2="${PL + PW}" y1="${BASE_Y}" y2="${BASE_Y}" stroke="#3f8cff" stroke-width="1.5"/>
      <path id="ggm-line" fill="none" stroke="url(#ggmLineGrad)" stroke-width="1.6" stroke-linejoin="round" clip-path="url(#ggmClip)"/>
      <g id="ggm-ylabels"></g><g id="ggm-xlabels"></g>`;
    [bk, svg, ti, ic, m1, m2, l1, l2].forEach(n => root.appendChild(n));
    Object.assign(el, { bk, ti, ic, m1, m2, l1, l2, svg, grid: svg.querySelector('#ggm-grid'), line: svg.querySelector('#ggm-line'),
                        yl: svg.querySelector('#ggm-ylabels'), xl: svg.querySelector('#ggm-xlabels') });
    /* static horizontal gridlines + y label slots */
    for (let i = 0; i <= ROWS; i++) {
      const y = PT + PH * i / ROWS;
      if (i > 0 && i < ROWS && i !== BASE_ROW) el.grid.appendChild(sv('line', { x1: PL, x2: PL + PW, y1: y, y2: y, stroke: 'rgba(80,140,255,.22)', 'stroke-width': 1 }));
      const t = sv('text', { class: 'ggm-ylab', x: PL - 7, y: y + 4.5, 'text-anchor': 'end' }); el.yl.appendChild(t);
    }
  }

  function niceStep(maxAbs) {
    const need = Math.max(maxAbs, 1) * 1.08 / 3;
    for (const s of [1000, 2000, 2500, 5000, 10000, 20000, 25000, 50000]) if (s >= need) return s;
    return 100000;
  }

  /* series: [{t (s), diff}] — diff > 0 = camp 1 (top logo) ahead */
  function render(series) {
    if (!shown || !built || !series || !series.length) return;
    /* Sign guard: the recorded series (/positions log) says camp 1 - camp 2, but its camp ids can come out swapped relative to the live feed
       (seen in a real game: the graph went to team 2's side while team 1 was ahead on the scoreboard). The live team gold is the truth for
       "who is ahead right now"; when the newest recorded point is clearly the OPPOSITE of it (and the two are close in size), flip the series. */
    const last = series[series.length - 1].diff;
    if (liveDiff != null && Math.abs(last) > 1000 && Math.abs(liveDiff) > 1000 && Math.sign(last) !== Math.sign(liveDiff) && Math.abs(last + liveDiff) < Math.abs(last - liveDiff)) {
      series = series.map(p => ({ t: p.t, diff: -p.diff }));
    }
    const now = Math.max(series[series.length - 1].t, 60);   /* x-axis = 0 .. now (at least 1 min wide so the first marker has room) */
    let maxAbs = 0; series.forEach(p => { const a = Math.abs(p.diff); if (a > maxAbs) maxAbs = a; });
    const S = niceStep(maxAbs);
    const yOf = d => BASE_Y - (d / (3 * S)) * (PH / 2);
    const xOf = t => PL + (t / now) * PW;
    /* line (fixed sample count) */
    /* only draw where data was actually recorded: before the first sample ggcInterpolate would just repeat that value backwards as a flat
       line (the log can start mid-game, e.g. server restarted / page opened late) — that stretch is left empty instead of invented */
    const N = 200, pts = [], t0 = series[0].t;
    for (let i = 0; i < N; i++) {
      const t = (i / (N - 1)) * now;
      if (t < t0) continue;
      pts.push((pts.length ? 'L' : 'M') + xOf(t).toFixed(1) + ' ' + Math.max(PT, Math.min(PT + PH, yOf(ggcInterpolate(series, t)))).toFixed(1));
    }
    el.line.setAttribute('d', pts.join(''));
    /* y labels: 3S 2S S 0 S 2S 3S, symmetric around the baseline */
    Array.prototype.forEach.call(el.yl.children, (t, i) => { const k = Math.abs(BASE_ROW - i); t.textContent = k === 0 ? '0' : (k * S / 1000) + 'K'; });
    /* x: a vertical gridline + label every 5 min that the game has reached (plus "0") */
    el.xl.innerHTML = ''; el.grid.querySelectorAll('.ggm-vgrid').forEach(n => n.remove());
    const addX = (txt, x) => { const t = sv('text', { class: 'ggm-xlab', x: x + 4, y: 1039, 'text-anchor': 'middle' }); t.textContent = txt; el.xl.appendChild(t); };
    addX('0', PL);
    /* time markers are always there: the step grows with the game (1, 2, 5, 10 ... min) so there are never more than ~6 of them,
       and a marker appears as soon as the game reaches it ("0", "1 MIN", "2 MINS" ...) */
    const mins = now / 60;
    const step = [1, 2, 5, 10, 15, 20].find(st => mins / st <= 6) || 30;
    for (let m = step; m * 60 <= now + 0.5; m += step) {
      const x = xOf(m * 60);
      el.grid.appendChild(sv('line', { class: 'ggm-vgrid', x1: x, x2: x, y1: PT, y2: PT + PH, stroke: 'rgba(80,140,255,.22)', 'stroke-width': 1 }));
      addX(m + (m === 1 ? ' MIN' : ' MINS'), x);
    }
    if (!drawn) { drawn = true; drawLine(); }
  }
  function drawLine() {
    const len = el.line.getTotalLength ? el.line.getTotalLength() : 0;
    if (!len) return;
    el.line.style.strokeDasharray = len; el.line.style.strokeDashoffset = len;
    const an = el.line.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: 750, delay: 250, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'both' });
    an.finished.then(() => { el.line.style.strokeDasharray = ''; el.line.style.strokeDashoffset = ''; an.cancel(); }).catch(() => {});
  }

  /* ── logos ── */
  const probe = src => new Promise(r => { const i = new Image(); i.onload = () => r(true); i.onerror = () => r(false); i.src = src; });
  const logoUrl = n => '/assets/team/logos/' + encodeURIComponent(String(n).toUpperCase()) + '.png';
  async function applyLogos() {
    if (!built) return;
    const [ok1, ok2] = await Promise.all([c1 ? probe(logoUrl(c1)) : false, c2 ? probe(logoUrl(c2)) : false]);
    let n1 = c1, n2 = c2, a = ok1, b = ok2;
    if (!ok1 && !ok2) {                                   /* neither game-API logo exists -> Match Board teams */
      try {
        const st = await (await fetch('/match/state', { cache: 'no-store' })).json();
        const sw = !!st.swapped, h = st.home || {}, w = st.away || {};
        n1 = (sw ? w : h).short; n2 = (sw ? h : w).short;
        [a, b] = await Promise.all([n1 ? probe(logoUrl(n1)) : false, n2 ? probe(logoUrl(n2)) : false]);
      } catch (e) {}
    }
    [[el.l1, n1, a], [el.l2, n2, b]].forEach(([img, n, ok]) => {
      if (ok && n) { img.src = logoUrl(n); img.style.display = ''; } else img.style.display = 'none';
    });
  }
  registerPollHandler(function (data) {
    const camps = data.camp_list || [];
    const a = camps.find(c => c.campid === 1), b = camps.find(c => c.campid === 2);
    if (a && b) {
      let g1 = 0, g2 = 0;
      for (let k = 1; k <= 5; k++) { g1 += (a['seat_' + k] && a['seat_' + k].gold) || 0; g2 += (b['seat_' + k] && b['seat_' + k].gold) || 0; }
      liveDiff = g1 - g2;
    }
    const n1 = a ? String(a.team_simple_name || '').toUpperCase() : '', n2 = b ? String(b.team_simple_name || '').toUpperCase() : '';
    if (n1 !== c1 || n2 !== c2) { c1 = n1; c2 = n2; applyLogos(); }
  });

  const q = fn => (busy = busy.then(fn, fn));
  function show() {
    build(); if (!root) return;
    shown = true; drawn = false;
    q(async () => {
      if (!shown) return;
      root.style.display = 'block';
      applyLogos();
      const parts = [el.bk, el.ti, el.ic, el.m1, el.m2, el.l1, el.l2, el.svg];
      await Promise.all(parts.map((e, i) => e.animate([{ transform: 'translateY(300px)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }],
        { duration: 560, delay: i > 1 ? 40 : 0, easing: E, fill: 'both' }).finished.catch(() => {})));
      parts.forEach(e => e.getAnimations().forEach(a => a.cancel()));
    });
  }
  function hide() {
    shown = false;
    q(async () => {
      if (!root || root.style.display === 'none') return;
      const parts = [el.bk, el.ti, el.ic, el.m1, el.m2, el.l1, el.l2, el.svg];
      await Promise.all(parts.map(e => e.animate([{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(300px)', opacity: 0 }],
        { duration: 340, easing: 'cubic-bezier(.6,0,.9,.4)', fill: 'both' }).finished.catch(() => {})));
      if (!shown) root.style.display = 'none';
      parts.forEach(e => e.getAnimations().forEach(a => a.cancel()));
    });
  }
  return { show, hide, render };
})();
function ggmIsMct() { return document.documentElement.getAttribute('data-theme-name') === 'mct'; }

/* ── M8 "Real Time Gold Graph" (Gold Graph Check, M8 theme) ───────────────────
   PSD "M8_KO-REAL TIME GOLD CURVE", guide m8_ingame_goldgraph_guide.png, art in assets/overlay/M8/Ingame/M8 Ingame/GOLD GRAPH/.
   Same data path as the MCT panel above (hooks in overlay-goldgraphcheck.js pick the panel with ggcPanelFor()).
   Gold DIFFERENCE around the design's bright grid line: RED above it while team 1 (top tile, red square) leads, WHITE below it while
   team 2 (bottom tile, white square) leads. The labels sit on the design's own rows, so the axis reads 2S S 0 S 2S 3S.
   Team tiles are canvases painted once per team: tile + cropped logo + bottom shade. */
const gg8Panel = (function () {
  const SVGNS = 'http://www.w3.org/2000/svg';
  const D = '/assets/overlay/M8/Ingame/M8%20Ingame/GOLD%20GRAPH/M8_GGRAPH_';
  const CROPS = '/assets/overlay/M8/Ingame/M8%20Ingame/Swiss%20Stage%20Cropped%20Team%20Logo/';
  const PL = 663, PT = 835, PW = 480, PB = 1021;            /* plot box (page coords) */
  const ZERO = 912.1, ROW = 36.33;                          /* the bright grid line, and the height of one label step */
  const LABELS = [[2, 845], [1, 881], [0, 917], [1, 954], [2, 990], [3, 1026]];   /* [steps from zero, text baseline] */
  const RED = '#ed0617', WHITE = '#fff';
  const OUT = 'cubic-bezier(.16,1,.3,1)', IN = 'cubic-bezier(.5,0,.85,.35)';
  const root = document.getElementById('ggm-root');
  let built = false, shown = false, ready = false, onAir = false, pend = null, drawn = false, busy = Promise.resolve(), inAt = 0, gleamT = 0;
  let c1 = '', c2 = '', liveDiff = null;
  let last = null, step = 0, raf = 0;                       /* last drawn series; current gold value of one label step (eased when it changes) */
  const el = {};
  const mk = (tag, id, cls) => { const e = document.createElement(tag); if (id) e.id = id; if (cls) e.className = cls; return e; };
  const sv = (tag, attrs) => { const e = document.createElementNS(SVGNS, tag); Object.keys(attrs || {}).forEach(k => e.setAttribute(k, attrs[k])); return e; };
  const pic = (id, file) => { const i = mk('img', id); i.src = D + file + '.png'; i.alt = ''; return i; };
  const load = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });

  function build() {
    if (built || !root) return; built = true;
    const sh = pic('gg8-shadow', 'SHADOW'), pn = pic('gg8-panel', 'PANEL');
    /* title = one box (so the Edit tab moves art + gleam together) */
    const ti = mk('div', 'gg8-title'); ti.appendChild(pic('', 'TITLE'));
    const gl = mk('div', 'gg8-gleam', 'sd8-himg-gleam');
    gl.style.webkitMaskImage = gl.style.maskImage = 'url(' + D + 'TITLE.png)';
    gl.style.webkitMaskSize = gl.style.maskSize = '100% 100%';
    gl.appendChild(mk('div', '', 'sd8-himg-bar'));
    ti.appendChild(gl);
    const ax = sv('svg', { id: 'gg8-axis', viewBox: '610 784 566 273', width: 566, height: 273 });
    const grid = sv('g'), yl = sv('g'), xl = sv('g');
    [grid, yl, xl].forEach(n => ax.appendChild(n));
    LABELS.forEach(([, y]) => yl.appendChild(sv('text', { x: 636.3, y, 'text-anchor': 'middle' })));
    xl.appendChild(sv('text', { x: 667.3, y: 1045, 'text-anchor': 'middle' })).textContent = '0';
    /* the line sits in a window that opens left to right (two opposite slides, so only transforms move) */
    const win = mk('div', 'gg8-win'), inner = mk('div', 'gg8-win-in');
    const svg = sv('svg', { viewBox: `${PL} ${PT - 1} ${PW + 2} ${PB - PT + 2}`, width: PW + 2, height: PB - PT + 2 });
    const stop = (ZERO - PT) / (PB - PT);
    svg.innerHTML = `<defs><linearGradient id="gg8LineGrad" gradientUnits="userSpaceOnUse" x1="0" y1="${PT}" x2="0" y2="${PB}">
      <stop offset="${stop}" stop-color="${RED}"/><stop offset="${stop}" stop-color="${WHITE}"/></linearGradient></defs>
      <path fill="none" stroke="url(#gg8LineGrad)" stroke-width="1.5" stroke-linejoin="round"/>`;
    inner.appendChild(svg); win.appendChild(inner);
    const l1 = mk('canvas', 'gg8-logo1', 'gg8-logo'), l2 = mk('canvas', 'gg8-logo2', 'gg8-logo');
    [l1, l2].forEach(c => { c.width = 138; c.height = 153; });
    [sh, ti, l1, l2, pn, ax, win].forEach(n => root.appendChild(n));
    Object.assign(el, { sh, pn, ti, gl, ax, grid, yl, xl, win, inner, l1, l2, line: svg.querySelector('path') });
  }

  function niceStep(up, down) {
    const need = Math.max(up / 2.1, down / 3, 1) * 1.03;
    return [1000, 2000, 2500, 5000, 10000, 15000, 20000, 25000, 50000].find(s => s >= need) || 100000;
  }
  function drawPath() {
    if (!last) return;
    const { series, now } = last, N = 200, t0 = series[0].t, pts = [];
    for (let i = 0; i < N; i++) {
      const t = (i / (N - 1)) * now;
      if (t < t0) continue;
      const y = ZERO - ggcInterpolate(series, t) / step * ROW;
      pts.push((pts.length ? 'L' : 'M') + (PL + t / now * PW).toFixed(1) + ' ' + Math.max(PT, Math.min(PB, y)).toFixed(1));
    }
    el.line.setAttribute('d', pts.join(''));
  }
  /* a new axis scale eases the line to its new height instead of jumping */
  function easeStep(to) {
    cancelAnimationFrame(raf);
    const from = step, t0 = performance.now();
    (function tick(n) {
      const p = Math.min(1, Math.max(0, (n - t0) / 450)), k = 1 - Math.pow(1 - p, 3);
      step = 1 / (1 / from + (1 / to - 1 / from) * k);
      drawPath();
      if (p < 1) raf = requestAnimationFrame(tick);
    })(t0);
  }
  function render(series) {
    if (!shown || !built || !series || !series.length) return;
    if (!ready) { pend = series; return; }   /* the panel is still being prepared: drawn as soon as it is on air */
    const end = series[series.length - 1].diff;   /* same sign guard as the MCT panel */
    if (liveDiff != null && Math.abs(end) > 1000 && Math.abs(liveDiff) > 1000 && Math.sign(end) !== Math.sign(liveDiff) && Math.abs(end + liveDiff) < Math.abs(end - liveDiff)) {
      series = series.map(p => ({ t: p.t, diff: -p.diff }));
    }
    const now = Math.max(series[series.length - 1].t, 60);
    let up = 0, down = 0; series.forEach(p => { up = Math.max(up, p.diff); down = Math.max(down, -p.diff); });
    const S = niceStep(up, down), newScale = !last || last.S !== S;
    last = { series, now, S };
    if (!drawn || !step) { cancelAnimationFrame(raf); step = S; drawPath(); }
    else if (newScale) easeStep(S);
    else drawPath();
    LABELS.forEach(([k], i) => { const s = k ? (k * S / 1000) + 'K' : '0', t = el.yl.children[i]; if (t.textContent !== s) t.textContent = s; });
    const gap = [1, 2, 5, 10, 15, 20].find(st => now / 60 / st <= 6) || 30, n = Math.floor((now + 0.5) / 60 / gap);
    while (el.grid.children.length < n) {
      el.grid.appendChild(sv('line', { y1: PT, y2: PB, stroke: 'rgba(96,96,96,.3)', 'stroke-width': 1 }));
      el.xl.appendChild(sv('text', { y: 1045, 'text-anchor': 'middle' }));
    }
    while (el.grid.children.length > n) { el.grid.lastChild.remove(); el.xl.lastChild.remove(); }
    for (let i = 0; i < n; i++) {
      const m = (i + 1) * gap, x = PL + m * 60 / now * PW, t = el.xl.children[i + 1], s = m + (m === 1 ? ' MIN' : ' MINS');
      el.grid.children[i].setAttribute('x1', x.toFixed(1)); el.grid.children[i].setAttribute('x2', x.toFixed(1));
      t.setAttribute('x', Math.min(x + 3, 1142).toFixed(1)); if (t.textContent !== s) t.textContent = s;
    }
    if (!drawn) { drawn = true; reveal(); }
  }
  /* first data after a show: labels fade in, the line runs out left to right (waits for the panel to be in place) */
  function reveal() {
    const wait = Math.max(0, inAt + 300 - performance.now()), o = { duration: 950, delay: wait, easing: 'cubic-bezier(.45,0,.2,1)', fill: 'backwards' };
    el.win.animate([{ transform: 'translateX(-100%)' }, { transform: 'none' }], o);
    el.inner.animate([{ transform: 'translateX(100%)' }, { transform: 'none' }], o);
    [el.yl, el.xl, el.grid].forEach(g => g.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, delay: Math.max(0, wait - 120), easing: 'ease-out', fill: 'backwards' }));
  }

  /* team tile: the logo's own content fitted to the design's box (140 x 137), standing on the tile's bottom edge */
  async function paintTile(cv, tri) {
    const want = cv.dataset.want = tri || '';
    const [tile, shade, crop] = await Promise.all([load(D + 'TEAMTILE.png'), load(D + 'TEAMSHADE.png'), tri ? load(CROPS + encodeURIComponent(tri) + '.webp') : null]);
    const plain = !crop && tri ? await load('/assets/team/logos/' + encodeURIComponent(tri) + '.png') : null;   /* no cropped logo for this team */
    if (cv.dataset.want !== want) return;
    const g = cv.getContext('2d'), img = crop || plain;
    g.clearRect(0, 0, cv.width, cv.height); g.imageSmoothingQuality = 'high';
    if (tile) g.drawImage(tile, 0, 16);
    if (img) {
      const m = document.createElement('canvas'), W = m.width = 216, H = m.height = Math.round(216 * img.naturalHeight / img.naturalWidth), mg = m.getContext('2d', { willReadFrequently: true });
      mg.drawImage(img, 0, 0, W, H);
      const d = mg.getImageData(0, 0, W, H).data; let x0 = W, y0 = H, x1 = 0, y1 = 0;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      const cw = (x1 - x0 + 1) / W, ch = (y1 - y0 + 1) / W;          /* content size as a share of the picture's width */
      if (cw > 0 && ch > 0) {
        const w = crop ? Math.min(140 / cw, 137 / ch) : Math.min(104 / cw, 104 / ch), h = w * H / W;
        g.drawImage(img, 65.5 - (x0 / W + cw / 2) * w, (crop ? 146 : 136) - (y0 / W + ch) * w, w, h);
      }
    }
    if (shade) g.drawImage(shade, 0, 16);
  }
  async function applyLogos() {
    if (!built) return;
    let a = c1, b = c2;
    if (!a && !b) {   /* no tricode in the feed: the Match Board's teams */
      try {
        const st = await (await fetch('/match/state', { cache: 'no-store' })).json(), h = (st.home || {}).short, w = (st.away || {}).short;
        [a, b] = (st.swapped ? [w, h] : [h, w]).map(s => String(s || '').toUpperCase());
      } catch (e) {}
    }
    await Promise.all([[el.l1, a], [el.l2, b]].map(([cv, tri]) => cv.dataset.want !== (tri || '') ? paintTile(cv, tri) : null));
  }
  registerPollHandler(function (data) {
    const camps = data.camp_list || [];
    const a = camps.find(c => c.campid === 1), b = camps.find(c => c.campid === 2);
    if (a && b) {
      let g1 = 0, g2 = 0;
      for (let k = 1; k <= 5; k++) { g1 += (a['seat_' + k] && a['seat_' + k].gold) || 0; g2 += (b['seat_' + k] && b['seat_' + k].gold) || 0; }
      liveDiff = g1 - g2;
    }
    const n1 = a ? String(a.team_simple_name || '').toUpperCase() : '', n2 = b ? String(b.team_simple_name || '').toUpperCase() : '';
    if (ggmIsM8()) build();   /* art is loaded before the first show */
    if (n1 !== c1 || n2 !== c2) { c1 = n1; c2 = n2; applyLogos(); }
  });

  /* in: shadow + panel rise, title rises behind them, the team tiles slide out from behind the panel, then the line runs.
     out: tiles tuck back in, title and panel sink together. Opacity / transform only. */
  const q = fn => (busy = busy.then(fn, fn));
  const up = y => [{ opacity: 0, transform: `translateY(${y}px)` }, { opacity: 1, transform: 'none' }];
  const side = [{ opacity: 0, transform: 'translateX(-70px)' }, { opacity: 1, transform: 'none' }];
  const back = k => k.slice().reverse();
  const run = list => Promise.all(list.map(([e, k, duration, delay, easing]) => e.animate(k, { duration, delay, easing, fill: 'both' }).finished.catch(() => {})));
  const clear = () => [el.sh, el.pn, el.ti, el.ax, el.win, el.inner, el.l1, el.l2, el.yl, el.xl, el.grid].forEach(e => e.getAnimations().forEach(a => a.cancel()));
  function show() {
    build(); if (!root || shown) return;
    shown = true; ready = false; pend = null;
    q(async () => {
      if (!shown) return;
      if (onAir) { ready = true; return; }   /* off and on again before the exit began: it simply stays up */
      clear(); drawn = false; last = null; step = 0;
      el.line.removeAttribute('d'); el.grid.textContent = ''; while (el.xl.children.length > 1) el.xl.lastChild.remove();
      [...el.yl.children].forEach(t => { t.textContent = ''; });
      clearTimeout(gleamT); el.gl.classList.remove('go');
      await Promise.race([Promise.all([applyLogos(), ...[el.sh, el.pn, el.ti.firstChild].map(i => i.decode().catch(() => {}))]), new Promise(r => setTimeout(r, 600))]);
      if (!shown) return;
      root.style.display = 'block'; inAt = performance.now(); ready = onAir = true;
      const list = [[el.sh, up(36), 620, 0, OUT], [el.pn, up(36), 620, 0, OUT], [el.ti, up(26), 620, 110, OUT], [el.l1, side, 620, 200, OUT], [el.l2, side, 620, 270, OUT]];
      gleamT = setTimeout(() => { if (shown) el.gl.classList.add('go'); }, 950);
      const coming = run(list);
      if (pend) { const s = pend; pend = null; render(s); }
      await coming;
      list.forEach(([e]) => e.getAnimations().forEach(a => a.cancel()));
    });
  }
  function hide() {
    shown = ready = false; clearTimeout(gleamT);
    q(async () => {
      if (!root || !built || root.style.display === 'none' || shown) return;
      cancelAnimationFrame(raf);
      const sink = up(36);
      await run([[el.l2, back(side), 260, 0, IN], [el.l1, back(side), 260, 40, IN], [el.ti, back(up(26)), 300, 90, IN],
        [el.win, back(sink), 320, 110, IN], [el.ax, back(sink), 320, 110, IN], [el.pn, back(sink), 320, 110, IN], [el.sh, back(sink), 320, 110, IN]]);
      root.style.display = 'none'; onAir = false; el.gl.classList.remove('go');
      clear();
    });
  }
  return { show, hide, render };
})();
function ggmIsM8() { return document.documentElement.getAttribute('data-theme') === 'playoffs' && !ggmIsMct(); }
/* which custom panel is on air for this theme (null = the generic panel) */
function ggcPanelFor() { return ggmIsMct() ? ggmPanel : ggmIsM8() ? gg8Panel : null; }
