/* ── [FEATURE: sidedamage-check] ───────────────────────────────────
   Ranks all 10 players by total damage dealt. See
   overlay-sidecheck-core.js for the shared panel/animation logic and
   the .sidecheck-* CSS block in mploverlay_v7.css for layout notes. */
const sdcPanel = createSideCheck({
  clipId:     'sidedamage-check-clip',
  overlayId:  'sidedamage-check-overlay',
  headerText: 'DAMAGE DEALT',
  statField:  'total_damage',
  formatStat: seat => sidecheckFormatK(seat && seat.total_damage),
});


/* ── MCT "Players Damage" panel ─────────────────────────────────────
   Used instead of the generic sidecheck panel when data-theme-name="mct".
   10 players ranked as ONE list by total_damage; rank 1 sits on the
   baked cyan highlight row (dark text), the rest are cyan/white.
   Each row is persistent (keyed by side+slot) and FLIP-slides when its
   rank changes; the damage number counts up smoothly.
   Animation: title backer sweeps in from the right (overshoot), title
   pops up, the panel + hero column slide in, rows cascade in from the
   right with portraits popping, damage numbers count up from 0, and a
    */
function createMctPlayersPanel(o) {
  const ROW_H = 54, TOP0 = 256, EASE = 'cubic-bezier(.16,1,.3,1)', POP = 'cubic-bezier(.34,1.56,.64,1)', IN = 'cubic-bezier(.5,0,.75,0)';
  const root = document.getElementById(o.rootId);
  const refs = {};            /* key side+slot -> {row, portrait, rankEl, numEl, nameEl, shown, target, tw} */
  let built = false, shouldShow = false, onAir = false, lastFirst = null, busy = Promise.resolve(), lastOrder = [];
  const els = {};
  const a = (el, f, o) => el.animate(f, Object.assign({ fill: 'both' }, o)).finished.catch(() => {});
  const asset = n => '/assets/overlay/MCT/ingame/mct_playerdamage_' + n + '.png';  /* gold panel reuses the damage art, only the title differs */

  function mk(tag, id, cls) { const e = document.createElement(tag); if (id) e.id = id; if (cls) e.className = cls; return e; }
  function build() {
    if (built || !root) return; built = true;
    [['herobg', 'sdm-herobg'], ['bg', 'sdm-bg'], ['titlebacker', 'sdm-titlebacker'], [o.titleFile, 'sdm-title']].forEach(([f, id]) => {
      const i = mk('img', '', id); i.src = asset(f); i.alt = ''; root.appendChild(i); els[id] = i;
    });
    els['sdm-disc'] = mk('div', '', 'sdm-disc'); root.appendChild(els['sdm-disc']);   /* solid black disc filling the #1 ring (in front of the ring art, behind the hero icon) */
    ['home', 'away'].forEach(side => { for (let s = 1; s <= 5; s++) {
      const row = mk('div', '', 'sdm-row');
      const portrait = mk('img', '', 'sdm-portrait'); portrait.alt = ''; portrait.onerror = () => { portrait.onerror = null; portrait.removeAttribute('src'); };
      const rankEl = mk('div', '', 'sdm-rank'), numEl = mk('div', '', 'sdm-num'), nameEl = mk('div', '', 'sdm-name');
      [portrait, rankEl, numEl, nameEl].forEach(e => row.appendChild(e));
      root.appendChild(row);
      refs[side + s] = { row, portrait, rankEl, numEl, nameEl, shown: 0, target: 0, tw: null, top: 0 };
    } });
  }

  function tweenNum(r, to, ms) {
    cancelAnimationFrame(r.tw); const from = r.shown, t0 = performance.now();
    if (!ms || from === to) { r.shown = to; r.numEl.textContent = String(Math.round(to)); return; }
    (function f(now) {
      const k = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - k, 3);
      r.shown = from + (to - from) * e; r.numEl.textContent = String(Math.round(r.shown));
      if (k < 1) r.tw = requestAnimationFrame(f);
    })(t0);
  }
  function fitName(el) {
    let px = 21; el.style.fontSize = px + 'px';
    while (el.scrollWidth > el.clientWidth && px > 11) { px -= 0.5; el.style.fontSize = px + 'px'; }
  }
  /* seat_N straight from the camp: seat = lane in the adapter, and every seat is a distinct player (a role lookup can return the same player twice) */
  function seatOf(data, campId, n) {
    const camp = data.camp_list && data.camp_list.find(c => c.campid === campId);
    return (camp && camp['seat_' + n]) || null;
  }

  function update(data, instant) {
    if (!shouldShow) return;
    const entries = [];
    for (let s = 1; s <= 5; s++) {
      entries.push({ k: 'home' + s, seat: seatOf(data, 1, s), side: 'home', s });
      entries.push({ k: 'away' + s, seat: seatOf(data, 2, s), side: 'away', s });
    }
    const dmg = e => (e.seat && e.seat[o.statField]) || 0;
    entries.sort((x, y) => (dmg(y) - dmg(x)) || (x.side !== y.side ? (x.side === 'home' ? -1 : 1) : x.s - y.s));
    entries.forEach((e, rank) => {
      const r = refs[e.k]; if (!r) return;
      const top = TOP0 + rank * ROW_H;
      if (r.top !== top) {
        const old = r.top; r.top = top; r.row.style.top = top + 'px';
        if (!instant && onAir && old) {
          r.row.animate([{ transform: 'translateY(' + (old - top) + 'px)' }, { transform: 'translateY(0)' }], { duration: 560, easing: EASE });
        }
      }
      r.rankEl.textContent = '#' + (rank + 1);
      r.row.classList.toggle('sdm-first', rank === 0);
      const seat = e.seat;
      if (seat && seat.heroid) { const u = heroWebUrl(seat.heroid); if (r.portrait.dataset.u !== u) { r.portrait.dataset.u = u; r.portrait.src = u; } }
      const nm = (seat && seat.name) || '';
      if (r.nameEl.textContent !== nm) { r.nameEl.textContent = nm; fitName(r.nameEl); }
      const to = dmg(e);
      if (to !== r.target) { r.target = to; if (!instant && !onAir) r._t = to; else tweenNum(r, to, instant ? 0 : 600); }
    });
  }
  registerPollHandler(update);

  const q = fn => (busy = busy.then(fn, fn));

  function animateIn() {
    build(); if (!root) return;
    shouldShow = true; onAir = false;
    q(async () => {
      if (!shouldShow) return;
      root.style.display = 'block';
      Object.values(refs).forEach(r => { r.shown = 0; r.target = -1; r.top = 0; r.row.style.opacity = 0; });
      if (typeof lastData !== 'undefined' && lastData) update(lastData, true);
      Object.values(refs).forEach(r => { r._t = r.target; r.shown = 0; r.numEl.textContent = '0'; });
      const ps = [], E = 'cubic-bezier(.2,.9,.1,1)';
      /* header + body + ring slide in together as one unit; the #1 hero icon pops with the ring */
      [els['sdm-titlebacker'], els['sdm-title'], els['sdm-bg'], els['sdm-herobg'], els['sdm-disc']].forEach(e =>
        ps.push(a(e, [{ transform: 'translateX(140px)', opacity: 0 }, { transform: 'translateX(0)', opacity: 1 }], { duration: 520, easing: E })));
      const order = Object.values(refs).sort((x, y) => x.top - y.top);
      order.forEach((r, i) => {
        const d = i === 0 ? 0 : 140 + i * 45;
        ps.push(a(r.row, [{ transform: 'translateX(80px)', opacity: 0 }, { transform: 'translateX(0)', opacity: 1 }], { duration: i === 0 ? 520 : 420, delay: d, easing: E }));
        ps.push(a(r.portrait, [{ transform: 'scale(.4)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 440, delay: d, easing: 'cubic-bezier(.34,1.56,.64,1)' }));
        setTimeout(() => { if (shouldShow) tweenNum(r, r._t > 0 ? r._t : 0, 650); }, d + 60);
      });
      await Promise.all(ps);
      Object.values(refs).forEach(r => r.row.style.opacity = '');
      onAir = shouldShow;
    });
  }
  function animateOut() {
    shouldShow = false; onAir = false;
    q(async () => {
      if (!root || root.style.display === 'none') return;
      const ps = [], IN2 = 'cubic-bezier(.6,0,.9,.4)';
      Object.values(refs).sort((x, y) => y.top - x.top).forEach((r, i) =>
        ps.push(a(r.row, [{ transform: 'translateX(0)', opacity: 1 }, { transform: 'translateX(60px)', opacity: 0 }], { duration: 240, delay: i * 20, easing: IN2 })));
      [els['sdm-titlebacker'], els['sdm-title'], els['sdm-bg'], els['sdm-herobg'], els['sdm-disc']].forEach(e =>
        ps.push(a(e, [{ transform: 'translateX(0)', opacity: 1 }, { transform: 'translateX(120px)', opacity: 0 }], { duration: 320, delay: 140, easing: IN2 })));
      await Promise.all(ps);
      if (!shouldShow) root.style.display = 'none';
    });
  }
  return { animateIn, animateOut, update };
}
const sdmPanel = createMctPlayersPanel({ rootId: 'sdm-root', titleFile: 'titledamage', statField: 'total_damage' });


/* ── M8 "PLAYER'S DAMAGE" (#sdm-root) and "PLAYER'S GOLD" (#sgm-root) panels ──────────────
   One design, two sets of art: laid out from m8_ingame_playerdmg_guide.png / m8_ingame_sidegold_guide.png (PSDs "M8_KO-C020 PLAYER'S DAMAGE",
   "M8_KO-C021 PLAYER'S GOLD"), art M8_PDMG_*.png in .../M8 Ingame/DAMAGE CHECK/ and M8_PGOLD_*.png in .../GOLD CHECK/.
   o = { rootId, art (path + file prefix), stat (seat field), title2: [x, width], arrow: [x, y, width, height] }.
   10 players ranked as ONE list by that stat. Bars and #n are fixed per place (the gold bar is always #1); a player's hero, name and
   number live in a .pd8-row that slides to its new place when the order changes. In / out are CSS transitions (opacity + transform,
   delays --d / --xd), so switching it on and off quickly simply turns round. CSS: ".pd8-*" in mploverlay_v7.css. */
function createM8RankPanel(o) {
  const D = o.art;
  const X0 = 1554, TOP0 = 278, H = 52, NAME_W = 130, EASE = 'cubic-bezier(.22,1,.36,1)';
  const root = document.getElementById(o.rootId);
  const refs = {}, timers = [];
  let built = false, shown = false, settled = false, outTimer = null, run = 0;
  const maskP = () => ib8Load(D + 'HERO_MASK.png');
  const meas = document.createElement('canvas').getContext('2d');

  function put(el, cls, x, y, d, xd, parent) {
    el.className = cls; el.style.left = x + 'px'; el.style.top = y + 'px';
    el.style.setProperty('--d', d + 'ms'); el.style.setProperty('--xd', xd + 'ms');
    (parent || root).appendChild(el); return el;
  }
  const img = f => { const i = document.createElement('img'); i.src = D + f + '.png'; i.alt = ''; return i; };
  const div = () => document.createElement('div');

  function build() {
    if (built || !root) return; built = true;
    for (let r = 0; r < 10; r++) {
      const y = TOP0 + r * H, d = 110 + r * 38, xd = (9 - r) * 15;
      put(img(r ? 'ROW' : 'ROW_FIRST'), 'pd8-e pd8-bar', X0, y, d, xd);
      const n = put(div(), 'pd8-e pd8-rank' + (r ? '' : ' pd8-first'), 1584, y + 12, d + 90, xd);
      n.appendChild(document.createElement('span')).textContent = '#' + (r + 1);
    }
    ['home', 'away'].forEach(side => { for (let s = 1; s <= 5; s++) {
      const row = put(div(), 'pd8-row', X0, TOP0, 0, 0);
      const hero = put(ib8Canvas('', 116, 52, 0, 0), 'pd8-e pd8-hero', 250, 0, 0, 0, row);
      const name = put(div(), 'pd8-e pd8-name', 117, 4, 0, 0, row), num = put(div(), 'pd8-e pd8-num', 118, 22, 0, 0, row);
      name.appendChild(document.createElement('span')); num.appendChild(document.createElement('span')).textContent = '0';
      refs[side + s] = { row, hero, name, num, shown: 0, target: 0, rank: -1, tw: 0 };
    } });
    put(img('HEADER'), 'pd8-e pd8-header', 1500, 158, 0, 150);
    put(img('TITLE1'), 'pd8-e pd8-title', 1616, 169, 130, 110);
    put(img('TITLE2'), 'pd8-e pd8-title', o.title2[0], 220, 190, 90);
    const ar = put(img('ARROW'), 'pd8-e pd8-arrow', o.arrow[0], o.arrow[1], 300, 60);
    ar.style.width = o.arrow[2] + 'px'; ar.style.height = o.arrow[3] + 'px';
    [['TITLE1', 1616, 169, 290], ['TITLE2', o.title2[0], 220, o.title2[1]]].forEach(([f, x, y, w]) => {     /* one light sweep over the title, masked by its art */
      const g = div(); g.className = 'sd8-himg-gleam pd8-gleam'; g.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:47px';
      g.style.webkitMaskImage = g.style.maskImage = 'url(' + D + f + '.png)'; g.style.webkitMaskSize = g.style.maskSize = '100% 100%';
      const b = div(); b.className = 'sd8-himg-bar'; g.appendChild(b); root.appendChild(g);
    });
  }

  /* keep the number inside its space (up to the hero photo): first smaller, down to 20px, then squeezed sideways. Sized once for the
     wider of start / end value, so it doesn't jitter while counting. */
  function fitNum(r, v) {
    const sp = r.num.firstChild, PX = 28, SX = 0.945;
    meas.font = "500 100px 'Kalnia'";
    const w1 = meas.measureText(String(Math.round(v))).width / 100;
    const px = Math.max(20, Math.min(PX, NAME_W / (w1 * SX))), sx = Math.min(SX, NAME_W / (w1 * px));
    sp.style.fontSize = px + 'px'; sp.style.transform = 'scaleX(' + sx + ')';
  }
  function tween(r, to, ms) {
    cancelAnimationFrame(r.tw);
    const el = r.num.firstChild, from = r.shown, t0 = performance.now();
    fitNum(r, Math.max(from, to));
    const set = v => { r.shown = v; const t = String(Math.round(v)); if (el.textContent !== t) el.textContent = t; };
    if (!ms || from === to) { set(to); return; }
    (function f(now) { const k = Math.min(1, Math.max(0, (now - t0) / ms)); set(from + (to - from) * (1 - Math.pow(1 - k, 3))); if (k < 1) r.tw = requestAnimationFrame(f); })(t0);
  }
  /* 226x130 hero photo behind the soft left edge; the face (EB8_FACE_X, overlay-emblemcheck.js) sits in the solid part of the window */
  function paintHero(r, id) {
    const key = String(id || '');
    if (r.hero.dataset.u === key) return r.job || null;
    r.hero.dataset.u = key;
    return (r.job = Promise.all([maskP(), id ? ib8Load('assets/hero/post/' + id + '_POST_HERO.webp') : null]).then(([mask, pic]) => {
      if (r.hero.dataset.u !== key) return;
      const g = r.hero.getContext('2d'), w = 176, h = 101;
      g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, 116, 52); g.imageSmoothingQuality = 'high';
      if (!pic) return;
      const fx = (typeof EB8_FACE_X !== 'undefined' && EB8_FACE_X[id - 1]) || 50;
      g.drawImage(pic, Math.min(6, Math.max(116 - w, 74 - w * fx / 100)), -31, w, h);
      if (mask) { g.globalCompositeOperation = 'destination-in'; g.drawImage(mask, 0, 0); }
    }));
  }
  function setName(r, nm) {
    const key = nm + '|' + (document.fonts && document.fonts.check("700 14px 'Panchang'") ? 1 : 0);
    if (r.name.dataset.k === key) return;
    r.name.dataset.k = key;
    const sp = r.name.firstChild; sp.textContent = nm;
    meas.font = "700 100px 'Panchang'";
    const w1 = meas.measureText(nm).width / 100, px = w1 ? Math.max(10, Math.min(13.8, NAME_W / w1)) : 13.8;
    sp.style.fontSize = px + 'px'; sp.style.transform = w1 * px > NAME_W ? 'scaleX(' + NAME_W / (w1 * px) + ')' : '';
  }

  /* returns a promise once every hero of this update is painted */
  function update(data, fresh) {
    if (!shown || !built) return null;
    const list = [], jobs = [];
    [[1, 'home'], [2, 'away']].forEach(([id, side]) => {
      const camp = data.camp_list && data.camp_list.find(c => c.campid === id);
      for (let s = 1; s <= 5; s++) { const seat = (camp && camp['seat_' + s]) || null; list.push({ k: side + s, seat, v: Number(seat && seat[o.stat]) || 0, i: (side === 'home' ? 0 : 5) + s }); }
    });
    list.sort((x, y) => y.v - x.v || x.i - y.i);
    list.forEach((e, rank) => {
      const r = refs[e.k];
      if (r.rank !== rank) {
        const from = r.rank; r.rank = rank;
        r.row.style.top = (TOP0 + rank * H) + 'px';
        r.row.classList.toggle('pd8-first', rank === 0);
        const d = 110 + rank * 38, xd = (9 - rank) * 15;
        [[r.hero, 70], [r.name, 110], [r.num, 150]].forEach(([el, k]) => { el.style.setProperty('--d', (d + k) + 'ms'); el.style.setProperty('--xd', xd + 'ms'); });
        if (!fresh && settled && from >= 0) r.row.animate([{ transform: 'translateY(' + (from - rank) * H + 'px)' }, { transform: 'none' }], { duration: 560, easing: EASE });
      }
      jobs.push(paintHero(r, e.seat && e.seat.heroid));
      setName(r, (e.seat && e.seat.name) || '');
      if (e.v !== r.target || fresh) { r.target = e.v; if (settled) tween(r, e.v, 600); }
    });
    return Promise.all(jobs);
  }
  registerPollHandler(d => { update(d); });

  async function animateIn() {
    build(); if (!root) return;
    clearTimeout(outTimer); timers.splice(0).forEach(clearTimeout);
    const me = ++run; shown = true; settled = false;
    const cold = root.style.display !== 'block';
    if (cold) Object.values(refs).forEach(r => { cancelAnimationFrame(r.tw); r.shown = 0; r.num.firstChild.textContent = '0'; });
    const job = typeof lastData !== 'undefined' && lastData ? update(lastData, true) : null;
    await Promise.race([Promise.all([job, icPreloadImages(root, 800)]), new Promise(r => setTimeout(r, 800))]);   /* everything decoded before the first frame */
    if (me !== run) return;
    root.style.display = 'block';
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (me !== run) return;
      root.classList.add('pd8-in'); settled = true;
      Object.values(refs).forEach(r => timers.push(setTimeout(() => tween(r, r.target, 700), 200 + Math.max(0, r.rank) * 38)));
      timers.push(setTimeout(() => root.querySelectorAll('.pd8-gleam').forEach(g => { g.classList.remove('go'); void g.offsetWidth; g.classList.add('go'); }), 1050));
    }));
  }
  function animateOut() {
    run++; shown = false; settled = false;
    timers.splice(0).forEach(clearTimeout);
    if (!root || !built) return;
    root.querySelectorAll('.pd8-gleam').forEach(g => g.classList.remove('go'));
    root.classList.remove('pd8-in');
    clearTimeout(outTimer); outTimer = setTimeout(() => { root.style.display = 'none'; }, 460);
  }
  return { animateIn, animateOut, update };
}
const M8_CHECK_DIR = '/assets/overlay/M8/Ingame/M8%20Ingame/';
const sd8Panel = createM8RankPanel({ rootId: 'sdm-root', art: M8_CHECK_DIR + 'DAMAGE%20CHECK/M8_PDMG_',  stat: 'total_damage', title2: [1619, 284], arrow: [1563, 194, 80, 76] });
const sg8Panel = createM8RankPanel({ rootId: 'sgm-root', art: M8_CHECK_DIR + 'GOLD%20CHECK/M8_PGOLD_',   stat: 'gold',         title2: [1726, 180], arrow: [1678, 222, 58, 54] });
function sdcIsM8() { return document.documentElement.getAttribute('data-theme') === 'playoffs' && !sdcIsMct(); }

function sdcIsMct() { return document.documentElement.getAttribute('data-theme-name') === 'mct'; }
let sdcActive = null;

function sdcPick() { return sdcIsMct() ? sdmPanel : sdcIsM8() ? sd8Panel : sdcPanel; }
function sdcAnimateIn()  { sdcActive = sdcPick(); sdcActive.animateIn(); }
function sdcAnimateOut() { (sdcActive || sdcPick()).animateOut(); }
