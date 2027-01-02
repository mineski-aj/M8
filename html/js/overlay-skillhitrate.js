/* ── [FEATURE: skillhitrate] Skill Hit Rate ──
   M8 card from the PSD "M8_KO-SKILL HIT RATE" (L = home, R = away): 382x90 on the player-card slot (top 345 + 90n), outer edge flush with the screen: gold
   SKILL HIT RATE strip, skill picture, rate, HIT, CAST (the PSD's second label says KILL: a leftover, the number is the hits). Art: M8 Ingame/SKILL HIT RATE/;
   motion = the side cards' .tr8-* CSS (+ .hr8-*).
   Data: seat.hit_rate[] = { skillid, cast_times, hit_times }, straight from the feed. Only some aimed skills are counted, so many players have none, and one
   cast can count several hits: the rate is capped at 100 %. Skill id = hero id + skill number (1010 = hero 10, skill 1).
   Shows by itself every HITRATE_EVERY casts of a skill, and from the dashboard's "Show" button (/overlay/killevent?video=skillhitrate&playerName=...).
   Picture: assets/game/skill/<skillid>.webp, else the skill's base number (11923 -> 11920), else the hero's face. */
const HITRATE_EVERY   = 5;      /* casts of one skill between two automatic cards */
const HITRATE_LAND_MS = 1500;   /* wait for that cast to land before the card comes up */
const HITRATE_SHOW_MS = 3600;
const hitRateRefs = {}, isPlayingHitRate = {}, hitRateQueue = {}, prevHitRate = {}, hitRateState = {};

const HR8_DIR = 'assets/overlay/M8/Ingame/M8%20Ingame/SKILL%20HIT%20RATE/M8_HITRATE_';
const HR8 = { home: { clip: 0, title: 9, tile: 0, pct: 128, mark: 192, hit: 258, cast: 335 }, away: { clip: 1538, title: 166, tile: 311, pct: 255, mark: 167, hit: 124.5, cast: 47 } };
const hr8Ctx = document.createElement('canvas').getContext('2d');
let hr8ArtP = null;
const hr8Art = () => hr8ArtP || (hr8ArtP = Promise.all(['TILE_MASK', 'TILE_FRAME'].map(f => ib8Load(HR8_DIR + f + '.png'))));

/* the tracked skills of one player, the most used first */
function hitRateSkills(player) {
  return ((player && player.hit_rate) || []).map(h => ({ id: String((h && h.skillid) || ''), cast: parseInt(h && h.cast_times) || 0, hit: parseInt(h && h.hit_times) || 0 }))
    .filter(h => h.id && h.id !== '0' && h.cast > 0).sort((a, b) => b.cast - a.cast);
}

function buildHitRateOverlay(i) {
  const side = i <= 5 ? 'home' : 'away', g = HR8[side], away = side === 'away';
  const clip = document.createElement('div');
  clip.className = 'tr8-clip hr8-clip ' + side;
  clip.id = `hitrate-evt-${i}`;
  clip.style.left = g.clip + 'px';
  clip.style.top = (345 + (i - 1) % 5 * 90) + 'px';
  const put = (tag, cls, x, y, d, xd, file) => {
    const el = document.createElement(tag); el.className = 'tr8-e ' + cls;
    el.style.left = x + 'px'; el.style.top = y + 'px'; el.style.setProperty('--d', d + 'ms'); el.style.setProperty('--xd', xd + 'ms');
    if (file) { el.alt = ''; el.src = HR8_DIR + file + '.png'; }
    clip.appendChild(el); return el;
  };
  const text = (cls, x, y, d, xd) => put('div', cls, x, y, d, xd).appendChild(document.createElement('span'));
  put('img', 'tr8-bg hr8-bg', 0, 0, 0, 130, 'BG');
  const tile = put('div', 'hr8-tile', g.tile, 24, 130, 100), cv = document.createElement('canvas'); cv.width = 71; cv.height = 66; if (away) cv.style.transform = 'scaleX(-1)'; tile.appendChild(cv);
  const win = document.createElement('div'); win.className = 'hr8-shine'; const sheen = document.createElement('div'); sheen.className = 'evt-sheen'; win.appendChild(sheen); tile.appendChild(win);
  put('img', 'hr8-title', g.title, 6, 190, 70, 'TITLE');
  const pct = text('hr8-num', g.pct, 47, 240, 60);
  put('img', 'hr8-mark', g.mark, 47, 310, 40, 'MARK');
  text('hr8-lab', g.hit, 38, 350, 20).textContent = 'HIT';   const hit = text('hr8-num', g.hit, 56, 350, 20);
  text('hr8-lab', g.cast, 38, 410, 0).textContent = 'CAST';  const cast = text('hr8-num', g.cast, 56, 410, 0);
  document.getElementById('scene').insertBefore(clip, document.getElementById('player-ui-overlay'));
  hitRateRefs[i] = { clip, cv, sheen, pct, hit, cast, away };
}

/* skill icon, else the hero's face, painted once into the soft-edged tile (the away canvas is mirrored by CSS, so its picture is drawn mirrored here) */
const hr8Missing = new Set();
async function hr8Paint(i, skillId, heroId) {
  const { cv, away } = hitRateRefs[i], key = skillId + '|' + heroId;
  if (cv.dataset.u === key) return;
  cv.dataset.u = key;
  let pic = null, face = false;
  const sid = String(skillId).replace(/test\d+$/, '10');   /* Preview Tester: the hero's skill 1 */
  for (const n of new Set([sid, sid.replace(/\d$/, '0')])) { const u = 'assets/game/skill/' + encodeURIComponent(n) + '.webp'; if (pic || hr8Missing.has(u)) continue; pic = await ib8Load(u); if (!pic) hr8Missing.add(u); }
  if (!pic && heroId) { pic = await ib8Load('assets/hero/post/' + heroId + '_POST_HERO.webp'); face = true; }
  const art = await hr8Art();
  if (cv.dataset.u !== key) return;
  const g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, 71, 66); g.imageSmoothingQuality = 'high';
  if (pic) {
    if (away) { g.translate(71, 0); g.scale(-1, 1); }
    const k = face ? 92 / pic.naturalHeight : Math.max(71 / pic.naturalWidth, 66 / pic.naturalHeight), w = pic.naturalWidth * k, h = pic.naturalHeight * k;
    const fx = face ? (EB8_FACE_X[heroId - 1] || 50) / 100 : .5;
    g.drawImage(pic, Math.min(0, Math.max(71 - w, 35.5 - w * fx)), face ? -8 : (66 - h) / 2, w, h);
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-in'; if (art[0]) g.drawImage(art[0], 0, 0);
  }
  g.globalCompositeOperation = 'source-over'; if (art[1]) g.drawImage(art[1], 0, 0);
}

/* `pop` = the card is already up: a changed number lands with a small punch */
function hr8Set(i, cast, hit, pop) {
  const r = hitRateRefs[i], one = (el, txt, room) => {
    if (el.textContent === txt) return;
    hr8Ctx.font = "700 100px 'Panchang'"; const w = hr8Ctx.measureText(txt).width * .31;
    el.textContent = txt; el.style.fontSize = (w > room ? 31 * room / w : 31).toFixed(2) + 'px';
    if (pop) el.animate([{ transform: 'translateX(-50%) scale(1.4)', opacity: .2 }, { transform: 'translateX(-50%) scale(.95)', opacity: 1, offset: .6 }, { transform: 'translateX(-50%)', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.22,1,.36,1)' });
  };
  one(r.pct, Math.min(100, Math.round(hit / Math.max(1, cast) * 100)) + '%', 106); one(r.hit, String(hit), 66); one(r.cast, String(cast), 66);
}

/* q = { id, cast, hit, heroId } */
function triggerHitRate(i, q) {
  if (document.documentElement.getAttribute('data-theme') !== 'playoffs' || document.documentElement.getAttribute('data-theme-name') === 'mct' || !q) return;   /* M8 art only */
  if (isPlayingHitRate[i]) { if (hitRateState[i] && hitRateState[i].id === q.id) hr8Set(i, q.cast, q.hit, true); else hitRateQueue[i] = q; return; }
  isPlayingHitRate[i] = true;
  const { clip, sheen } = hitRateRefs[i]; let done = false, guard;
  hitRateState[i] = { id: q.id };
  const cleanup = () => {
    if (done) return; done = true;
    clearTimeout(guard); delete hitRateState[i];
    clip.classList.remove('tr8-in'); clip.style.display = 'none'; sheen.classList.remove('sweep'); lv4Under(i, false);
    isPlayingHitRate[i] = false;
    playNextQueued(i);
  };
  guard = setTimeout(cleanup, HITRATE_SHOW_MS + 2500);
  const fonts = document.fonts && document.fonts.load ? Promise.all(["700 31px 'Panchang'", "600 15px 'Panchang'"].map(f => document.fonts.load(f))).catch(() => {}) : null;
  /* everything painted before the first frame (never waits longer than 600 ms) */
  Promise.race([Promise.all([fonts, hr8Paint(i, q.id, q.heroId)]), new Promise(r => setTimeout(r, 600))]).then(() => {
    if (done) return;
    hr8Set(i, q.cast, q.hit);
    clip.style.display = 'block';
    requestAnimationFrame(() => requestAnimationFrame(() => { if (!done) { clip.classList.add('tr8-in'); lv4Under(i, true); } }));
    setTimeout(() => { if (!done) sheen.classList.add('sweep'); }, 850);
    setTimeout(() => { if (done) return; clip.classList.remove('tr8-in'); lv4Under(i, false); setTimeout(cleanup, 460); }, HITRATE_SHOW_MS);
  });
}
function hitRateShowOrQueue(i, q) { if (isAnyPlaying(i) && !isPlayingHitRate[i]) hitRateQueue[i] = q; else triggerHitRate(i, q); }

/* Live detection — called from overlay-debug.js's poll handler for each player. The first time a player is seen is only the baseline, so a page (re)load never replays. */
function checkHitRate(i, player) {
  const now = Date.now(), skills = hitRateSkills(player), who = String(player.roleid || player.name || ''), first = !prevHitRate[i] || prevHitRate[i].who !== who;
  const p = first ? (prevHitRate[i] = { who, cast: {}, due: {} }) : prevHitRate[i];
  skills.forEach(s => {
    const was = p.cast[s.id] || 0; p.cast[s.id] = s.cast;
    if (hitRateState[i] && hitRateState[i].id === s.id) hr8Set(i, s.cast, s.hit, true);     /* on air: the numbers stay live */
    if (!first && Math.floor(s.cast / HITRATE_EVERY) > Math.floor(was / HITRATE_EVERY)) p.due[s.id] = now + HITRATE_LAND_MS;
    if (p.due[s.id] && now >= p.due[s.id]) {
      delete p.due[s.id];
      if (featureEnabled.skillhitrate) hitRateShowOrQueue(i, { id: s.id, cast: s.cast, hit: s.hit, heroId: player.heroid });
    }
  });
}
/* dashboard "Show" button: the player by name (the seats may be re-arranged on this page), the most used skill */
function hitRateManual(data, name) {
  const key = String(name || '').trim().toLowerCase(); if (!data || !key) return;
  for (let i = 1; i <= 10; i++) {
    const r = getPlayerArranged(data, i); if (!r || String(r.player.name || '').trim().toLowerCase() !== key) continue;
    const s = hitRateSkills(r.player)[0]; if (s) hitRateShowOrQueue(i, { id: s.id, cast: s.cast, hit: s.hit, heroId: r.player.heroid });
    return;
  }
}
for (let i = 1; i <= 10; i++) buildHitRateOverlay(i);
