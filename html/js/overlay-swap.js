/* ── Quick swap "eventer" overlay ── */
const SWAP_OLD_LEFT = 31;
const SWAP_NEW_LEFT = 79; /* phase 1 position; slides to centered (55) in phase 2 */

/* MCT (data-theme-name="mct"): SIDE_OVERLAY_CONTAINER_LEFT.png (388x90, empty wave container) = HOME art; away = the same image flipped and every box mirrored
   (x' = 388 - x - w), like the First Item Priority. Text block (FAST ITEM SWAP above, player IGN below — same style as First Item Priority), then the
   sold item (darkened, red SOLD tag), an arrow, and the bought item (cyan ring). Reuses the .fip2-clip/.fip2-card slide-in shell (388x90 under MCT). */
const SWP_MCT = document.documentElement.getAttribute('data-theme-name') === 'mct';
const SWPM_W = 388, SWPM_TOPS = [345, 435, 525, 615, 705];
const SWPM_LABEL = { x: 12, y: 14, w: 203, h: 28 }, SWPM_NAME = { x: 12, y: 43, w: 203, h: 40 };   /* IGN box = the user's red guide rectangle (x12 y43 203x40) */   /* text pair centred on the card, tight gap; left-aligned (home) / right-aligned (away) */
const SWPM_OLD = { cx: 246, cy: 41 }, SWPM_NEW = { cx: 338, cy: 41 }, SWPM_D = 60, SWPM_ARROW = { cx: 292, cy: 41 };
function buildSwapOverlayMct(i) {
  const side = i <= 5 ? 'home' : 'away';
  const pos  = i <= 5 ? i - 1 : i - 6;
  const flip = side === 'away';
  const mxBox = b => flip ? SWPM_W - b.x - b.w : b.x;
  const mxC = cx => flip ? SWPM_W - cx : cx;

  const clip = document.createElement('div');
  clip.className = 'fip2-clip ' + side;
  clip.id = `swap-evt-${i}`;
  clip.style.left = (side === 'home' ? 0 : 1920 - SWPM_W) + 'px';
  clip.style.top  = SWPM_TOPS[pos] + 'px';
  const card = document.createElement('div');
  card.className = 'fip2-card';
  const bg = document.createElement('img');
  bg.className = 'fip2-bg' + (flip ? ' flip' : '');
  bg.src = 'assets/overlay/M8/Ingame/SIDE_OVERLAY_CONTAINER_LEFT.png';
  bg.alt = '';
  card.appendChild(bg);

  const label = document.createElement('div');
  label.className = 'fip2-mlabel ' + (flip ? 'swp2-r' : 'swp2-l');
  label.style.cssText = `left:${mxBox(SWPM_LABEL)}px;top:${SWPM_LABEL.y}px;width:${SWPM_LABEL.w}px;height:${SWPM_LABEL.h}px;`;
  const labelTxt = document.createElement('span');
  labelTxt.textContent = 'FAST ITEM SWAP';
  label.appendChild(labelTxt);
  card.appendChild(label);
  const nameBox = document.createElement('div');
  nameBox.className = 'fip2-mname swp2-name ' + (flip ? 'swp2-r' : 'swp2-l');
  nameBox.style.cssText = `left:${mxBox(SWPM_NAME)}px;top:${SWPM_NAME.y}px;width:${SWPM_NAME.w}px;height:${SWPM_NAME.h}px;`;
  const nameTxt = document.createElement('span');
  nameBox.appendChild(nameTxt);
  card.appendChild(nameBox);

  const mkItem = (c, cls) => {
    const box = document.createElement('div');
    box.className = 'swp2-item ' + cls;
    box.style.cssText = `left:${mxC(c.cx) - SWPM_D / 2}px;top:${c.cy - SWPM_D / 2}px;width:${SWPM_D}px;height:${SWPM_D}px;`;
    const icon = document.createElement('img');
    icon.className = 'swp2-icon';
    icon.alt = '';
    box.appendChild(icon);
    card.appendChild(box);
    return { box, icon };
  };
  const old = mkItem(SWPM_OLD, 'old');
  const nw  = mkItem(SWPM_NEW, 'new');
  const sheen = document.createElement('div');
  sheen.className = 'evt-sheen';
  nw.box.appendChild(sheen);

  const sold = document.createElement('div');
  sold.className = 'swp2-sold';
  sold.textContent = 'SOLD';
  sold.style.left = (mxC(SWPM_OLD.cx) - 21) + 'px';
  sold.style.top = (SWPM_OLD.cy + SWPM_D / 2 - 9) + 'px';
  card.appendChild(sold);

  const arrow = document.createElement('div');
  arrow.className = 'swp2-arrow' + (flip ? ' flip' : '');
  arrow.style.left = (mxC(SWPM_ARROW.cx) - 8) + 'px';
  arrow.style.top = (SWPM_ARROW.cy - 9) + 'px';
  card.appendChild(arrow);

  clip.appendChild(card);
  document.getElementById('scene').insertBefore(clip, document.getElementById('player-ui-overlay'));
  swapRefs[i] = { clip, oldIcon: old.icon, newIcon: nw.icon, sheen, nameTxt, labelTxt, mct: true };
}

/* M8 card (data-theme playoffs, not MCT): laid out from the PSD "M8_KO-FAST SWAP ITEM" (L = home, R = away), 520x90 on the player-card slot (top 345 + 90n):
   gold role glyph, FAST / ITEM SWAP, the sold item (small, grey), two arrows above it, the bought item. Third card of the Trinity / First Item
   family: backing, big tile, .tr8-* CSS and tr8Paint() come from Trinity, the role strip from First Item; own art in M8 Ingame/SIDE EVENTS/. */
const SWP_M8 = document.documentElement.getAttribute('data-theme') === 'playoffs' && !SWP_MCT;
const SW8_DIR = 'assets/overlay/M8/Ingame/M8%20Ingame/SIDE%20EVENTS/M8_FASTSWAP_';
const SW8 = { home: { clip: 0, role: 7, title: 86, text: 86, sold: 338, arrow: 358, tile: 412 }, away: { clip: 1400, role: 450, title: 313, text: 194, sold: 114, arrow: 134, tile: 5 } };
let sw8ArtP = null;
const sw8Art = () => sw8ArtP || (sw8ArtP = Promise.all(['SOLD_MASK', 'SOLD_FRAME'].map(f => ib8Load(SW8_DIR + f + '.png'))));
function sw8PaintSold(cv, id) {     /* the whole icon, squeezed into the small tile, in grey */
  return Promise.all([sw8Art(), id ? ib8Load('assets/game/items/' + id + '.png') : null]).then(([art, icon]) => {
    const g = cv.getContext('2d');
    g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, 70, 57); g.imageSmoothingQuality = 'high';
    if (icon) { g.filter = 'grayscale(1)'; g.drawImage(icon, 1, 1, 68, 56); g.filter = 'none'; g.globalCompositeOperation = 'destination-in'; }
    if (art[0]) g.drawImage(art[0], 0, 0);
    g.globalCompositeOperation = 'source-over'; if (art[1]) g.drawImage(art[1], 0, 0);
  });
}
function buildSwapOverlayM8(i) {
  const side = i <= 5 ? 'home' : 'away', g = SW8[side], pos = (i - 1) % 5;
  const clip = document.createElement('div');
  clip.className = 'tr8-clip ' + side;
  clip.id = `swap-evt-${i}`;
  clip.style.left = g.clip + 'px';
  clip.style.top = (345 + pos * 90) + 'px';
  const put = (el, cls, x, y, d, xd) => { el.className = 'tr8-e ' + cls; el.style.left = x + 'px'; el.style.top = y + 'px'; el.style.setProperty('--d', d + 'ms'); el.style.setProperty('--xd', xd + 'ms'); clip.appendChild(el); return el; };
  put(icM8Img('', TR8_DIR + 'BG.png'), 'tr8-bg', 0, 0, 0, 130);
  const role = put(document.createElement('div'), 'fi8-role', g.role, 13, 130, 80);
  role.style.backgroundImage = 'url(' + FI8_DIR + 'ROLES.png)';
  role.style.backgroundPosition = '0 ' + (-63 * pos) + 'px';
  put(icM8Img('', SW8_DIR + 'TITLE.png'), 'sw8-title', g.title, 14, 200, 60);
  put(icM8Img('', SW8_DIR + 'TEXT.png'), 'sw8-text', g.text, 55, 260, 60);
  const soldCv = put(ib8Canvas('', 70, 57, 0, 0), 'sw8-sold', g.sold, 33, 330, 30);
  put(icM8Img('', SW8_DIR + 'ARROW.png'), 'sw8-arrow', g.arrow, 3, 430, 30);
  const tile = put(document.createElement('div'), 'tr8-tile', g.tile, 0, 500, 0);
  const cv = ib8Canvas('', 105, 90, 0, 0); tile.appendChild(cv);
  const shine = document.createElement('div'); shine.className = 'tr8-shine';
  const sheen = document.createElement('div'); sheen.className = 'evt-sheen'; shine.appendChild(sheen); tile.appendChild(shine);
  document.getElementById('scene').insertBefore(clip, document.getElementById('player-ui-overlay'));
  swapRefs[i] = { clip, cv, soldCv, sheen };
  tr8Art(); sw8Art();
}
function triggerSwapM8(i, soldId, boughtId) {
  const btn = document.querySelector(`.swap-debug-btn[data-player="${i}"]`);
  if (btn) btn.disabled = true;
  const { clip, cv, soldCv, sheen } = swapRefs[i];
  let done = false, guard;
  const cleanup = () => {
    if (done) return; done = true;
    clearTimeout(guard);
    clip.classList.remove('tr8-in'); clip.style.display = 'none'; sheen.classList.remove('sweep');
    isPlayingSwap[i] = false;
    if (btn) btn.disabled = false;
    playNextQueued(i);
  };
  guard = setTimeout(cleanup, 5000);
  Promise.race([Promise.all([tr8Paint(cv, boughtId), sw8PaintSold(soldCv, soldId)]), new Promise(r => setTimeout(r, 600))]).then(() => {     /* painted before the first frame */
    if (done) return;
    clip.style.display = 'block';
    requestAnimationFrame(() => requestAnimationFrame(() => clip.classList.add('tr8-in')));
    setTimeout(() => { if (!done) sheen.classList.add('sweep'); }, 1000);
    setTimeout(() => { if (done) return; clip.classList.remove('tr8-in'); setTimeout(cleanup, 430); }, 3000);
  });
}

function buildSwapOverlay(i) {
  if (SWP_M8) { buildSwapOverlayM8(i); return; }
  if (SWP_MCT) { buildSwapOverlayMct(i); return; }
  const side = i <= 5 ? 'home' : 'away';
  const pos  = i <= 5 ? i - 1 : i - 6;

  const clip = document.createElement('div');
  clip.className = side === 'away' ? 'evt-clip away' : 'evt-clip';
  clip.id = `swap-evt-${i}`;
  clip.style.left = (side === 'home' ? EVT_LEFT_HOME : EVT_LEFT_AWAY) + 'px';
  clip.style.top  = EVT_TOPS[pos] + 'px';

  const card = document.createElement('div');
  card.className = 'evt-card';

  const bg = document.createElement('img');
  bg.className = 'evt-bg';
  bg.src = document.documentElement.getAttribute('data-theme') === 'playoffs' ? 'assets/overlay/ingame/playoffs/ui/palyoffs_uistatback.png' : 'assets/overlay/ingame/eventerback.png';
  bg.alt = '';

  const label = document.createElement('span');
  label.className = 'evt-label';
  label.textContent = 'QUICK SWAP';

  const oldBox = document.createElement('div');
  oldBox.className = 'evt-item-box swap-old';
  oldBox.style.left = `${SWAP_OLD_LEFT}px`;
  const oldIcon = document.createElement('img');
  oldIcon.className = 'evt-item-icon dimmed'; /* the item being replaced — 20% darker */
  oldIcon.alt = '';
  oldBox.appendChild(oldIcon);

  const newBox = document.createElement('div');
  newBox.className = 'evt-item-box swap-new';
  newBox.style.left = `${SWAP_NEW_LEFT}px`;
  const newIcon = document.createElement('img');
  newIcon.className = 'evt-item-icon';
  newIcon.alt = '';
  const sheen = document.createElement('div');
  sheen.className = 'evt-sheen';
  newBox.appendChild(newIcon);
  newBox.appendChild(sheen);

  const arrowColor = side === 'home' ? '#005bff' : '#e80b00';
  const swapIcon = document.createElement('div');
  swapIcon.className = 'evt-swap-icon';
  swapIcon.innerHTML = `
    <svg viewBox="0 0 40 40" width="100%" height="100%">
      <path d="M 6.4 13.7 A 15 15 0 0 1 32.3 11.4 L 31.6 16.9 L 26.6 15.4 A 8 8 0 0 0 12.8 16.6 Z" fill="${arrowColor}"/>
      <path d="M 33.6 26.3 A 15 15 0 0 1 7.7 28.6 L 8.4 23.1 L 13.5 24.6 A 8 8 0 0 0 27.3 23.4 Z" fill="${arrowColor}"/>
    </svg>`;

  card.appendChild(bg);
  card.appendChild(label);
  card.appendChild(oldBox);
  card.appendChild(newBox);
  card.appendChild(swapIcon);
  clip.appendChild(card);
  document.getElementById('scene').insertBefore(clip, document.getElementById('player-ui-overlay'));

  swapRefs[i] = { clip, oldBox, oldIcon, newBox, newIcon, sheen, swapIcon };
}

function resetSwap(i) {
  if (swapRefs[i].mct) { swapRefs[i].clip.classList.remove('fip2-in'); swapRefs[i].sheen.classList.remove('sweep'); return; }
  const { clip, oldBox, newBox, sheen, swapIcon } = swapRefs[i];
  clip.classList.remove('evt-in');
  oldBox.classList.remove('swap-out');
  newBox.classList.remove('swap-center');
  sheen.classList.remove('sweep');
  swapIcon.classList.remove('swap-out');
}

function triggerSwap(i, soldId, boughtId) {
  if (isPlayingSwap[i]) return;
  isPlayingSwap[i] = true;
  if (SWP_M8) { triggerSwapM8(i, soldId, boughtId); return; }
  const btn = document.querySelector(`.swap-debug-btn[data-player="${i}"]`);
  if (btn) btn.disabled = true;
  const { clip, oldBox, oldIcon, newBox, newIcon, sheen, swapIcon, mct, nameTxt, labelTxt } = swapRefs[i];

  let outerGuard;
  let cleanedUp = false;
  const cleanup = () => {
    if (cleanedUp) return;
    cleanedUp = true;
    clearTimeout(outerGuard);
    resetSwap(i);
    clip.style.display = 'none';
    isPlayingSwap[i]    = false;
    if (btn) btn.disabled = false;
    playNextQueued(i);
  };
  outerGuard = setTimeout(cleanup, 4000);

  oldIcon.src = soldId   ? `assets/game/items/${soldId}.png`   : '';
  newIcon.src = boughtId ? `assets/game/items/${boughtId}.png` : '';
  resetSwap(i);
  clip.style.display = 'block';
  if (mct) {   /* MCT: slide in, sheen on the bought item, hold, slide out (First Item Priority timing) */
    let nm = '';
    try { nm = getPlayerArranged(lastData, i).player.name || ''; } catch (e) {}
    nameTxt.textContent = nm;
    fipFitName(labelTxt, 203, 20);
    fipFitName(nameTxt, 203, 34);
    requestAnimationFrame(() => requestAnimationFrame(() => clip.classList.add('fip2-in')));
    setTimeout(() => { sheen.classList.add('sweep'); }, 500);
    setTimeout(() => { clip.classList.remove('fip2-in'); setTimeout(cleanup, 350); }, 2600);
    return;
  }
  requestAnimationFrame(() => requestAnimationFrame(() => {
    clip.classList.add('evt-in');
  }));

  /* phase 2 (was 1100ms into the hold, shortened by 650ms): sold item
     swaps out, bought item recenters, swap icon clears out of its way */
  setTimeout(() => {
    oldBox.classList.add('swap-out');
    newBox.classList.add('swap-center');
    swapIcon.classList.add('swap-out');
  }, 450);

  setTimeout(() => { sheen.classList.add('sweep'); }, 850);

  setTimeout(() => {
    clip.classList.remove('evt-in');
    setTimeout(cleanup, 350);
  }, 2250);
}
