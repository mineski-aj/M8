/* ── [FEATURE: skypiercer] Sky Piercer stacks ──
   M8 card from the PSD "M8_KO-SKYPIERCER" (L = home, R = away): 205x90 on the player-card slot (top 345 + 90n), outer edge flush with the screen: gold
   SKY PIERCER strip, stack number over STACK (MAX at 80), the item. Art: M8 Ingame/SKY PIERCER/; motion = the side cards' .tr8-* CSS (+ .sk8-*).
   Fires per player whenever the stack value changes (shown 3s; each further change updates the number and adds 1s). The stack
   count is computed from kill_num/dead_num (see calcSkyPiercerStack). */
const SKYPIERCER_ITEM_ID = '2014';
const skyPiercerRefs     = {};
const isPlayingSkyPiercer = {};
const skyPiercerQueue    = {};
const prevSkyPiercerMilestone = {};   // per player: last seen stack value

function getSkyPiercerStack(player) {
  const o = (player && player.extra_param && player.extra_param.sky_piercer_stack) || (player && player.sky_piercer_stack);
  return o ? (parseInt(o.stack) || 0) : 0;
}

const SK8_DIR = 'assets/overlay/M8/Ingame/M8%20Ingame/SKY%20PIERCER/M8_SKYPIERCER_';
const SK8 = { home: { clip: 0, title: 6, num: 59, item: 115 }, away: { clip: 1715, title: 18, num: 145.5, item: 6 } };
const SK8_NUM_W = 96;   /* room for the number */

function buildSkyPiercerOverlay(i) {
  const side = i <= 5 ? 'home' : 'away', g = SK8[side];
  const clip = document.createElement('div');
  clip.className = 'tr8-clip sk8-clip ' + side;
  clip.id = `skp-evt-${i}`;
  clip.style.left = g.clip + 'px';
  clip.style.top = (345 + (i - 1) % 5 * 90) + 'px';
  const put = (tag, cls, x, y, d, xd, file) => {
    const el = document.createElement(tag); el.className = 'tr8-e ' + cls;
    el.style.left = x + 'px'; el.style.top = y + 'px'; el.style.setProperty('--d', d + 'ms'); el.style.setProperty('--xd', xd + 'ms');
    if (file) { el.alt = ''; el.src = SK8_DIR + file + '.png'; }
    clip.appendChild(el); return el;
  };
  put('img', 'tr8-bg sk8-bg', 0, 0, 0, 110, 'BG');
  const item = put('div', 'sk8-item', g.item, 24, 140, 60);
  const icon = document.createElement('img'); icon.alt = ''; icon.src = SK8_DIR + 'ITEM.png'; item.appendChild(icon);
  const shine = document.createElement('div'); shine.className = 'sk8-shine';
  const sheen = document.createElement('div'); sheen.className = 'evt-sheen'; shine.appendChild(sheen); item.appendChild(shine);
  put('img', 'sk8-title', g.title, 6, 200, 30, 'TITLE');
  const num = put('div', 'sk8-num', g.num, 30.2, 270, 0).appendChild(document.createElement('span'));
  const lab = put('div', 'sk8-lab', g.num, 68.3, 330, 0).appendChild(document.createElement('span'));
  document.getElementById('scene').insertBefore(clip, document.getElementById('player-ui-overlay'));
  skyPiercerRefs[i] = { clip, num, lab, sheen };
}
/* number + STACK / MAX; `pop` = the card is already up: the new number lands with a small punch */
function sk8Set(i, stacks, pop) {
  const { num, lab, sheen } = skyPiercerRefs[i], txt = String(stacks);
  num.textContent = txt;
  num.style.fontSize = (txt.length > 2 ? Math.min(36, 36 * SK8_NUM_W / (txt.length * 41)) : 36) + 'px';
  lab.textContent = stacks >= SKYPIERCER_MAX_STACKS ? 'MAX' : 'STACK';
  if (!pop) return;
  num.animate([{ transform: 'translateX(-50%) scale(1.45)', opacity: .2 }, { transform: 'translateX(-50%) scale(.95)', opacity: 1, offset: .6 }, { transform: 'translateX(-50%)', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.22,1,.36,1)' });
  sheen.classList.remove('sweep'); void sheen.offsetWidth; sheen.classList.add('sweep');
}

const SKYPIERCER_SHOW_MS   = 3000;  // visible time after the first change
const SKYPIERCER_EXTEND_MS = 1000;  // added each time the stack value changes while it's up
const skyPiercerState = {};         // per player: { endAt, timer }

function skyPiercerSchedule(i, cleanup) {
  const st = skyPiercerState[i];
  const { clip } = skyPiercerRefs[i];
  clearTimeout(st.timer);
  st.timer = setTimeout(() => {
    clip.classList.remove('tr8-in'); lv4Under(i, false);
    st.timer = setTimeout(cleanup, 430);
  }, Math.max(0, st.endAt - Date.now()));
}

/* Already up: just swap the number and push the hide time out by 1s (no re-animation). */
function triggerSkyPiercer(i, stacks) {
  if (document.documentElement.getAttribute('data-theme-name') === 'mct') return;   /* MCT: this effect has no MCT art — never plays (live or test button) */
  if (isPlayingSkyPiercer[i]) {
    const st = skyPiercerState[i];
    const { clip } = skyPiercerRefs[i], leaving = Date.now() >= st.endAt;
    sk8Set(i, stacks, !leaving);
    st.endAt = leaving ? Date.now() + SKYPIERCER_SHOW_MS : st.endAt + SKYPIERCER_EXTEND_MS;
    if (leaving) { clip.classList.add('tr8-in'); lv4Under(i, true); }   /* caught on its way out: it comes back with the new number */
    skyPiercerSchedule(i, st.cleanup);
    return;
  }
  isPlayingSkyPiercer[i] = true;
  const btn = document.querySelector(`.skp-debug-btn[data-player="${i}"]`);
  if (btn) btn.disabled = true;
  const { clip, sheen } = skyPiercerRefs[i];

  let cleanedUp = false;
  const cleanup = () => {
    if (cleanedUp) return;
    cleanedUp = true;
    const st = skyPiercerState[i];
    if (st) { clearTimeout(st.timer); delete skyPiercerState[i]; }
    clip.classList.remove('tr8-in'); sheen.classList.remove('sweep'); lv4Under(i, false);
    clip.style.display = 'none';
    isPlayingSkyPiercer[i] = false;
    if (btn) btn.disabled = false;
    playNextQueued(i);
  };
  skyPiercerState[i] = { endAt: Date.now() + SKYPIERCER_SHOW_MS, timer: null, cleanup };

  sk8Set(i, stacks);
  clip.style.display = 'block';
  requestAnimationFrame(() => requestAnimationFrame(() => {
    if (cleanedUp) return;
    clip.classList.add('tr8-in'); lv4Under(i, true);
  }));

  setTimeout(() => { if (!cleanedUp) sheen.classList.add('sweep'); }, 750);
  skyPiercerSchedule(i, cleanup);
}

/* Live detection — called from overlay-debug.js's poll handler for each player.
   Fires whenever player.extra_param.sky_piercer_stack.stack changes to a value > 0. */
const SKYPIERCER_MAX_STACKS = 80;
const skyPiercerCalc = {};   // per player: { stacks, kills, deaths } — baseline while the item is owned

/* Stacks are computed from the feed's kill/death counters (the feed carries no real stack value):
   each kill +10 (cap 80), each death -30% (stacks = round(stacks * 0.7)). Counting starts when the
   player first owns Sky Piercer; selling it resets to 0. Execute threshold = 4% + 0.1% * stacks. */
function calcSkyPiercerStack(pidx, player, equipIds) {
  const owns = Array.isArray(equipIds) && equipIds.some(id => String(id) === SKYPIERCER_ITEM_ID);
  if (!owns) { delete skyPiercerCalc[pidx]; return 0; }
  const k = parseInt(player && player.kill_num) || 0;
  const d = parseInt(player && player.dead_num) || 0;
  let c = skyPiercerCalc[pidx];
  if (!c) { c = skyPiercerCalc[pidx] = { stacks: 0, kills: k, deaths: d }; return 0; }
  if (k > c.kills) c.stacks = Math.min(SKYPIERCER_MAX_STACKS, c.stacks + (k - c.kills) * 10);
  for (let n = d - c.deaths; n > 0; n--) c.stacks = Math.round(c.stacks * 0.7);
  c.kills = k; c.deaths = d;
  return c.stacks;
}

/* Live detection — called from overlay-debug.js's poll handler for each player.
   Fires whenever the computed stack count changes to a value > 0. */
function checkSkyPiercer(pidx, player, equipIds) {
  const stack = calcSkyPiercerStack(pidx, player, equipIds);
  const prev = prevSkyPiercerMilestone[pidx];
  prevSkyPiercerMilestone[pidx] = stack;
  if (prev === undefined) return;          // first poll: baseline only
  if (stack === prev || stack <= 0) return; // unchanged, or reset to 0 (item sold)
  if (!featureEnabled.skypiercer) return;
  if (isPlayingSkyPiercer[pidx]) triggerSkyPiercer(pidx, stack);          // already up: update + extend
  else if (isAnyPlaying(pidx)) skyPiercerQueue[pidx] = { stacks: stack };
  else triggerSkyPiercer(pidx, stack);
}

/* Debug buttons — stack count comes from the number box (default 3). */
for (let i = 1; i <= 10; i++) {
  buildSkyPiercerOverlay(i);
  const btn = document.createElement('button');
  btn.className = 'debug-btn skp-debug-btn';
  btn.dataset.player = i;
  btn.textContent = `▶ P${i}`;
  btn.addEventListener('click', () => {
    const n = parseInt(document.getElementById('skp-debug-stacks').value) || 3;
    if (isAnyPlaying(i) && !isPlayingSkyPiercer[i]) skyPiercerQueue[i] = { stacks: n }; else triggerSkyPiercer(i, n);
  });
  document.getElementById(i <= 5 ? 'skp-team-left' : 'skp-team-right').appendChild(btn);
}
