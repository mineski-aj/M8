/* ── Trinity "eventer" overlay ──
   M8: see "M8 card" below (art in assets/overlay/M8/Ingame/M8 Ingame/TRINITY/).
   MCT (data-theme-name="mct"): mct_trinitybacker.png (388x90, rings baked in) is the HOME art (flat edge left); away = flipped. Title is two lines of
   text (kind name / "TRINITY") in Tandelle Bold, centred in the left 168px; the card sits exactly on the player-card slot (top 345 + 90n). */
const TRN_MCT = document.documentElement.getAttribute('data-theme-name') === 'mct';
const TRN_W = 388, TRN_RING_CX = [200, 269, 337], TRN_RING_CY = 44.5, TRN_ICON_D = 60;
const TRN_TITLE_LEFT = 0, TRN_TITLE_W = 168, TRN_TITLE_H = 86, TRN_TITLE_TOP = 2;
/* fit the two title lines (never measured while hidden — call after the clip is display:block) */
function trnFitMctTitle(ph) {
  ph.querySelectorAll('span').forEach(function (sp) {
    sp.style.fontSize = '';
    const w = sp.offsetWidth, max = 150;
    if (w > max) sp.style.fontSize = (44.5 * max / w) + 'px';
  });
}

/* Trinity kinds. A trinity fires when a player's owned Tier-3 items newly contain ALL THREE items of a kind. Anything else = no event. */
const TRINITY_KINDS = {
  swift:     { name: 'SWIFT',     items: ['2008', '2009', '2006'] },
  magic:     { name: 'MAGIC',     items: ['3110', '3101', '3102'] },
  physical:  { name: 'PHYSICAL',  items: ['3009', '3001', '3008'] },
  lifesteal: { name: 'LIFESTEAL', items: ['2013', '3004', '2208'] },
  critical:  { name: 'CRITICAL',  items: ['3005', '3003', '3002'] },
  hybrid:    { name: 'HYBRID',    items: ['2013', '2208', '3204'] },
};
const TRINITY_KIND_ORDER = Object.keys(TRINITY_KINDS);

/* ── M8 card ──
   Laid out from the PSD "M8_KO-C022 TRINITY ITEM" (SWIFT = away, MAGIC = home): 520x90 on the player-card slot (top 345 + 90n), outer edge flush with
   the screen, inner edge soft; away = the backing mirrored. Kind name = live text (so all six kinds work), "TRINITY" = art, items = our own
   icons, whole, squeezed into the soft-edged tiles and painted once into canvases — only opacity / transform move. CSS: ".tr8-*".
   In: the backing glides in from the outer edge, the title follows, the tiles unfold one by one. Out: the tiles fold back, the backing leaves last. */
const TR8_DIR = 'assets/overlay/M8/Ingame/M8%20Ingame/TRINITY/M8_TRINITY_';
const TR8 = { home: { clip: 0, title: 96.5, text: 12, tiles: 190 }, away: { clip: 1400, title: 424, text: 338, tiles: 14 } };
const TR8_TITLE_W = 170, TR8_TITLE_PX = 45.5, TR8_BASELINE = 46;
let tr8ArtP = null;   /* loaded on first use: the shared loader (overlay-itemcheck.js) comes after this file */
const tr8Art = () => tr8ArtP || (tr8ArtP = Promise.all(['TILE_MASK', 'TILE_FRAME'].map(f => ib8Load(TR8_DIR + f + '.png'))));
const tr8Ctx = document.createElement('canvas').getContext('2d');

function buildTrinityM8(i) {
  const side = i <= 5 ? 'home' : 'away', g = TR8[side];
  const clip = document.createElement('div');
  clip.className = 'tr8-clip ' + side;
  clip.id = `trinity-evt-${i}`;
  clip.style.left = g.clip + 'px';
  clip.style.top = (345 + (i - 1) % 5 * 90) + 'px';
  const put = (el, cls, x, y, d, xd) => { el.className = 'tr8-e ' + cls; el.style.left = x + 'px'; el.style.top = y + 'px'; el.style.setProperty('--d', d + 'ms'); el.style.setProperty('--xd', xd + 'ms'); clip.appendChild(el); return el; };
  put(icM8Img('', TR8_DIR + 'BG.png'), 'tr8-bg', 0, 0, 0, 130);
  const name = put(document.createElement('div'), 'tr8-kind', g.title, 0, 150, 60);
  name.appendChild(document.createElement('span'));
  put(icM8Img('', TR8_DIR + 'TEXT.png'), 'tr8-text', g.text, 53, 220, 60);
  const tiles = [0, 1, 2].map(k => {
    const order = side === 'home' ? k : 2 - k;                       /* 0 = next to the title: unfolds away from it */
    const box = put(document.createElement('div'), 'tr8-tile', g.tiles + k * 106, 0, 260 + order * 90, (2 - order) * 40);
    const cv = ib8Canvas('', 105, 90, 0, 0); box.appendChild(cv);
    const sheen = document.createElement('div'); sheen.className = 'evt-sheen';
    const win = document.createElement('div'); win.className = 'tr8-shine'; win.appendChild(sheen); box.appendChild(win);   /* kept inside the solid part of the tile */
    return { cv, sheen };
  });
  document.getElementById('scene').insertBefore(clip, document.getElementById('player-ui-overlay'));
  trinityRefs[i] = { clip, tiles, name: name.firstChild };
  tr8Art();
}
/* long kind names squeeze sideways first (to 74%), then shrink; the letters always stand on the same line */
function tr8Title(el, txt) {
  tr8Ctx.font = "600 100px 'Kalnia'";
  const w = tr8Ctx.measureText(txt).width / 100, sx = Math.max(.74, Math.min(1, TR8_TITLE_W / (w * TR8_TITLE_PX)));
  const px = Math.min(TR8_TITLE_PX, TR8_TITLE_W / (w * sx));
  el.textContent = txt;
  el.style.fontSize = px + 'px'; el.style.top = (TR8_BASELINE - .875 * px) + 'px'; el.style.transform = 'translateX(-50%) scaleX(' + sx + ')';
}
function tr8Paint(cv, id) {
  return Promise.all([tr8Art(), id ? ib8Load('assets/game/items/' + id + '.png') : null]).then(([art, icon]) => {
    const g = cv.getContext('2d');
    g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, 105, 90); g.imageSmoothingQuality = 'high';
    if (icon) { g.drawImage(icon, 1, 0, 102, 90); g.globalCompositeOperation = 'destination-in'; }
    if (art[0]) g.drawImage(art[0], 0, 0);
    g.globalCompositeOperation = 'source-over'; if (art[1]) g.drawImage(art[1], 0, 0);
  });
}
function triggerTrinityM8(i, ids, def) {
  const btn = document.querySelector(`.trinity-debug-btn[data-player="${i}"]`);
  if (btn) btn.disabled = true;
  const { clip, tiles, name } = trinityRefs[i];
  let done = false, guard;
  const cleanup = () => {
    if (done) return; done = true;
    clearTimeout(guard);
    clip.classList.remove('tr8-in'); clip.style.display = 'none';
    tiles.forEach(t => t.sheen.classList.remove('sweep'));
    isPlayingTrinity[i] = false;
    if (btn) btn.disabled = false;
    playNextQueued(i);
  };
  guard = setTimeout(cleanup, 5000);
  const font = document.fonts && document.fonts.load ? document.fonts.load("600 45px 'Kalnia'").catch(() => {}) : null;
  /* everything painted before the first frame (never waits longer than 600 ms) */
  Promise.race([Promise.all([font, ...tiles.map((t, k) => tr8Paint(t.cv, ids[k]))]), new Promise(r => setTimeout(r, 600))]).then(() => {
    if (done) return;
    tr8Title(name, def.name);
    clip.style.display = 'block';
    requestAnimationFrame(() => requestAnimationFrame(() => clip.classList.add('tr8-in')));
    tiles.forEach((t, k) => setTimeout(() => { if (!done) t.sheen.classList.add('sweep'); }, 850 + (i <= 5 ? k : 2 - k) * 110));
    setTimeout(() => { if (done) return; clip.classList.remove('tr8-in'); setTimeout(cleanup, 430); }, 2800);
  });
}

function buildTrinityOverlay(i) {
  if (!TRN_MCT) { buildTrinityM8(i); return; }
  const side = i <= 5 ? 'home' : 'away';
  const pos  = i <= 5 ? i - 1 : i - 6;
  const flip = side === 'away';

  const clip = document.createElement('div');
  clip.className = 'trn2-clip ' + side;
  clip.id = `trinity-evt-${i}`;
  clip.style.left = (side === 'home' ? 0 : 1920 - TRN_W) + 'px';
  clip.style.top  = (345 + pos * 90) + 'px';

  const card = document.createElement('div');
  card.className = 'trn2-card';

  const bg = document.createElement('img');
  bg.className = 'trn2-bg' + (flip ? ' flip' : '');
  bg.src = 'assets/overlay/M8/Ingame/mct_trinitybacker.png';
  bg.alt = '';
  card.appendChild(bg);

  const titleLeft = flip ? TRN_W - TRN_TITLE_LEFT - TRN_TITLE_W : TRN_TITLE_LEFT;
  const ph = document.createElement('div');
  ph.className = 'trn2-title-ph';
  ph.style.cssText = `left:${titleLeft}px;top:${TRN_TITLE_TOP}px;width:${TRN_TITLE_W}px;height:${TRN_TITLE_H}px;`;
  const phKind = document.createElement('span'); phKind.className = 'trn2-ph-kind';
  const phSub  = document.createElement('span'); phSub.className = 'trn2-ph-sub'; phSub.textContent = 'TRINITY';
  ph.appendChild(phKind); ph.appendChild(phSub);
  card.appendChild(ph);

  const items = TRN_RING_CX.map((cx, idx) => {
    /* reading order is always left -> right: home is mirrored, so its first item takes the mirrored LAST ring */
    const centre = flip ? TRN_W - TRN_RING_CX[TRN_RING_CX.length - 1 - idx] : cx;
    const itemBox = document.createElement('div');
    itemBox.className = 'trn2-item';
    itemBox.style.left = (centre - TRN_ICON_D / 2) + 'px';
    itemBox.style.top  = (TRN_RING_CY - TRN_ICON_D / 2) + 'px';
    const itemIcon = document.createElement('img');
    itemIcon.className = 'trn2-icon';
    itemIcon.alt = '';
    const sheen = document.createElement('div');
    sheen.className = 'evt-sheen';
    itemBox.appendChild(itemIcon);
    itemBox.appendChild(sheen);
    card.appendChild(itemBox);
    return { itemIcon, sheen };
  });

  clip.appendChild(card);
  document.getElementById('scene').insertBefore(clip, document.getElementById('player-ui-overlay'));

  trinityRefs[i] = { clip, items, ph, phKind };
}

function resetTrinity(i) {
  const { clip, items } = trinityRefs[i];
  clip.classList.remove('trn2-in');
  items.forEach(({ sheen }) => sheen.classList.remove('sweep'));
}

/* core_item = { difference, fastestTime, status: 'late'|'no_data'|..., time, item_1..3 } from the game feed
   (player.extra_param.core_item or player.core_item). Returns the phase-2 view model or null (no data). */
function getCoreItem(player) {
  return (player && ((player.extra_param && player.extra_param.core_item) || player.core_item)) || null;
}
function coreItemPhase2(core) {
  if (!core || core.status === 'no_data') return null;
  const time = parseInt(core.time) || 0, fastest = parseInt(core.fastestTime) || 0;
  let diff = Math.abs(parseInt(core.difference) || 0);
  if (!time || !fastest) return null;
  if (!diff) diff = Math.abs(time - fastest);
  if (!diff) return null;
  const slower = core.status === 'late' ? true : (time > fastest);
  const m = Math.floor(time / 60), s = time % 60;
  return { timeStr: m + ':' + String(s).padStart(2, '0'), slower, text: diff + 's ' + (slower ? 'SLOWER' : 'FASTER') };
}

/* kind = key of TRINITY_KINDS. t3ItemIds = the three item ids to show (left -> right). */
function triggerTrinity(i, t3ItemIds, kind) {
  const def = TRINITY_KINDS[kind];
  if (!def) return;                              /* unknown kind -> never trigger */
  if (isPlayingTrinity[i]) return;
  isPlayingTrinity[i] = true;
  if (!TRN_MCT) { triggerTrinityM8(i, t3ItemIds, def); return; }
  const btn = document.querySelector(`.trinity-debug-btn[data-player="${i}"]`);
  if (btn) btn.disabled = true;
  const { clip, items, ph, phKind } = trinityRefs[i];

  let outerGuard;
  let cleanedUp = false;
  const cleanup = () => {
    if (cleanedUp) return;
    cleanedUp = true;
    clearTimeout(outerGuard);
    resetTrinity(i);
    clip.style.display  = 'none';
    isPlayingTrinity[i]  = false;
    if (btn) btn.disabled = false;
    playNextQueued(i);
  };
  outerGuard = setTimeout(cleanup, 4500);

  phKind.textContent = def.name; ph.style.display = 'flex';

  items.forEach(({ itemIcon }, idx) => {
    itemIcon.src = t3ItemIds[idx] ? `assets/game/items/${t3ItemIds[idx]}.png` : '';
  });
  resetTrinity(i);
  clip.style.display = 'block';
  trnFitMctTitle(ph);
  requestAnimationFrame(() => requestAnimationFrame(() => {
    clip.classList.add('trn2-in');
  }));

  items.forEach(({ sheen }, idx) => {
    setTimeout(() => { sheen.classList.add('sweep'); }, 400 + idx * 120);
  });

  setTimeout(() => {
    if (cleanedUp) return;
    clip.classList.remove('trn2-in');
    setTimeout(cleanup, 350);
  }, 2400);
}
