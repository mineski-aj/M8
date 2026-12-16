/* ── Level 15 "eventer" overlay ── */
/* MCT (data-theme-name="mct"): same look and motion as the MCT Level 4 side event (overlay-lvl4.js, .lv4-* CSS) — 168x90 art, one file per
   side (mct_level15left/right.png, "LV.15" baked in, never mirrored), the player name centred on the top band, slides in from the outer edge. */
const LV15_MCT = document.documentElement.getAttribute('data-theme-name') === 'mct';
/* M8 (data-theme "playoffs", not MCT): the Level 4 card's twin — assets/overlay/M8/Ingame/m8_level15.png (168x94, "LV 15" baked in, made from
   m8_level4.png), same .lv4-* CSS, role icon + gold name + one shine after the slide-in, slides in from the outer edge (art never mirrored). */
const LV15_M8 = document.documentElement.getAttribute('data-theme') === 'playoffs' && !LV15_MCT;
function buildLvl15Overlay(i) {
  const side = i <= 5 ? 'home' : 'away';
  const pos  = i <= 5 ? i - 1 : i - 6;
  if (LV15_M8) {
    const clip = document.createElement('div');
    clip.className = 'lv4-clip ' + side;
    clip.id = `lvl15-evt-${i}`;
    clip.style.left = (side === 'home' ? 0 : 1920 - 168) + 'px';
    clip.style.top  = [344, 434, 524, 614, 704][pos] + 'px';
    const card = document.createElement('div');
    card.className = 'lv4-card';
    const bg = document.createElement('img');
    bg.className = 'lv4-bg';
    bg.src = 'assets/overlay/M8/Ingame/m8_level15.png';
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
    lvl15Refs[i] = { clip, nameTxt, sheen, m8: true };
    return;
  }
  if (LV15_MCT) {
    const clip = document.createElement('div');
    clip.className = 'lv4-clip ' + side;
    clip.id = `lvl15-evt-${i}`;
    clip.style.left = (side === 'home' ? 0 : 1920 - 168) + 'px';
    clip.style.top  = [345, 435, 525, 615, 705][pos] + 'px';
    const card = document.createElement('div');
    card.className = 'lv4-card';
    const bg = document.createElement('img');
    bg.className = 'lv4-bg';
    bg.src = 'assets/overlay/M8/Ingame/mct_level15' + (side === 'home' ? 'right' : 'left') + '.png';
    bg.alt = '';
    const nameBox = document.createElement('div');
    nameBox.className = 'lv4-name';
    const nameTxt = document.createElement('span');
    nameBox.appendChild(nameTxt);
    card.appendChild(bg); card.appendChild(nameBox);
    clip.appendChild(card);
    document.getElementById('scene').insertBefore(clip, document.getElementById('player-ui-overlay'));
    lvl15Refs[i] = { clip, nameTxt, mct: true };
    return;
  }

  const clip = document.createElement('div');
  clip.className = side === 'away' ? 'evt-clip away' : 'evt-clip';
  clip.id = `lvl15-evt-${i}`;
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
  label.textContent = 'LEVEL 15 ACHIEVED IN';

  const value = document.createElement('span');
  value.className = 'evt-value';
  value.textContent = '--:--';

  card.appendChild(bg);
  card.appendChild(label);
  card.appendChild(value);
  clip.appendChild(card);
  document.getElementById('scene').insertBefore(clip, document.getElementById('player-ui-overlay'));

  lvl15Refs[i] = { clip, card, value };
}

function resetLvl15(i) {
  lvl15Refs[i].clip.classList.remove((lvl15Refs[i].mct || lvl15Refs[i].m8) ? 'lv4-in' : 'evt-in');
}

function triggerLvl15(i, timeStr, heroId, name) {
  if (isPlayingLvl[i]) return;
  isPlayingLvl[i] = true;
  const btn = document.querySelector(`.debug-btn[data-player="${i}"]`);
  if (btn) btn.disabled = true;
  const { clip, value, nameTxt, mct, m8, sheen } = lvl15Refs[i];

  let outerGuard;
  let cleanedUp = false;
  const cleanup = () => {
    if (cleanedUp) return;
    cleanedUp = true;
    clearTimeout(outerGuard);
    resetLvl15(i);
    if (sheen) sheen.classList.remove('sweep');
    clip.style.display = 'none';
    isPlayingLvl[i]     = false;
    if (btn) btn.disabled = false;
    playNextQueued(i);
  };
  outerGuard = setTimeout(cleanup, 3500);

  if (m8) {   /* M8: Level 4's timing and look (name measured while visible, shine once the slide has landed) */
    outerGuard = setTimeout(cleanup, 4500);
    nameTxt.textContent = name || '';
    resetLvl15(i);
    sheen.classList.remove('sweep');
    clip.style.display = 'block';
    lv4FitName(nameTxt, 120);
    requestAnimationFrame(() => requestAnimationFrame(() => clip.classList.add('lv4-in')));
    setTimeout(() => { void sheen.offsetWidth; sheen.classList.add('sweep'); }, 480);
    setTimeout(() => { clip.classList.remove('lv4-in'); setTimeout(cleanup, 380); }, 2700);
    return;
  }
  if (mct) {   /* MCT: Level 4's timing (slide in 400ms, hold, slide out 380ms) */
    outerGuard = setTimeout(cleanup, 4500);
    nameTxt.textContent = name || '';
    resetLvl15(i);
    clip.style.display = 'block';
    lv4FitName(nameTxt, 150);                              /* measured while display:block (never while hidden) */
    requestAnimationFrame(() => requestAnimationFrame(() => clip.classList.add('lv4-in')));
    setTimeout(() => { clip.classList.remove('lv4-in'); setTimeout(cleanup, 380); }, 2700);
    return;
  }
  value.textContent = `${timeStr || '--:--'} MIN`;
  resetLvl15(i);
  clip.style.display = 'block';
  requestAnimationFrame(() => requestAnimationFrame(() => {
    clip.classList.add('evt-in');
  }));

  setTimeout(() => {
    clip.classList.remove('evt-in');
    setTimeout(cleanup, 350);
  }, 2400);
}
