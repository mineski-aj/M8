/* ── Level 4 "eventer" overlay — same trigger shape as Level 15, fires when a player reaches level 4. Covers that player's UI card and slides
   in from the outer screen edge (the art is NEVER mirrored: the number is baked in, so there is one file per side).
   M8: lv4BuildM8() below, shared with Level 15. Art 214x90 in assets/overlay/M8/Ingame/: m8_level4.png (left side) + m8_level4_right.png,
   m8_level15.png (right side) + m8_level15_left.png. Name + role icon near-black (#1a1a1a) on the gold band; one shine after the slide-in. */
/* MCT (data-theme-name="mct"): 168x90 art, one file per side (mct_level4left/right.png), name only (no role icon / shine) — see the MCT LEVEL 4 CSS block. */
const LV4_MCT = document.documentElement.getAttribute('data-theme-name') === 'mct';
const LV4_W = 168;
const LV4_TOPS = [345, 435, 525, 615, 705];   /* = the player-card slots */
const lvl4Queue = {};
const isPlayingLvl4 = {};
const lvl4Refs = {};

/* M8 card for level 4 / 15 (from the PSD "M8_KO-C023 PLAYERS LEVEL"); returns { clip, nameTxt, sheen } */
const LV4_M8_ROLES = ['EXP LANE', 'JUNGLER', 'MID LANE', 'ROAMER', 'GOLD LANE'];
function lv4BuildM8(i, lvl) {
  const side = i <= 5 ? 'home' : 'away', pos = (i - 1) % 5;
  const mk = (tag, cls, parent) => { const e = document.createElement(tag); e.className = cls; parent.appendChild(e); return e; };
  const clip = document.createElement('div');
  clip.className = 'lv8-clip ' + side;
  clip.id = `lvl${lvl}-evt-${i}`;
  clip.style.left = (side === 'home' ? 0 : 1920 - 214) + 'px';
  clip.style.top  = LV4_TOPS[pos] + 'px';
  const card = mk('div', 'lv8-card', clip);
  const bg = mk('img', 'lv8-bg', card);
  bg.alt = '';
  bg.src = 'assets/overlay/M8/Ingame/m8_level' + lvl + (lvl === 4 ? (side === 'away' ? '_right' : '') : (side === 'home' ? '_left' : '')) + '.png';
  const role = mk('div', 'lv8-role' + (pos === 2 || pos === 3 ? ' wide' : ''), card);
  const u = 'url("/assets/overlay/M8/Role/BLACK/' + encodeURIComponent(LV4_M8_ROLES[pos]) + '.webp")';
  role.style.webkitMaskImage = role.style.maskImage = u;
  const nameTxt = mk('span', '', mk('div', 'lv8-name', card));
  const sheen = mk('div', 'lv4-sheen', mk('div', 'lv8-shine', card));
  document.getElementById('scene').insertBefore(clip, document.getElementById('player-ui-overlay'));
  return { clip, nameTxt, sheen };
}

/* the M8 level cards have a soft inner edge: fade the player card underneath out while one is up, so it doesn't show through */
function lv4Under(i, on) {
  const c = document.querySelector('.pui-card[data-p="' + i + '"]');
  if (c) c.classList.toggle('lv8-under', on);
}

function buildLvl4Overlay(i) {
  if (!LV4_MCT) { lvl4Refs[i] = lv4BuildM8(i, 4); return; }
  const side = i <= 5 ? 'home' : 'away';
  const pos  = i <= 5 ? i - 1 : i - 6;

  const clip = document.createElement('div');
  clip.className = 'lv4-clip ' + side;
  clip.id = `lvl4-evt-${i}`;
  clip.style.left = (side === 'home' ? 0 : 1920 - LV4_W) + 'px';
  clip.style.top  = LV4_TOPS[pos] + 'px';

  const card = document.createElement('div');
  card.className = 'lv4-card';

  const bg = document.createElement('img');
  bg.className = 'lv4-bg';
  bg.src = 'assets/overlay/M8/Ingame/mct_level4' + (side === 'home' ? 'right' : 'left') + '.png';
  bg.alt = '';

  const role = document.createElement('div');
  role.className = 'lv4-role';
  const roleUrl = ROLE_ICONS[pos + 1];
  if (roleUrl) role.style.cssText = `-webkit-mask-image:url("${roleUrl}");mask-image:url("${roleUrl}");`;

  const nameBox = document.createElement('div');
  nameBox.className = 'lv4-name';
  const nameTxt = document.createElement('span');
  nameBox.appendChild(nameTxt);

  const sheen = document.createElement('div');
  sheen.className = 'lv4-sheen';

  card.appendChild(bg); card.appendChild(role); card.appendChild(nameBox); card.appendChild(sheen);
  clip.appendChild(card);
  document.getElementById('scene').insertBefore(clip, document.getElementById('player-ui-overlay'));

  lvl4Refs[i] = { clip, nameTxt, sheen };
}

function lv4FitName(el, maxW) {
  const top = LV4_MCT ? 19.5 : 16;
  el.style.fontSize = top + 'px';
  if (el.offsetWidth <= maxW) return;
  let lo = top / 2, hi = top;
  while (hi - lo > 0.5) {
    const mid = (lo + hi) / 2;
    el.style.fontSize = mid + 'px';
    if (el.offsetWidth <= maxW) lo = mid; else hi = mid;
  }
  el.style.fontSize = lo + 'px';
}

function triggerLvl4(i, name) {
  if (isPlayingLvl4[i]) return;
  isPlayingLvl4[i] = true;
  const btn = document.querySelector(`.debug-btn[data-lvl4="${i}"]`);
  if (btn) btn.disabled = true;
  const { clip, nameTxt, sheen } = lvl4Refs[i];

  let outerGuard, cleanedUp = false;
  const cleanup = () => {
    if (cleanedUp) return;
    cleanedUp = true;
    clearTimeout(outerGuard);
    lv4Under(i, false);
    clip.classList.remove('lv4-in');
    sheen.classList.remove('sweep');
    clip.style.display = 'none';
    isPlayingLvl4[i] = false;
    if (btn) btn.disabled = false;
    playNextQueued(i);
  };
  outerGuard = setTimeout(cleanup, 4500);

  nameTxt.textContent = name || '';
  clip.classList.remove('lv4-in');
  sheen.classList.remove('sweep');
  clip.style.display = 'block';
  lv4FitName(nameTxt, LV4_MCT ? 150 : 156);                 /* measured while display:block (never while hidden) */
  requestAnimationFrame(() => requestAnimationFrame(() => clip.classList.add('lv4-in')));
  if (!LV4_MCT) lv4Under(i, true);

  setTimeout(() => { void sheen.offsetWidth; sheen.classList.add('sweep'); }, 480);   /* shine once the slide has landed */
  setTimeout(() => {
    clip.classList.remove('lv4-in');
    lv4Under(i, false);
    setTimeout(cleanup, 380);
  }, 2700);
}
