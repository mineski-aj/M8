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

/* M8 (data-theme playoffs, not MCT): M8_FASTITEMSWAP_CONT.png 534x111 = HOME art, away = flipped + boxes mirrored. FAST ITEM SWAP text art with a one-off gleam,
   IGN (Panchang), sold item (greyed) -> M8_QUICKSWAP_ARROW -> bought item. Coordinates measured off M8_QUICKSWAP_GUIDE.png. */
const SWP_M8 = document.documentElement.getAttribute('data-theme') === 'playoffs' && !SWP_MCT;
const SW8_DIR = 'assets/overlay/M8/Ingame/M8%20Ingame/SIDE%20EVENTS/';
const SW8_W = 534, SW8_H = 111, SW8_TOPS = [334, 424, 514, 604, 694];
const SW8_TEXT = { x: 13, y: 25, w: 237, h: 14 }, SW8_NAME = { x: 13, y: 44, w: 300, h: 40 };
const SW8_OLD = { cx: 368, cy: 53 }, SW8_NEW = { cx: 464, cy: 53 }, SW8_D = 74, SW8_ARROW = { x: 407, y: 37, w: 29, h: 32 };
function buildSwapOverlayM8(i) {
  const side = i <= 5 ? 'home' : 'away';
  const pos  = i <= 5 ? i - 1 : i - 6;
  const flip = side === 'away';
  const mxBox = b => flip ? SW8_W - b.x - b.w : b.x;
  const clip = document.createElement('div');
  clip.className = 'sw8-clip ' + side;
  clip.id = `swap-evt-${i}`;
  clip.style.left = (side === 'home' ? 0 : 1920 - SW8_W) + 'px';
  clip.style.top  = SW8_TOPS[pos] + 'px';
  const card = document.createElement('div');
  card.className = 'sw8-card';
  const el = (tag, cls, css) => { const e = document.createElement(tag); e.className = cls; if (css) e.style.cssText = css; card.appendChild(e); return e; };
  const bg = el('img', 'sw8-bg' + (flip ? ' flip' : '')); bg.src = SW8_DIR + 'M8_FASTITEMSWAP_CONT.png'; bg.alt = '';
  const tx = el('div', 'sw8-text', `left:${mxBox(SW8_TEXT)}px;top:${SW8_TEXT.y}px;width:${SW8_TEXT.w}px;height:${SW8_TEXT.h}px;`);
  const timg = document.createElement('img'); timg.src = SW8_DIR + 'M8_FASTITEMSWAP_TEXT.png'; timg.alt = ''; tx.appendChild(timg);
  const gl = document.createElement('div'); gl.className = 'sw8-gleam'; gl.style.cssText = `-webkit-mask-image:url(${SW8_DIR}M8_FASTITEMSWAP_TEXT.png);mask-image:url(${SW8_DIR}M8_FASTITEMSWAP_TEXT.png);`;
  const bar = document.createElement('div'); bar.className = 'sw8-gleam-bar'; gl.appendChild(bar); tx.appendChild(gl);
  const nameBox = el('div', 'sw8-name ' + (flip ? 'r' : 'l'), `left:${mxBox(SW8_NAME)}px;top:${SW8_NAME.y}px;width:${SW8_NAME.w}px;height:${SW8_NAME.h}px;`);
  const nameTxt = document.createElement('span'); nameBox.appendChild(nameTxt);
  const mkItem = (c, cls) => {
    const cx = flip ? SW8_W - c.cx : c.cx;
    const box = el('div', 'sw8-item ' + cls, `left:${cx - SW8_D / 2}px;top:${c.cy - SW8_D / 2}px;width:${SW8_D}px;height:${SW8_D}px;`);
    const icon = document.createElement('img'); icon.className = 'sw8-icon'; icon.alt = ''; box.appendChild(icon);
    return { box, icon };
  };
  const old = mkItem(SW8_OLD, 'old'), nw = mkItem(SW8_NEW, 'new');
  const sheen = document.createElement('div'); sheen.className = 'evt-sheen'; nw.box.appendChild(sheen);
  const arrow = el('img', 'sw8-arrow' + (flip ? ' flip' : ''), `left:${mxBox(SW8_ARROW)}px;top:${SW8_ARROW.y}px;width:${SW8_ARROW.w}px;height:${SW8_ARROW.h}px;`);
  arrow.src = SW8_DIR + 'M8_QUICKSWAP_ARROW.png'; arrow.alt = '';
  clip.appendChild(card);
  document.getElementById('scene').insertBefore(clip, document.getElementById('player-ui-overlay'));
  swapRefs[i] = { clip, oldIcon: old.icon, newIcon: nw.icon, sheen, nameTxt, gleam: gl, m8: true };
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
  if (swapRefs[i].m8) { swapRefs[i].clip.classList.remove('sw8-in'); swapRefs[i].sheen.classList.remove('sweep'); swapRefs[i].gleam.classList.remove('go'); return; }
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
  const btn = document.querySelector(`.swap-debug-btn[data-player="${i}"]`);
  if (btn) btn.disabled = true;
  const { clip, oldBox, oldIcon, newBox, newIcon, sheen, swapIcon, mct, nameTxt, labelTxt, m8, gleam } = swapRefs[i];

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
  if (m8) {   /* M8: slide in, gleam on the title text, sheen on the bought item, hold, slide out */
    let nm = '';
    try { nm = getPlayerArranged(lastData, i).player.name || ''; } catch (e) {}
    nameTxt.textContent = nm;
    fipFitName(nameTxt, 300, 36);
    requestAnimationFrame(() => requestAnimationFrame(() => clip.classList.add('sw8-in')));
    setTimeout(() => { gleam.classList.add('go'); }, 700);
    setTimeout(() => { sheen.classList.add('sweep'); }, 500);
    setTimeout(() => { clip.classList.remove('sw8-in'); setTimeout(cleanup, 350); }, 2800);
    return;
  }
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
