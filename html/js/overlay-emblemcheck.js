/* ── [FEATURE: emblem-check] ──────────────────────────────────────
   Coordinates below are measured directly off
   assets/overlay/ingame/emblemback.png (1920×286) — see the CSS block in
   mploverlay_v7.css for the full measurement notes.

   Slot 1-5 role resolution (seat_N isn't reliably lane-ordered) is
   handled by the shared getPlayerByRole() in overlay-core.js. */
const ECC_STEP         = 160.5;
const ECC_HOME_FIRST_X = 27;
const ECC_AWAY_FIRST_X = 1749;
const ECC_NAME_MAX_W   = 105;

let eccShouldShow = false;
let eccOutTimer   = null;
const eccRefs     = {};

function eccFitName(el) {
  el.style.fontSize = '13px';
  if (el.scrollWidth <= ECC_NAME_MAX_W) return;
  let lo = 8, hi = 13;
  while (hi - lo > 0.5) {
    const mid = (lo + hi) / 2;
    el.style.fontSize = mid + 'px';
    if (el.scrollWidth <= ECC_NAME_MAX_W) lo = mid; else hi = mid;
  }
  el.style.fontSize = lo + 'px';
}

function eccBuildCard(i) {
  const side    = i <= 5 ? 'home' : 'away';
  const slotIdx = i <= 5 ? i : i - 5;
  const left    = side === 'home'
    ? ECC_HOME_FIRST_X + (slotIdx - 1) * ECC_STEP
    : ECC_AWAY_FIRST_X - (slotIdx - 1) * ECC_STEP;

  const portrait = document.createElement('img');
  portrait.className = 'ecc-portrait';
  portrait.style.left = left + 'px';
  portrait.style.top  = '29px';
  portrait.alt = '';
  portrait.onerror = () => { portrait.onerror = null; portrait.removeAttribute('src'); };

  const roleIcon = document.createElement('img');
  roleIcon.className = 'ecc-role-icon';
  /* Sits near the card's own inner edge in the banner row — home
     close to the portrait's left edge (left+6), away mirrored,
     close to the portrait's right edge (left+127). */
  roleIcon.style.left = (side === 'home' ? left + 6 : left + 127) + 'px';
  roleIcon.style.top  = '118px';
  roleIcon.alt = '';
  roleIcon.src = ROLE_ICONS[slotIdx];

  const nameOuter = document.createElement('div');
  nameOuter.className = 'ecc-name ' + (side === 'home' ? 'ecc-name-home' : 'ecc-name-away');
  nameOuter.style.left = (side === 'home' ? left + 33 : left) + 'px';
  nameOuter.style.top  = '118px';
  const nameInner = document.createElement('span');
  nameOuter.appendChild(nameInner);

  const mainRune = document.createElement('img');
  mainRune.className = 'ecc-mainrune';
  mainRune.style.left = (left + 50) + 'px';
  mainRune.style.top  = '160px';
  mainRune.alt = '';
  mainRune.onerror = () => { mainRune.onerror = null; mainRune.removeAttribute('src'); };

  const SUB_X = [8, 55, 102];
  const subRunes = SUB_X.map(x => {
    const sub = document.createElement('img');
    sub.className = 'ecc-subrune';
    sub.style.left = (left + x) + 'px';
    sub.style.top  = '223px';
    sub.alt = '';
    sub.onerror = () => { sub.onerror = null; sub.removeAttribute('src'); };
    return sub;
  });

  eccRefs[i] = { portrait, nameInner, mainRune, subRunes };
  return [portrait, roleIcon, nameOuter, mainRune, ...subRunes];
}


/* ── MCT theme: Emblem panel (mct_emblembacker.png sliced into 5 rows + mct_emblemtitle.png title) ──────────
   Same construction and animation language as the MCT Item Build panel (overlay-itemcheck.js): the combined
   812x264 backer is sliced into five 812x52 rows (pitch 53) so each row animates on its own, the post hero shows
   through the backer's pure-black holes via a mask derived from the art, and only opacity/transform ever animate. */
const ECC_MCT        = document.documentElement.getAttribute('data-theme-name') === 'mct';
const ECC_MCT_DIR    = '/assets/overlay/M8/Ingame/';
const ECC_MCT_BACKER = ECC_MCT_DIR + 'mct_emblembacker.png';
const ECC_MCT_ROW_TOP = 32, ECC_MCT_ROW_PITCH = 53, ECC_MCT_W = 812, ECC_MCT_H = 264;
const ECC_MCT_CY = 26, ECC_MCT_RUNE = 40;
/* circle centres, home side; the away side is the mirror (812 - x). Order outer→inner: talents 1,2,3 then the main emblem. */
const ECC_MCT_HOME_CX = { sub: [106, 154.5, 203], main: 270 };
const ECC_MCT_PUSH = 32;                                        /* hero shift toward the outer side, see IC_MCT_HERO_PUSH */
const ECC_MCT_HERO = { home: { x: 292, w: 87 + ECC_MCT_PUSH }, away: { x: 433 - ECC_MCT_PUSH, w: 87 + ECC_MCT_PUSH } };

function eccMctBuildRow(r, maskUrl) {
  const row = document.createElement('div');
  row.className = 'ecc-mrow';
  row.style.top = (ECC_MCT_ROW_TOP + r * ECC_MCT_ROW_PITCH) + 'px';
  row.style.setProperty('--d',  (160 + r * 90) + 'ms');
  row.style.setProperty('--xd', (r * 45) + 'ms');                 /* exit: top row first */

  const bg = document.createElement('div');
  bg.className = 'ecc-mbg';
  bg.style.backgroundImage = 'url(' + ECC_MCT_BACKER + ')';
  bg.style.backgroundPosition = '0 ' + (-r * ECC_MCT_ROW_PITCH) + 'px';
  row.appendChild(bg);

  const heroBox = document.createElement('div');
  heroBox.className = 'ecc-mhero';
  heroBox.style.webkitMaskPosition = heroBox.style.maskPosition = '0 ' + (-r * ECC_MCT_ROW_PITCH) + 'px';
  if (maskUrl) heroBox.style.webkitMaskImage = heroBox.style.maskImage = 'url(' + maskUrl + ')';
  else heroBox.style.visibility = 'hidden';                       /* no mask → never show an unmasked rectangle */
  const heroes = {};
  ['home', 'away'].forEach(side => {
    const h = document.createElement('img');
    h.className = 'ecc-mhero-img ecc-mhero-' + side;
    h.style.left = ECC_MCT_HERO[side].x + 'px';
    h.style.width = ECC_MCT_HERO[side].w + 'px';
    h.alt = '';
    h.onerror = () => { h.onerror = null; h.removeAttribute('src'); };
    heroBox.appendChild(h);
    heroes[side] = h;
  });
  row.appendChild(heroBox);

  const refs = { heroes, home: {}, away: {} };
  ['home', 'away'].forEach(side => {
    const mir = x => side === 'home' ? x : ECC_MCT_W - x;
    const mk = (cx, delay) => {
      const im = document.createElement('img');
      im.className = 'ecc-mrune';
      im.style.left = (mir(cx) - ECC_MCT_RUNE / 2) + 'px';
      im.style.top  = (ECC_MCT_CY - ECC_MCT_RUNE / 2) + 'px';
      im.style.setProperty('--id', delay + 'ms');
      im.alt = '';
      im.onerror = () => { im.onerror = null; im.removeAttribute('src'); };
      row.appendChild(im);
      return im;
    };
    refs[side].main = mk(ECC_MCT_HOME_CX.main, 300);              /* nearest the hero first, then outward */
    refs[side].subs = [mk(ECC_MCT_HOME_CX.sub[0], 435), mk(ECC_MCT_HOME_CX.sub[1], 390), mk(ECC_MCT_HOME_CX.sub[2], 345)];
  });
  return { row, refs };
}

function eccMctBuildPanel(overlay) {
  const title = document.createElement('div');
  title.className = 'ecc-mtitle';
  const timg = document.createElement('img');
  timg.src = ECC_MCT_DIR + 'mct_emblemtitle.png';
  timg.alt = '';
  title.appendChild(timg);
  overlay.appendChild(title);

  /* one mask for the whole backer; each row offsets into it */
  const probe = new Image();
  const rows = [];
  for (let r = 0; r < 5; r++) {
    const b = eccMctBuildRow(r, null);
    overlay.appendChild(b.row);
    eccRefs['m' + r] = b.refs;
    rows.push(b.row);
  }
  probe.onload = () => {
    const m = icMctMask(probe);
    if (!m) return;
    rows.forEach(row => {
      const hb = row.querySelector('.ecc-mhero');
      hb.style.webkitMaskImage = hb.style.maskImage = 'url(' + m + ')';
      hb.style.visibility = '';
    });
  };
  probe.src = ECC_MCT_BACKER;
}

function eccMctUpdate(data) {
  for (let i = 1; i <= 10; i++) {
    const campId = i <= 5 ? 1 : 2, slotIdx = i <= 5 ? i : i - 5;
    const side = i <= 5 ? 'home' : 'away';
    const seat = getPlayerByRole(data, campId, slotIdx);
    const ref = eccRefs['m' + (slotIdx - 1)];
    if (!seat || !ref) continue;
    const set = (img, url) => {
      if (url) { if (img.dataset.u !== url) { img.dataset.u = url; img.src = url; } img.style.visibility = ''; }
      else { img.removeAttribute('src'); delete img.dataset.u; img.style.visibility = 'hidden'; }
    };
    const hero = ref.heroes[side];
    const hu = seat.heroid ? 'assets/hero/post/' + seat.heroid + '_POST_HERO.webp' : null;
    if (hu) { if (hero.dataset.u !== hu) { hero.dataset.u = hu; hero.src = hu; } } else { hero.removeAttribute('src'); delete hero.dataset.u; }
    set(ref[side].main, eccRuneUrl(seat.rune_id));
    const rm = seat.rune_map || {};
    [seat.rune_map_1 || rm['1'], seat.rune_map_2 || rm['2'], seat.rune_map_3 || rm['3']]
      .forEach((id, k) => set(ref[side].subs[k], eccRuneUrl(id)));
  }
}

/* ── M8 theme: Emblem strip (assets/overlay/M8/Ingame/M8 Ingame/EMBLEM BUILD/) ─────────
   Laid out from m8_ingame_emblem_guide.png (PSD "M8_KO-C003 IN GAME EMBLEM"): ten 174px cards along the bottom of the screen, each side in
   lane order EXP → GOLD, over a full-width fade. y values below are guide y minus 810. Per card: role glyph, IGN, hero, and four icons:
   big = core talent (tier 3), small = tier 1, tier 2, emblem set (tier = 2nd-last digit of the talent id: 7[3]1, 12[3]1).
   Heroes / icons are painted once into canvases (mask, disc and ring baked in), so only opacity / transform move. CSS: ".eb8-*". */
const ECC_M8   = IC_M8;
const EB8_DIR  = '/assets/overlay/M8/Ingame/M8%20Ingame/EMBLEM%20BUILD/M8_EMBLEM_';
const EB8_X    = { home: [19, 203, 386, 570, 753], away: [994, 1178, 1361, 1545, 1728] };
const EB8_NAME_W = 138, EB8_NAME_PX = 17, EB8_NAME_SX = 0.71;   /* guide: Panchang Semibold 17px squeezed to 71% */
const eb8Art = ECC_M8 ? Promise.all(['HERO_MASK', 'SLOT_BIG', 'RING_BIG', 'SLOT_SMALL', 'RING_SMALL'].map(f => ib8Load(EB8_DIR + f + '.png'))) : null;

/* where the face sits in assets/hero/post/<id>_POST_HERO.webp, % of the picture width (index 0 = hero 1; a newer hero = 50, add it here) */
const EB8_FACE_X = [
  44,50,51,52,45,53,56,53,47,49,50,50,47,47,50,55,54,48,52,46,50,44,40,44,40,53,46,46,57,52,46,51,59,
  55,56,46,50,55,55,53,55,46,50,46,55,55,41,50,51,47,51,51,52,47,51,43,49,56,49,51,47,46,58,49,47,56,
  52,44,50,45,48,45,51,45,58,54,46,52,55,57,50,54,52,55,46,49,39,54,52,48,52,45,48,48,48,44,47,47,52,
  46,52,46,51,50,54,45,52,44,51,51,55,57,52,42,52,54,48,42,47,49,49,54,46,49,57,47,52,44,40,46,52,44,
  61,50];

/* paint a hero / icon canvas; for a hero the last argument is its face position (%); same rules as ib8Paint: newest request wins, a change while on air eases in */
function eb8Paint(cv, kind, url, zoom) {
  const key = url || 'empty';
  if (cv.dataset.u === key) return cv._job || null;
  cv.dataset.u = key;
  const live = cv._painted && document.getElementById('emblem-check-overlay').classList.contains('ecc-in');
  return (cv._job = Promise.all([eb8Art, url ? ib8Load(url) : null]).then(([art, pic]) => {
    if (cv.dataset.u !== key) return;
    const g = cv.getContext('2d'), w = cv.width, h = cv.height;
    g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h); g.imageSmoothingQuality = 'high';
    if (kind === 'hero') {
      if (pic) {
        /* 226x130 photo scaled to 305x175: fills the window, face centred left-right, lifted so the icons stay below it */
        const pw = 305, ph = 175, x = Math.min(0, Math.max(w - pw, w / 2 - pw * (zoom || 50) / 100));
        g.drawImage(pic, x, -17, pw, ph);
        g.globalCompositeOperation = 'destination-in'; if (art[0]) g.drawImage(art[0], 0, 0);
      }
    } else {
      const big = kind === 'big', disc = art[big ? 1 : 3], ring = art[big ? 2 : 4];
      if (disc) g.drawImage(disc, 0, 0);
      if (pic) {
        const s = (big ? 64 : 34) * (zoom || 1);
        g.save(); g.beginPath(); g.arc(w / 2, h / 2, big ? 31 : 16.5, 0, Math.PI * 2); g.clip();
        g.drawImage(pic, (w - s) / 2, (h - s) / 2, s, s); g.restore();
      }
      if (ring) g.drawImage(ring, 0, 0);
    }
    cv._painted = true;
    if (live && cv.animate) cv.animate([{ opacity: .15, transform: 'scale(.9)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.22,1,.36,1)' });
  }));
}

/* IGN: a long one shrinks to 13px, then squeezes further sideways; measured on a canvas (the panel may still be display:none) */
const eb8Ctx = document.createElement('canvas').getContext('2d');
function eb8FitName(el, name) {
  const key = name + '|' + (document.fonts && document.fonts.check("600 16px 'Panchang'") ? 1 : 0);
  if (el.dataset.k === key) return;
  el.dataset.k = key; el.textContent = name;
  eb8Ctx.font = "600 100px 'Panchang'";
  const w1 = eb8Ctx.measureText(name).width / 100;
  const px = w1 ? Math.max(13, Math.min(EB8_NAME_PX, EB8_NAME_W / (w1 * EB8_NAME_SX))) : EB8_NAME_PX;
  el.style.fontSize = px + 'px';
  el.style.transform = 'scaleX(' + (w1 ? Math.min(EB8_NAME_SX, EB8_NAME_W / (w1 * px)) : EB8_NAME_SX) + ')';
}

function eccM8BuildPanel(overlay) {
  const add = (el, x, y, d, xd) => { el.style.left = x + 'px'; el.style.top = y + 'px'; el.style.setProperty('--d', d + 'ms'); el.style.setProperty('--xd', xd + 'ms'); overlay.appendChild(el); return el; };
  add(icM8Img('eb8-e eb8-base', EB8_DIR + 'BASE.png'), 0, 0, 0, 190);
  add(icM8Img('eb8-e eb8-mark', EB8_DIR + 'MARK.png'), 942, 133, 120, 150);
  ['home', 'away'].forEach(side => EB8_X[side].forEach((x, k) => {
    const c = side === 'home' ? 4 - k : k;                 /* 0 = next to the centre: in = centre outwards, out = back towards the centre */
    const d = 120 + c * 50, xd = (4 - c) * 24;
    const R = eccRefs[side + k] = {};
    R.hero = add(ib8Canvas('eb8-e eb8-card', 174, 162, 0, 0), x, 74, d, xd);
    add(icM8Img('eb8-e eb8-card', EB8_DIR + 'NAMEBAR.png'), x, 50, d, xd);
    const role = document.createElement('div'); role.className = 'eb8-e eb8-card eb8-role';
    role.style.backgroundImage = 'url(' + EB8_DIR + 'ROLES.png)'; role.style.backgroundPosition = '0 ' + (-20 * k) + 'px';
    add(role, x + 6, 51, d + 60, xd);
    const nm = document.createElement('div'); nm.className = 'eb8-e eb8-card eb8-name';
    R.name = document.createElement('span'); nm.appendChild(R.name); add(nm, x + 32, 49, d + 90, xd);
    R.big = add(ib8Canvas('eb8-e eb8-pop', 66, 66, 0, 0), x - 1, 180, d + 200, xd);
    R.small = [66, 103, 139].map((dx, i) => add(ib8Canvas('eb8-e eb8-pop', 36, 36, 0, 0), x + dx, 206, d + 245 + i * 45, xd));
  }));
}

/* returns a promise once every picture of this update is painted (used before the entrance) */
function eccM8Update(data) {
  const jobs = [];
  for (let i = 1; i <= 10; i++) {
    const side = i <= 5 ? 'home' : 'away', k = (i - 1) % 5;
    const seat = getPlayerByRole(data, i <= 5 ? 1 : 2, k + 1), R = eccRefs[side + k];
    if (!seat || !R) continue;
    eb8FitName(R.name, String(seat.name || '').toUpperCase());
    jobs.push(eb8Paint(R.hero, 'hero', seat.heroid ? 'assets/hero/post/' + seat.heroid + '_POST_HERO.webp' : null, EB8_FACE_X[seat.heroid - 1]));
    const rm = seat.rune_map || {};
    const ids = [seat.rune_map_1 || rm['1'], seat.rune_map_2 || rm['2'], seat.rune_map_3 || rm['3']].filter(Boolean).map(String);
    /* place by tier; an id whose tier is unknown or already taken fills the first free place, so none is ever lost */
    const t = [null, null, null], rest = [];
    ids.forEach(id => { const n = Number(id.slice(-2, -1)) - 1; if (n >= 0 && n < 3 && !t[n]) t[n] = id; else rest.push(id); });
    rest.forEach(id => { const n = t.indexOf(null); if (n >= 0) t[n] = id; });
    jobs.push(eb8Paint(R.big, 'big', eccRuneUrl(t[2])));
    jobs.push(eb8Paint(R.small[0], 'small', eccRuneUrl(t[0])));
    jobs.push(eb8Paint(R.small[1], 'small', eccRuneUrl(t[1])));
    jobs.push(eb8Paint(R.small[2], 'small', eccRuneUrl(seat.rune_id), 1.45));   /* the set pictures have a wide margin */
  }
  return Promise.all(jobs);
}

function eccBuildPanel() {
  const overlay = document.getElementById('emblem-check-overlay');
  if (!overlay) return;
  if (ECC_MCT) { eccMctBuildPanel(overlay); return; }
  if (ECC_M8) { eccM8BuildPanel(overlay); return; }

  const isAnniv = document.documentElement.getAttribute('data-theme') === '10th_anniversary';
  const eccAssetDir = isAnniv ? 'assets/overlay/ingame/anniversary/' : document.documentElement.getAttribute('data-theme') === 'playoffs' ? 'assets/overlay/ingame/playoffs/' : 'assets/overlay/ingame/';

  const bg = document.createElement('img');
  bg.className = 'ecc-bg';
  bg.src = eccAssetDir + 'emblemback.png';
  bg.alt = '';
  overlay.appendChild(bg);

  const middle = document.createElement('img');
  middle.className = 'ecc-middle';
  middle.src = eccAssetDir + 'emblemmiddle.png';
  middle.alt = '';
  overlay.appendChild(middle);
  eccRefs.middle = middle;

  for (let i = 1; i <= 10; i++) {
    eccBuildCard(i).forEach(el => overlay.appendChild(el));
  }
}
eccBuildPanel();

function eccRuneUrl(id) {
  return id ? `assets/game/emblem/square_${id}_RUNES.png` : null;
}

function eccUpdate(data) {
  if (!eccShouldShow) return;
  if (ECC_MCT) { eccMctUpdate(data); return; }
  if (ECC_M8) { eccM8Update(data); return; }
  for (let i = 1; i <= 10; i++) {
    const campId  = i <= 5 ? 1 : 2;
    const slotIdx = i <= 5 ? i : i - 5;
    const seat    = getPlayerByRole(data, campId, slotIdx);
    const ref     = eccRefs[i];
    if (!seat || !ref) continue;

    if (seat.heroid) ref.portrait.src = `assets/hero/post/${seat.heroid}_POST_HERO.webp`;
    else              ref.portrait.removeAttribute('src');

    ref.nameInner.textContent = (seat.name || '').toUpperCase();
    eccFitName(ref.nameInner);

    const mainUrl = eccRuneUrl(seat.rune_id);
    if (mainUrl) ref.mainRune.src = mainUrl;
    else         ref.mainRune.removeAttribute('src');

    const rm  = seat.rune_map || {};
    const subs = [
      seat.rune_map_1 || rm['1'],
      seat.rune_map_2 || rm['2'],
      seat.rune_map_3 || rm['3'],
    ];
    subs.forEach((id, s) => {
      const url = eccRuneUrl(id);
      if (url) ref.subRunes[s].src = url;
      else     ref.subRunes[s].removeAttribute('src');
    });
  }
}
registerPollHandler(eccUpdate);

async function eccAnimateIn() {
  eccShouldShow = true;
  clearTimeout(eccOutTimer);
  const clip    = document.getElementById('emblem-check-clip');
  const overlay = document.getElementById('emblem-check-overlay');
  if (ECC_MCT || ECC_M8) {   /* fill + decode every image first so nothing hitches mid-animation (same as icAnimateIn) */
    if (lastData) eccUpdate(lastData);
    if (ECC_M8 && lastData) await Promise.race([eccM8Update(lastData), new Promise(r => setTimeout(r, 900))]);   /* every card painted before the first frame */
    await icPreloadImages(overlay, 900);
    if (!eccShouldShow) return;
  }
  clip.style.display = 'block';
  requestAnimationFrame(() => requestAnimationFrame(() => {
    overlay.classList.add('ecc-in');
  }));

  if (ECC_MCT || ECC_M8) return;   /* MCT's centre emblems are part of the backer art — no bounce */
  if (lastData) eccUpdate(lastData);

  setTimeout(() => {
    if (!eccShouldShow) return;
    eccRefs.middle.classList.remove('ecc-bounce');
    void eccRefs.middle.offsetWidth;
    eccRefs.middle.classList.add('ecc-bounce');
  }, 350);
}

function eccAnimateOut() {
  eccShouldShow = false;
  const clip    = document.getElementById('emblem-check-clip');
  const overlay = document.getElementById('emblem-check-overlay');
  overlay.classList.remove('ecc-in');
  clearTimeout(eccOutTimer);
  eccOutTimer = setTimeout(() => {
    clip.style.display = 'none';
  }, ECC_M8 ? 520 : ECC_MCT ? 750 : 350);
  /* Resume any kill events that queued up while this panel was blocking
     them (see killEventsBlocked() in overlay-killevents.js). */
  playNextKillEvent();
}
