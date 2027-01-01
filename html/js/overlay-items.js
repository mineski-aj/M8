/* ── First item priority "eventer" overlay ──
   M8 card: laid out from the PSD "M8_KO-FIRST ITEM" (L = home, R = away): 520x90 on the player-card slot (top 345 + 90n), outer edge flush with the
   screen: gold role glyph, "FIRST ITEM / PRIORITY", the item. Same backing, item tile, animation and timing as the M8 Trinity card, so it uses that
   card's files (M8 Ingame/TRINITY/) and its .tr8-* CSS + tr8Paint() from overlay-trinity.js; own art: M8 Ingame/FIRST ITEM/. */
const FI8_DIR = 'assets/overlay/M8/Ingame/M8%20Ingame/FIRST%20ITEM/M8_FIRSTITEM_';
const FI8 = { home: { clip: 0, role: 7, title: 86, text: 87, tile: 383 }, away: { clip: 1400, role: 450, title: 153, text: 237, tile: 33 } };
function buildItemM8(i) {
  const side = i <= 5 ? 'home' : 'away', g = FI8[side], pos = (i - 1) % 5;
  const clip = document.createElement('div');
  clip.className = 'tr8-clip ' + side;
  clip.id = `fip-evt-${i}`;
  clip.style.left = g.clip + 'px';
  clip.style.top = (345 + pos * 90) + 'px';
  const put = (el, cls, x, y, d, xd) => { el.className = 'tr8-e ' + cls; el.style.left = x + 'px'; el.style.top = y + 'px'; el.style.setProperty('--d', d + 'ms'); el.style.setProperty('--xd', xd + 'ms'); clip.appendChild(el); return el; };
  put(icM8Img('', TR8_DIR + 'BG.png'), 'tr8-bg', 0, 0, 0, 130);
  const role = put(document.createElement('div'), 'fi8-role', g.role, 14, 130, 80);
  role.style.backgroundImage = 'url(' + FI8_DIR + 'ROLES.png)';
  role.style.backgroundPosition = '0 ' + (-63 * pos) + 'px';
  put(icM8Img('', FI8_DIR + 'TITLE.png'), 'fi8-title', g.title, 14, 200, 50);
  put(icM8Img('', FI8_DIR + 'TEXT.png'), 'fi8-text', g.text, 55, 260, 50);
  const tile = put(document.createElement('div'), 'tr8-tile', g.tile, 0, 340, 0);
  const cv = ib8Canvas('', 105, 90, 0, 0); tile.appendChild(cv);
  const shine = document.createElement('div'); shine.className = 'tr8-shine';
  const sheen = document.createElement('div'); sheen.className = 'evt-sheen'; shine.appendChild(sheen); tile.appendChild(shine);
  document.getElementById('scene').insertBefore(clip, document.getElementById('player-ui-overlay'));
  itemRefs[i] = { clip, cv, sheen };
  tr8Art();
}
function triggerItemM8(i, itemId) {
  const btn = document.querySelector(`.item-debug-btn[data-player="${i}"]`);
  if (btn) btn.disabled = true;
  const { clip, cv, sheen } = itemRefs[i];
  let done = false, guard;
  const cleanup = () => {
    if (done) return; done = true;
    clearTimeout(guard);
    clip.classList.remove('tr8-in'); clip.style.display = 'none'; sheen.classList.remove('sweep');
    isPlayingItem[i] = false;
    if (btn) btn.disabled = false;
    playNextQueued(i);
  };
  guard = setTimeout(cleanup, 5000);
  Promise.race([tr8Paint(cv, itemId), new Promise(r => setTimeout(r, 600))]).then(() => {     /* item painted before the first frame */
    if (done) return;
    clip.style.display = 'block';
    requestAnimationFrame(() => requestAnimationFrame(() => clip.classList.add('tr8-in')));
    setTimeout(() => { if (!done) sheen.classList.add('sweep'); }, 850);
    setTimeout(() => { if (done) return; clip.classList.remove('tr8-in'); setTimeout(cleanup, 430); }, 2800);
  });
}
/* MCT (data-theme-name="mct"): FIRST_ITEM_PRIORITY_LEFT.png (388x90, the user's container — navy role block left, wave middle, navy item disc at the
   rounded end) = HOME art; away = the same image flipped horizontally and every box mirrored (x' = 388 - x - w). Placements are the user's design
   boxes: role 0,0 95x90 · "FIRST ITEM PRIORITY" 96,5 204x35 · player IGN 96,44 204x45 · item 302,2 85x84. Sits exactly on the player-card slot. */
const FIP_MCT = document.documentElement.getAttribute('data-theme-name') === 'mct';
const FIPM_W = 388, FIPM_H = 90, FIPM_TOPS = [345, 435, 525, 615, 705];
const FIPM_ROLE = { x: 0, y: 0, w: 95, h: 90 }, FIPM_ROLE_D = 76;                 /* glyph centred in this box */
const FIPM_LABEL = { x: 96, y: 10, w: 204, h: 35 }, FIPM_NAME = { x: 96, y: 39, w: 204, h: 45 };   /* design boxes were y5/y44; moved 5px toward each other to halve the line gap */
const FIPM_ITEM = { x: 302, y: 2, w: 85, h: 84 }, FIPM_ICON_D = 74;               /* item icon centred in this box */
const FIPM_TEXT_W = FIPM_NAME.w;
const FIPM_ROLE_FILE = { 1: 'EXP LANE', 2: 'JUNGLER', 3: 'MID LANE', 4: 'ROAMER', 5: 'GOLD LANE' };
function buildItemOverlayMct(i) {
  const side = i <= 5 ? 'home' : 'away';
  const pos  = i <= 5 ? i - 1 : i - 6;
  const flip = side === 'away';
  const mxBox = b => flip ? FIPM_W - b.x - b.w : b.x;   /* left edge of a box, mirrored for away */

  const clip = document.createElement('div');
  clip.className = 'fip2-clip ' + side;
  clip.id = `fip-evt-${i}`;
  clip.style.left = (side === 'home' ? 0 : 1920 - FIPM_W) + 'px';
  clip.style.top  = FIPM_TOPS[pos] + 'px';

  const card = document.createElement('div');
  card.className = 'fip2-card';

  const bg = document.createElement('img');
  bg.className = 'fip2-bg' + (flip ? ' flip' : '');
  bg.src = 'assets/overlay/M8/Ingame/FIRST_ITEM_PRIORITY_LEFT.png';
  bg.alt = '';
  card.appendChild(bg);


  const label = document.createElement('div');
  label.className = 'fip2-mlabel';
  label.style.cssText = `left:${mxBox(FIPM_LABEL)}px;top:${FIPM_LABEL.y}px;width:${FIPM_LABEL.w}px;height:${FIPM_LABEL.h}px;`;
  const labelTxt = document.createElement('span');
  labelTxt.textContent = 'FIRST ITEM PRIORITY';
  label.appendChild(labelTxt);
  card.appendChild(label);
  const nameBox = document.createElement('div');
  nameBox.className = 'fip2-mname ' + (flip ? 'swp2-r' : 'swp2-l');   /* home = left-aligned, away = right-aligned */
  nameBox.style.cssText = `left:${mxBox(FIPM_NAME)}px;top:${FIPM_NAME.y}px;width:${FIPM_NAME.w}px;height:${FIPM_NAME.h}px;`;
  const nameTxt = document.createElement('span');
  nameBox.appendChild(nameTxt);
  card.appendChild(nameBox);

  const roleImg = document.createElement('img');
  roleImg.className = 'fip2-mrole';
  roleImg.alt = '';
  roleImg.src = '/assets/overlay/MCT/roles/' + FIPM_ROLE_FILE[pos + 1] + '.webp';
  roleImg.style.cssText = `left:${mxBox(FIPM_ROLE) + (FIPM_ROLE.w - FIPM_ROLE_D) / 2}px;top:${FIPM_ROLE.y + (FIPM_ROLE.h - FIPM_ROLE_D) / 2}px;width:${FIPM_ROLE_D}px;height:${FIPM_ROLE_D}px;`;
  card.appendChild(roleImg);

  const itemBox = document.createElement('div');
  itemBox.className = 'fip2-item';
  itemBox.style.cssText = `left:${mxBox(FIPM_ITEM) + (FIPM_ITEM.w - FIPM_ICON_D) / 2}px;top:${FIPM_ITEM.y + (FIPM_ITEM.h - FIPM_ICON_D) / 2}px;width:${FIPM_ICON_D}px;height:${FIPM_ICON_D}px;`;
  const itemIcon = document.createElement('img');
  itemIcon.className = 'fip2-icon';
  itemIcon.alt = '';
  const sheen = document.createElement('div');
  sheen.className = 'evt-sheen';
  itemBox.appendChild(itemIcon);
  itemBox.appendChild(sheen);
  card.appendChild(itemBox);

  clip.appendChild(card);
  document.getElementById('scene').insertBefore(clip, document.getElementById('player-ui-overlay'));
  itemRefs[i] = { clip, itemIcon, sheen, nameTxt, labelTxt };
}
/* fit the player name into the text block (call only while the clip is display:block) */
function fipFitName(sp, max, top) {
  sp.style.fontSize = top + 'px';
  if (sp.offsetWidth <= max) return;
  sp.style.fontSize = Math.max(8, top * max / sp.offsetWidth) + 'px';
}

function buildItemOverlay(i) {
  if (FIP_MCT) buildItemOverlayMct(i);
  else buildItemM8(i);
}

function resetItem(i) {
  const { clip, sheen } = itemRefs[i];
  clip.classList.remove('fip2-in');
  sheen.classList.remove('sweep');
}

/* First-item timing from the game feed: player.extra_param.first_item (or player.first_item) =
   { build_rate, difference (negative = faster), fastestTime, heroid, item, status: 'faster'|'late'|'no_data'|..., time }.
   Same phase-2 logic as Trinity's core_item (coreItemPhase2 in overlay-trinity.js). */
const FIRST_ITEM_KEYS = ['first_item'];
function getFirstItemData(player) {
  if (!player) return null;
  const ep = player.extra_param || {};
  for (const k of FIRST_ITEM_KEYS) { if (ep[k] && typeof ep[k] === 'object') return ep[k]; if (player[k] && typeof player[k] === 'object') return player[k]; }
  return null;
}

/* The M8 art has no time / phase-2 slots, so timeStr and core are accepted (old call sites pass them) but not shown. */
function triggerItem(i, itemId, timeStr, core) {
  if (isPlayingItem[i]) return;
  isPlayingItem[i] = true;
  if (!FIP_MCT) { triggerItemM8(i, itemId); return; }
  const btn = document.querySelector(`.item-debug-btn[data-player="${i}"]`);
  if (btn) btn.disabled = true;
  const { clip, itemIcon, sheen, nameTxt, labelTxt } = itemRefs[i];

  let outerGuard;
  let cleanedUp = false;
  const cleanup = () => {
    if (cleanedUp) return;
    cleanedUp = true;
    clearTimeout(outerGuard);
    resetItem(i);
    clip.style.display = 'none';
    isPlayingItem[i]    = false;
    if (btn) btn.disabled = false;
    playNextQueued(i);
  };
  outerGuard = setTimeout(cleanup, 4000);

  itemIcon.src = itemId ? `assets/game/items/${itemId}.png` : '';
  resetItem(i);
  clip.style.display = 'block';
  if (nameTxt) {   /* MCT: the player's name (from the latest feed), fitted while visible */
    let nm = '';
    try { nm = getPlayerArranged(lastData, i).player.name || ''; } catch (e) {}
    nameTxt.textContent = nm;
    fipFitName(labelTxt, FIPM_TEXT_W - 8, 20);   /* both lines shrink to the text container (8px side margin on the label) */
    fipFitName(nameTxt, FIPM_TEXT_W - 8, 36);
  }
  requestAnimationFrame(() => requestAnimationFrame(() => {
    clip.classList.add('fip2-in');
  }));

  setTimeout(() => { sheen.classList.add('sweep'); }, 400); /* right after the slide-in settles */

  setTimeout(() => {
    if (cleanedUp) return;
    clip.classList.remove('fip2-in');
    setTimeout(cleanup, 350);
  }, 2400);
}
