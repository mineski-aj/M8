/* ── [FEATURE: item-check] ──────────────────────────────────────
   Coordinates below are measured directly off
   assets/overlay/ingame/ingameitemback2.png (887×282) — see the CSS block
   in mploverlay_v7.css for the full measurement notes. */
const IC_ROW_TOPS       = [8, 64, 120, 176, 232];
const IC_GOLD_TOP_FIRST = 25;   /* first row's gold top; rest follow gap-based pitch */
const IC_GOLD_HEIGHT    = 31;
const IC_HOME_ITEM_X    = [223, 180, 137, 94, 51, 8]; /* index 0 = closest to portrait */
const IC_AWAY_ITEM_X    = [624, 667, 710, 753, 796, 839];
const IC_HOME_PORTRAIT_X = 326;
const IC_AWAY_PORTRAIT_X = 521;
const IC_HOME_GOLD_X     = 262;
const IC_AWAY_GOLD_X     = 561;
/* .ic-bg sits 42px down inside #item-check-overlay (the label banner
   rides above it) — every row coordinate above is relative to the bg
   image itself, so add this offset when positioning row elements. */
const IC_BG_TOP_OFFSET  = 42;

/* Dashboard Edit tab → Item Check Layout (itemcheck_layout.json,
   routes/devapi.js's /api/itemcheck-layout) — goldGap is the space
   between gold rows (added to IC_GOLD_HEIGHT for the row-to-row pitch);
   home/awayOffsetX/Y shift every element on that side together, so the
   whole blue/red half can be nudged in one edit. Defaults here match
   the server's fallback; icAnimateIn() fetches the real saved values
   fresh every time the panel is shown (same pattern as Credit Reel's
   speed/style tunables). */
let icLayout = { goldGap: 26, homeOffsetX: 0, homeOffsetY: 0, awayOffsetX: 0, awayOffsetY: 0 };

function icRowGeometry(side, seatIdx, layout) {
  const ox = side === 'home' ? layout.homeOffsetX : layout.awayOffsetX;
  const oy = side === 'home' ? layout.homeOffsetY : layout.awayOffsetY;
  return {
    top:      IC_ROW_TOPS[seatIdx] + IC_BG_TOP_OFFSET + oy,
    goldTop:  IC_GOLD_TOP_FIRST + seatIdx * (IC_GOLD_HEIGHT + layout.goldGap) + IC_BG_TOP_OFFSET + oy,
    portraitX: (side === 'home' ? IC_HOME_PORTRAIT_X : IC_AWAY_PORTRAIT_X) + ox,
    itemXs:    (side === 'home' ? IC_HOME_ITEM_X : IC_AWAY_ITEM_X).map(x => x + ox),
    goldX:     (side === 'home' ? IC_HOME_GOLD_X : IC_AWAY_GOLD_X) + ox,
  };
}

let icShouldShow = false;
let icOutTimer   = null;
const icRefs     = {};

function icFormatGold(g) {
  return ((g || 0) / 1000).toFixed(1) + 'K';
}

function icBuildRow(i) {
  const side    = i <= 5 ? 'home' : 'away';
  const seatIdx = i <= 5 ? i - 1 : i - 6;
  const g = icRowGeometry(side, seatIdx, icLayout);

  const portrait = document.createElement('img');
  portrait.className = 'ic-portrait';
  portrait.style.left = g.portraitX + 'px';
  portrait.style.top  = g.top + 'px';
  portrait.alt = '';
  portrait.onerror = () => { portrait.onerror = null; portrait.removeAttribute('src'); };

  const gold = document.createElement('div');
  gold.className = 'ic-gold';
  gold.style.left = g.goldX + 'px';
  gold.style.top  = g.goldTop + 'px';

  const text = document.createElement('span');
  text.className = 'ic-gold-text';
  text.textContent = '0.0K';
  gold.appendChild(text);

  const items = [];
  for (let s = 0; s < 6; s++) {
    const item = document.createElement('img');
    item.className = 'ic-item-slot';
    item.style.left = g.itemXs[s] + 'px';
    item.style.top  = g.top + 'px';
    item.alt = '';
    item.onerror = () => { item.onerror = null; item.src = 'assets/game/items/99999.png'; };
    items.push(item);
  }

  icRefs[i] = { portrait, gold, goldText: text, items };
  return [portrait, gold, ...items];
}

/* Re-applies icLayout to every already-built row — called after a fresh
   fetch in icAnimateIn() so a layout change (gold gap / side offsets)
   saved from the dashboard takes effect the next time the panel shows,
   without rebuilding any elements. */
function icApplyLayout() {
  if (IC_MCT || IC_M8) return;   /* MCT / M8 geometry is fixed to the art */
  for (let i = 1; i <= 10; i++) {
    const ref = icRefs[i];
    if (!ref) continue;
    const side    = i <= 5 ? 'home' : 'away';
    const seatIdx = i <= 5 ? i - 1 : i - 6;
    const g = icRowGeometry(side, seatIdx, icLayout);
    ref.portrait.style.left = g.portraitX + 'px';
    ref.portrait.style.top  = g.top + 'px';
    ref.gold.style.left = g.goldX + 'px';
    ref.gold.style.top  = g.goldTop + 'px';
    ref.items.forEach((item, s) => {
      item.style.left = g.itemXs[s] + 'px';
      item.style.top  = g.top + 'px';
    });
  }
}

function icFetchLayout() {
  return fetch('/api/itemcheck-layout', { cache: 'no-store' })
    .then(r => r.json())
    .then(layout => { icLayout = layout; icApplyLayout(); })
    .catch(() => {});
}

/* Called from dashboard.html's Item Check Layout panel while
   typing/dragging any of its five fields — same cross-frame-call
   pattern as sidecheckSetNameFontCeiling() in overlay-sidecheck-
   core.js. Applies instantly for live preview without writing
   itemcheck_layout.json; Save is what persists it. */
window.icPreviewLayout = function(partial) {
  icLayout = Object.assign({}, icLayout, partial);
  icApplyLayout();
};


/* ── MCT theme: Item Build panel (mct_item<lane>.png rows, mct_itemtitle.png title) ─────────────
   Everything is scoped to data-theme-name="mct"; other themes keep the code above. Row art is
   1084x52 per lane (exp, jungle, mid, roam, gold = seats 1..5); the hero shows through the
   pure-black "mask" hole on each side (a mask is derived from the art's own black pixels, so a
   replaced asset needs no re-measuring). Coordinates are relative to the 1084-wide panel. */
const IC_MCT        = document.documentElement.getAttribute('data-theme-name') === 'mct';
const IC_MCT_DIR    = '/assets/overlay/M8/Ingame/';
const IC_MCT_LANES  = ['exp', 'jungle', 'mid', 'roam', 'gold'];
const IC_MCT_ROW_TOP   = 32;  /* title is 31px tall, rows start 1px below it */
const IC_MCT_ROW_PITCH = 53;
const IC_MCT_HOME_ITEM_CX = [335, 287, 239, 191, 143, 95];     /* slot 0 = nearest the hero */
const IC_MCT_AWAY_ITEM_CX = [748, 796, 844, 892, 940, 988];
const IC_MCT_ITEM = 38, IC_MCT_ITEM_CY = 25.5;
/* hole bounding boxes (home 353..446, away 638..731); the art is drawn IC_MCT_HERO_PUSH px wider and hangs past the hole's
   centre-facing side, which the mask hides — that shifts the hero toward the outer side so more of the head shows */
const IC_MCT_HERO_PUSH = 32;
const IC_MCT_HERO = { home: { x: 353, w: 93 + IC_MCT_HERO_PUSH }, away: { x: 638 - IC_MCT_HERO_PUSH, w: 93 + IC_MCT_HERO_PUSH } };
const IC_MCT_GOLD_CX = { home: 481, away: 602.5 };

/* Derives a mask PNG (data URL) from the row art: opaque where the art is pure black. */
function icMctMask(img) {
  try {
    const c = document.createElement('canvas');
    c.width = img.naturalWidth; c.height = img.naturalHeight;
    const g = c.getContext('2d');
    g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height), px = d.data;
    for (let i = 0; i < px.length; i += 4) {
      const m = Math.max(px[i], px[i + 1], px[i + 2]);
      const a = px[i + 3] < 200 ? 0 : m <= 2 ? 255 : m < 30 ? Math.round((30 - m) / 28 * 255) : 0;
      px[i] = px[i + 1] = px[i + 2] = 0; px[i + 3] = a;
    }
    g.putImageData(d, 0, 0);
    return c.toDataURL('image/png');
  } catch (e) { return null; }
}

function icMctBuildRow(r) {
  const lane = IC_MCT_LANES[r];
  const row = document.createElement('div');
  row.className = 'ic-mrow';
  row.style.top = (IC_MCT_ROW_TOP + r * IC_MCT_ROW_PITCH) + 'px';
  row.style.setProperty('--d',  (160 + r * 90) + 'ms');   /* entrance delay: top row first */
  row.style.setProperty('--xd', (r * 45) + 'ms');         /* exit delay: top row first */

  const bg = document.createElement('img');
  bg.className = 'ic-mbg';
  bg.alt = '';
  row.appendChild(bg);

  const heroBox = document.createElement('div');          /* masked by the art's black holes */
  heroBox.className = 'ic-mhero';
  const heroes = {};
  ['home', 'away'].forEach(side => {
    const h = document.createElement('img');
    h.className = 'ic-mhero-img ic-mhero-' + side;
    h.style.left = IC_MCT_HERO[side].x + 'px';
    h.style.width = IC_MCT_HERO[side].w + 'px';
    h.alt = '';
    h.onerror = () => { h.onerror = null; h.removeAttribute('src'); };
    heroBox.appendChild(h);
    heroes[side] = h;
  });
  row.appendChild(heroBox);
  /* a mask that could not be built (tainted canvas) must not leave an unmasked rectangle over the art */
  heroBox.style.visibility = 'hidden';
  const probe = new Image();
  probe.onload = () => {
    const m = icMctMask(probe);
    if (!m) return;
    heroBox.style.webkitMaskImage = heroBox.style.maskImage = 'url(' + m + ')';
    heroBox.style.visibility = '';
  };
  probe.src = IC_MCT_DIR + 'mct_item' + lane + '.png';
  bg.src = IC_MCT_DIR + 'mct_item' + lane + '.png';

  const refs = { home: { items: [] }, away: { items: [] }, heroes };
  ['home', 'away'].forEach(side => {
    const cx = side === 'home' ? IC_MCT_HOME_ITEM_CX : IC_MCT_AWAY_ITEM_CX;
    for (let k = 0; k < 6; k++) {
      const it = document.createElement('img');
      it.className = 'ic-mitem';
      it.style.left = (cx[k] - IC_MCT_ITEM / 2) + 'px';
      it.style.top  = (IC_MCT_ITEM_CY - IC_MCT_ITEM / 2) + 'px';
      it.style.setProperty('--id', (300 + k * 45) + 'ms');   /* items pop in outward from the hero */
      it.alt = '';
      it.onerror = () => { it.onerror = null; it.src = 'assets/game/items/99999.png'; };
      row.appendChild(it);
      refs[side].items.push(it);
    }
    const gold = document.createElement('div');
    gold.className = 'ic-mgold';
    gold.style.left = (IC_MCT_GOLD_CX[side] - 34) + 'px';
    const ico = document.createElement('img');
    ico.className = 'ic-mgold-icon';
    ico.src = IC_MCT_DIR + 'mct_goldicon.png';
    ico.alt = '';
    const val = document.createElement('span');
    val.className = 'ic-mgold-val';
    gold.append(ico, val);
    row.appendChild(gold);
    refs[side].gold = gold; refs[side].goldVal = val;
  });
  return { row, refs };
}

function icMctBuildPanel(overlay) {
  const title = document.createElement('div');
  title.className = 'ic-mtitle';
  const timg = document.createElement('img');
  timg.src = IC_MCT_DIR + 'mct_itemtitle.png';
  timg.alt = '';
  title.append(timg);
  overlay.appendChild(title);
  icRefs.mtitle = title;
  for (let r = 0; r < 5; r++) {
    const b = icMctBuildRow(r);
    overlay.appendChild(b.row);
    icRefs['m' + r] = b.refs;
  }
}

function icMctUpdate(data) {
  for (let i = 1; i <= 10; i++) {
    const side = i <= 5 ? 'home' : 'away';
    const r = i <= 5 ? i - 1 : i - 6;
    const ref = icRefs['m' + r];
    const pl = getPlayer(data, i);
    if (!ref || !pl || !pl.player) continue;
    const hero = ref.heroes[side];
    if (pl.player.heroid) { const u = 'assets/hero/post/' + pl.player.heroid + '_POST_HERO.webp'; if (hero.dataset.u !== u) { hero.dataset.u = u; hero.src = u; } }
    else { hero.removeAttribute('src'); delete hero.dataset.u; }
    for (let s = 0; s < 6; s++) {
      const id = pl.equipIds[s];
      const it = ref[side].items[s];
      if (id && id !== '99999') {
        const u = 'assets/game/items/' + id + '.png';
        if (it.dataset.u !== u) { it.dataset.u = u; it.src = u; }
        it.style.visibility = '';
      } else { it.removeAttribute('src'); delete it.dataset.u; it.style.visibility = 'hidden'; }
    }
    /* lane gold lead over the opposing player: shown for whichever side is ahead */
    const diff = Math.round(Number(pl.player.goldDiffPlayer) || 0);
    ref[side].goldVal.textContent = diff > 0 ? '+' + diff : '';
    ref[side].gold.classList.toggle('ic-mgold-off', diff <= 0);
  }
}

/* ── M8 theme: Item Build panel (assets/overlay/M8/Ingame/M8 Ingame/ITEM BUILD/) ─────────────
   Laid out from m8_Ingame_Item_Guide.png (PSD "M8_KO-C002 IN GAME ITEM"): panel box x 418..1502, y 724..1062, so every coordinate
   below is guide position minus (418, 724). Same data as before: hero art, 6 equip slots, lane gold lead. M8 = data-theme "playoffs"
   without data-theme-name "mct".
   Item tiles and heroes have soft edges + a frame, so each one is painted ONCE into a small canvas (icon + mask + frame) when its
   icon changes; on air only opacity / transform of finished pictures move (no live masks). CSS: ".ib8-*" in mploverlay_v7.css. */
const IC_M8        = document.documentElement.getAttribute('data-theme') === 'playoffs' && !IC_MCT;
const IC_NEW       = IC_MCT || IC_M8;   /* themes using the leaf-animated panels (longer exit) */
const IB8_DIR   = '/assets/overlay/M8/Ingame/M8%20Ingame/ITEM%20BUILD/';
const IB8_TOP   = 84, IB8_PITCH = 51;
const IB8_ITEM_X = { home: [319, 261.5, 204, 146, 88, 30], away: [695, 753, 811, 869, 927, 984] };   /* slot 0 = nearest the hero */
const IB8_HERO_X = { home: 377, away: 635 };
const IB8_SEP_X  = { home: 383, away: 689 };
const IB8_TILE_X = { home: 448, away: 570 };
const IB8_COIN_X = { home: 473, away: 594 };
const IB8_ROLE_X = 527;

function icM8Img(cls, src) {
  const im = document.createElement('img');
  im.className = cls; im.alt = ''; if (src) im.src = src;
  return im;
}

/* (ib8Load / ib8Canvas / icM8Img are shared with the M8 Emblem strip, overlay-emblemcheck.js)
   decoded image by URL, kept for the life of the page; null = missing file */
const ib8Cache = {};
function ib8Load(url) {
  return ib8Cache[url] || (ib8Cache[url] = new Promise(res => {
    const im = new Image();
    im.onload = () => (im.decode ? im.decode().catch(() => {}) : Promise.resolve()).then(() => res(im));
    im.onerror = () => { delete ib8Cache[url]; res(null); };
    im.src = url;
  }));
}
const ib8Art = IC_M8 ? Promise.all(['SLOT_EMPTY', 'SLOT_MASK', 'SLOT_FRAME', 'HERO_MASK'].map(f => ib8Load(IB8_DIR + 'M8_ITEM_' + f + '.png'))) : null;

/* paint one tile; `url` null = the empty slot. A newer request for the same tile wins. `live` = the panel is already up: the new icon eases in. */
function ib8Paint(cv, kind, url) {
  const key = url || 'empty';
  if (cv.dataset.u === key) return cv._job || null;
  cv.dataset.u = key;
  const live = cv._painted && document.getElementById('item-check-overlay').classList.contains('ic-in');
  return (cv._job = Promise.all([ib8Art, url ? ib8Load(url) : null]).then(([art, icon]) => {
    if (cv.dataset.u !== key) return;
    const [empty, mask, frame, heroMask] = art, g = cv.getContext('2d'), w = cv.width, h = cv.height;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h);
    g.imageSmoothingQuality = 'high';
    if (kind === 'item') {
      if (!icon) { if (empty) g.drawImage(empty, 0, 0); }
      else {
        g.drawImage(icon, 3, 1, 57, 49);   /* the WHOLE icon squeezed into the visible tile — never cropped (user) */
        g.globalCompositeOperation = 'destination-in'; if (mask) g.drawImage(mask, 0, 0);
        g.globalCompositeOperation = 'source-over'; if (frame) g.drawImage(frame, 0, 0);
      }
    } else if (icon) {
      const hh = 76, hw = icon.naturalWidth / icon.naturalHeight * hh;      /* face large in the window, centred on its solid part */
      g.drawImage(icon, (kind === 'away' ? 33 : 38) - hw / 2, -12, hw, hh);
      g.globalCompositeOperation = 'destination-in';
      if (kind === 'away') { g.translate(w, 0); g.scale(-1, 1); }
      if (heroMask) g.drawImage(heroMask, 0, 0);
    }
    cv._painted = true;
    if (live && cv.animate) cv.animate([{ opacity: .15, transform: 'scale(.9)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.22,1,.36,1)' });
  }));
}

function ib8Canvas(cls, w, h, x, y) {
  const c = document.createElement('canvas');
  c.className = cls; c.width = w; c.height = h; c.style.left = x + 'px'; c.style.top = y + 'px';
  return c;
}

function icM8BuildRow(overlay, r) {
  const top = IB8_TOP + r * IB8_PITCH, refs = { home: { items: [] }, away: { items: [] } };
  /* --d = entrance delay, --xd = exit delay. In: centre → out, rows top → bottom. Out: the outer tiles fold back first. */
  const put = (el, d, xd) => { el.style.setProperty('--d', (d + r * 55) + 'ms'); el.style.setProperty('--xd', (xd + r * 14) + 'ms'); overlay.appendChild(el); return el; };
  const at = (el, x, y) => { el.style.left = x + 'px'; el.style.top = y + 'px'; return el; };
  ['home', 'away'].forEach(side => {
    const A = refs[side];
    put(at(icM8Img('ib8-e ib8-sep ib8-' + side, IB8_DIR + 'M8_ITEM_SEPARATOR.png'), IB8_SEP_X[side], top + 4), 300, 90);
    A.hero = put(ib8Canvas('ib8-e ib8-slide ib8-' + side, 71, 51, IB8_HERO_X[side], top), 240, 100);
    IB8_ITEM_X[side].forEach((x, k) => A.items.push(put(ib8Canvas('ib8-e ib8-slide ib8-' + side, 62, 51, x, top), 300 + k * 45, (5 - k) * 16)));
    const gold = document.createElement('div');
    gold.className = 'ib8-e ib8-gold';
    at(gold, IB8_TILE_X[side], top);
    gold.style.backgroundImage = 'url(' + IB8_DIR + 'M8_ITEM_GOLDTILE_' + (side === 'home' ? 'L' : 'R') + '.png)';
    const coin = (c) => { const im = icM8Img('ib8-coin ' + c, IB8_DIR + 'M8_ITEM_COIN.png'); im.style.left = (IB8_COIN_X[side] - IB8_TILE_X[side]) + 'px'; gold.appendChild(im); };
    coin('ib8-coin-off'); coin('ib8-coin-on');
    A.goldVal = document.createElement('span'); A.goldVal.className = 'ib8-goldval'; gold.appendChild(A.goldVal);
    A.gold = put(gold, 190, 110);
  });
  const role = document.createElement('div');
  role.className = 'ib8-e ib8-role';
  at(role, IB8_ROLE_X, 93 + r * IB8_PITCH);
  role.style.backgroundImage = 'url(' + IB8_DIR + 'M8_ITEM_ROLES.png)';
  role.style.backgroundPosition = '0 ' + (-r * IB8_PITCH) + 'px';
  put(role, 150, 120);
  return refs;
}

/* one-off light sweep across the header text, played after the panel is in (text PNG alpha is the mask) */
function icM8AddGleam(overlay, url, x, y, w, h) {
  const g = document.createElement('div');
  g.className = 'ic8-gleam';
  g.style.left = x + 'px'; g.style.top = y + 'px'; g.style.width = w + 'px'; g.style.height = h + 'px';
  g.style.webkitMaskImage = g.style.maskImage = 'url(' + url + ')';
  g.style.webkitMaskSize = g.style.maskSize = '100% 100%';
  const bar = document.createElement('div');
  bar.className = 'ic8-gleam-bar';
  g.appendChild(bar);
  overlay.appendChild(g);
}
function icM8PlayGleam(overlay) {
  const g = overlay.querySelector('.ic8-gleam');
  if (!g) return;
  g.classList.remove('go'); void g.offsetWidth; g.classList.add('go');
}

function icM8BuildPanel(overlay) {
  const add = (cls, file, x, y) => {
    const im = icM8Img('ib8-e ' + cls, IB8_DIR + 'M8_ITEM_' + file + '.png');
    im.style.left = x + 'px'; im.style.top = y + 'px';
    overlay.appendChild(im); return im;
  };
  add('ib8-shade', 'TITLE_SHADE', 254, 0);
  add('ib8-cont', 'CONTAINER', 0, 84);
  for (let r = 0; r < 5; r++) icRefs['m' + r] = icM8BuildRow(overlay, r);
  add('ib8-flame ib8-home', 'FLAME', 302, 8);
  add('ib8-flame ib8-away', 'FLAME', 726, 8);
  add('ib8-title', 'TITLE', 362, 26);
  icM8AddGleam(overlay, IB8_DIR + 'M8_ITEM_TITLE.png', 362, 26, 360, 45);
}

/* returns a promise once every icon of this update is painted (used before the entrance) */
function icM8Update(data) {
  const jobs = [];
  for (let i = 1; i <= 10; i++) {
    const side = i <= 5 ? 'home' : 'away';
    const ref = icRefs['m' + (i <= 5 ? i - 1 : i - 6)];
    const pl = getPlayer(data, i);
    if (!ref || !pl || !pl.player) continue;
    const A = ref[side];
    jobs.push(ib8Paint(A.hero, side, pl.player.heroid ? 'assets/hero/post/' + pl.player.heroid + '_POST_HERO.webp' : null));
    for (let s = 0; s < 6; s++) {
      const id = pl.equipIds[s];
      jobs.push(ib8Paint(A.items[s], 'item', id && id !== '99999' ? 'assets/game/items/' + id + '.png' : null));
    }
    /* lane gold lead: gold coin + "+N" on the side that is ahead, grey coin and no number on the other (as in the guide) */
    const diff = Math.round(Number(pl.player.goldDiffPlayer) || 0), txt = diff > 0 ? '+' + diff : '';
    if (txt && A.goldVal.textContent !== txt) A.goldVal.textContent = txt;
    A.gold.classList.toggle('on', diff > 0);
  }
  return Promise.all(jobs);
}

function icBuildPanel() {
  const overlay = document.getElementById('item-check-overlay');
  if (!overlay) return;
  if (IC_MCT) { icMctBuildPanel(overlay); return; }
  if (IC_M8) { icM8BuildPanel(overlay); return; }

  const isAnniv = document.documentElement.getAttribute('data-theme') === '10th_anniversary';
  const isPlayoffs = document.documentElement.getAttribute('data-theme') === 'playoffs';
  const icAssetDir = isAnniv ? '/assets/overlay/ingame/anniversary/' : isPlayoffs ? '/assets/overlay/ingame/playoffs/' : '/assets/overlay/ingame/';

  const bg = document.createElement('img');
  bg.className = 'ic-bg';
  bg.src = icAssetDir + 'ingameitemback2.png';
  bg.alt = '';
  overlay.appendChild(bg);

  /* Banner riding above the panel, same slide, same bounce+sheen
     flourish pattern as golddiff-check's .gdc-smart chip. */
  const label = document.createElement('div');
  label.className = 'ic-label';
  label.id = 'ic-label';

  const labelImg = document.createElement('img');
  labelImg.className = 'ic-label-img';
  labelImg.src = icAssetDir + 'ingameitemlabel.png';
  labelImg.alt = '';
  label.appendChild(labelImg);

  const labelSheen = document.createElement('div');
  labelSheen.className = 'ic-label-sheen';
  label.appendChild(labelSheen);

  overlay.appendChild(label);
  icRefs.label = label;

  for (let i = 1; i <= 10; i++) {
    icBuildRow(i).forEach(el => overlay.appendChild(el));
  }
}
icBuildPanel();

function icUpdate(data) {
  if (!icShouldShow) return;
  if (IC_MCT) { icMctUpdate(data); return; }
  if (IC_M8) { icM8Update(data); return; }
  for (let i = 1; i <= 10; i++) {
    const r   = getPlayer(data, i);
    const ref = icRefs[i];
    if (!r || !r.player || !ref) continue;

    const heroId = r.player.heroid;
    if (heroId) ref.portrait.src = heroWebUrl(heroId);
    else        ref.portrait.removeAttribute('src');

    ref.goldText.textContent = icFormatGold(r.player.gold);

    for (let s = 0; s < 6; s++) {
      const id = r.equipIds[s] || '99999';
      ref.items[s].src = `assets/game/items/${id}.png`;
    }
  }
}
registerPollHandler(icUpdate);

/* Waits for every <img> under `overlay` to finish loading (or errors, or
   maxWaitMs elapses) — same shape as postgame.html's preloadMedia(). On a
   freshly-reloaded page none of the ~60 item/portrait icons are cached
   yet, so setting all their src at once and immediately starting the
   slide-in transition let the burst of first-time image decodes stall
   the main thread right on the transition's opening frames, making it
   look like it "pops in" partway instead of sliding from the start.
   Once every icon is cached (every show after the first), there's
   nothing to wait on and this resolves immediately. */
function icPreloadImages(overlay, maxWaitMs) {
  const els = overlay.querySelectorAll('img');
  return Promise.all(Array.from(els).map(el => new Promise(resolve => {
    /* decode() too: a loaded-but-undecoded image decodes on first paint, which is a visible hitch mid-animation */
    if (!el.getAttribute('src')) return resolve();
    if (el.complete) { (el.decode ? el.decode().catch(() => {}) : Promise.resolve()).then(resolve); setTimeout(resolve, maxWaitMs); return; }
    el.addEventListener('load', () => (el.decode ? el.decode().catch(() => {}) : Promise.resolve()).then(resolve), { once: true });
    el.addEventListener('error', resolve, { once: true });
    setTimeout(resolve, maxWaitMs);
  })));
}

async function icAnimateIn() {
  icShouldShow = true;
  clearTimeout(icOutTimer);
  const clip    = document.getElementById('item-check-clip');
  const overlay = document.getElementById('item-check-overlay');

  await icFetchLayout();
  if (!icShouldShow) return; /* hidden again while we were fetching layout */

  if (lastData) icUpdate(lastData);
  if (IC_M8 && lastData) await Promise.race([icM8Update(lastData), new Promise(r => setTimeout(r, 900))]);   /* every tile painted before the first frame */
  await icPreloadImages(overlay, 900);
  if (!icShouldShow) return; /* hidden again while we were preloading */

  clip.style.display = 'block';
  /* Double rAF (same technique as slideOut() in overlay-core.js) so the
     browser commits a full style+layout+paint pass at the base rule's
     translateY(324px) before .ic-in changes it — going from display:none
     straight to the "in" transform in the same tick can otherwise skip
     the transition entirely. */
  requestAnimationFrame(() => requestAnimationFrame(() => {
    overlay.classList.add('ic-in');
  }));

  /* Bounce + sheen flourish on the label banner once the 350ms slide-in
     finishes — same pattern as golddiff-check's gdcPlaySmartFlourish(). */
  if (IC_M8) setTimeout(() => { if (icShouldShow) icM8PlayGleam(overlay); }, 1000);   /* header text gleam, once, after the slide-in */
  if (IC_NEW) return;   /* MCT / M8 title has no sheen */
  setTimeout(() => {
    if (!icShouldShow) return;
    icRefs.label.classList.remove('ic-bounce-play', 'ic-sheen-play');
    void icRefs.label.offsetWidth;
    icRefs.label.classList.add('ic-bounce-play', 'ic-sheen-play');
  }, 350);
}

function icAnimateOut() {
  icShouldShow = false;
  const clip    = document.getElementById('item-check-clip');
  const overlay = document.getElementById('item-check-overlay');
  /* Just remove .ic-in — the transition lives on the base rule, so this
     animates back to it smoothly instead of snapping instantly with
     nothing left to transition (that was the earlier "stall" bug). */
  overlay.classList.remove('ic-in');
  if (IC_M8) { const g = overlay.querySelector('.ic8-gleam'); if (g) g.classList.remove('go'); }   /* never leave a shine behind */
  clearTimeout(icOutTimer);
  icOutTimer = setTimeout(() => {
    clip.style.display = 'none';
  }, IC_M8 ? 560 : IC_NEW ? 750 : 350);
  /* Resume any kill events that queued up while this panel was blocking
     them (see killEventsBlocked() in overlay-killevents.js). */
  playNextKillEvent();
}
