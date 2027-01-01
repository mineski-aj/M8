/* ── [FEATURE: objective timer bug — M8 theme only] ──
   "TURTLE TIME / LORD TIME 00:20" bug at the right edge, shown while the Turtle / Lord respawn timer is at or below 20 s.
   Driven by overlay-objectivespawn.js (objSpawnUpdate calls obbUpdate with the seconds left for each objective — same rules as the spawn
   video: no turtle after 8:00 / late kill, first Lord scheduled off game_time, later Lords off lord_left_time).
   One design for both (PSDs "C005 TURTLE TIME" / "C006 LORD TIME", guides m8_ingame_turtletimer_guide.png / m8_ingame_lordtimer_guide.png);
   art in assets/overlay/M8/Ingame/M8 Ingame/LordTurtle Timerbug/: M8_TURTLETIME_* , M8_LORDTIME_* and the shared M8_OBJTIME_* .
   Turtle = #obt-root > #obt-*, Lord = #obl-root > #obl-* (bar partner sponsor gold title body icon timer), each its own Edit row.
   Sponsor = the PSD's logo (Turtle VISA, Lord realme) unless this country set has a "Turtle Spawn" / "Lord Spawn" event sponsor
   (Sponsors tab), which then replaces it. */
var OBB_SHOW_AT = 20;   /* seconds left when the bug appears */
var OBB_DIR = 'assets/overlay/M8/Ingame/' + encodeURIComponent('M8 Ingame') + '/' + encodeURIComponent('LordTurtle Timerbug') + '/';
function obbIsM8() { var h = document.documentElement; return h.getAttribute('data-theme') === 'playoffs' && h.getAttribute('data-theme-name') !== 'mct'; }
var obbFrozen = false;   /* set by obbTest: the live poll leaves the bug alone (Edit-tab preview / console test) */
var obbKind = null;   /* kind on screen, null = none */
var OBB_ID = { turtle: 'obt', lord: 'obl' }, obbBuilt = false;
function obbEl(id) { return document.getElementById(id); }
function obbInit() {
  if (obbBuilt) return; obbBuilt = true;
  Object.keys(OBB_ID).forEach(function(kind) {
    var id = OBB_ID[kind], own = OBB_DIR + (kind === 'lord' ? 'M8_LORDTIME_' : 'M8_TURTLETIME_');
    [['bar', OBB_DIR + 'M8_OBJTIME_SPONSORBAR'], ['body', OBB_DIR + 'M8_OBJTIME_BODY'], ['partner', own + 'PARTNER'], ['gold', own + 'GOLDBAR'], ['title', own + 'TITLE'], ['icon', own + 'ICON']]
      .forEach(function(x) { obbEl(id + '-' + x[0]).src = x[1] + '.png'; });
    obbEl(id + '-timer').innerHTML = '<span>00:20</span>';   /* left-anchored: "00:" never moves while it counts */
    var sp = obbEl(id + '-sponsor'), logo = own + 'SPONSOR.png';
    sp.onerror = function() { if (sp.dataset.u !== logo) { sp.dataset.u = logo; sp.src = logo; } };
    function setSponsor() { var v = typeof EventSponsors !== 'undefined' ? EventSponsors.get(kind + 'spawn') : '', u = v && v !== 'builtin' ? '/' + v : logo; if (sp.dataset.u !== u) { sp.dataset.u = u; sp.src = u; } }
    setSponsor(); if (typeof EventSponsors !== 'undefined') EventSponsors.onChange(setSponsor);
  });
}
if (obbIsM8() && obbEl('obt-root')) obbInit();   /* art is loaded ahead of the first countdown */
function obbFmt(s) { s = Math.max(0, Math.ceil(s)); return '00:' + (s < 10 ? '0' : '') + s; }
function obbShow(kind, secs) {
  obbInit();
  var s = obbEl(OBB_ID[kind] + '-timer').firstChild, t = obbFmt(secs);
  if (s.textContent !== t) s.textContent = t;
  if (obbKind === kind) return;
  obbKind = kind;
  Object.keys(OBB_ID).forEach(function(k) { obbEl(OBB_ID[k] + '-root').classList.toggle('obb-in', k === kind); });
}
function obbHide() {
  if (!obbKind) return;
  obbKind = null;
  Object.keys(OBB_ID).forEach(function(k) { obbEl(OBB_ID[k] + '-root').classList.remove('obb-in'); });
}
/* tRemain / lRemain = seconds until the Turtle / Lord spawns (<= 0 or null = no countdown) */
function obbUpdate(tRemain, lRemain) {
  if (obbFrozen || !obbIsM8() || !obbEl('obt-root')) return;
  var armed = typeof featureEnabled === 'undefined' || featureEnabled.objectivespawn;
  if (!armed) { tRemain = lRemain = 0; }
  var l = (typeof lRemain === 'number' && lRemain > 0 && lRemain <= OBB_SHOW_AT) ? lRemain : 0;
  var t = (typeof tRemain === 'number' && tRemain > 0 && tRemain <= OBB_SHOW_AT) ? tRemain : 0;
  if (obbTestTimer) { if (!l && !t) return; clearInterval(obbTestTimer); obbTestTimer = null; }   /* a real countdown always beats a running test */
  if (l && (!t || l <= t)) obbShow('lord', l);
  else if (t) obbShow('turtle', t);
  else obbHide();
}
/* Dashboard → Kill Event Trigger → "Turtle / Lord Timer": one test countdown, secs → 1, then out. Works with the arm toggle off; pressing again restarts it. */
var obbTestTimer = null;
function obbCountdownTest(kind, secs) {
  if (obbFrozen || !obbIsM8()) return;
  clearInterval(obbTestTimer);
  var end = Date.now() + secs * 1000;
  obbShow(kind, secs);
  obbTestTimer = setInterval(function() {
    var left = Math.ceil((end - Date.now()) / 1000);
    if (left > 0) { obbShow(kind, left); return; }
    clearInterval(obbTestTimer); obbTestTimer = null; obbHide();
  }, 100);
}
/* Edit tab / console test: freezes the bug on screen (Edit showFn previewObb_turtle / previewObb_lord) */
function obbTest(kind, secs) { obbFrozen = true; obbShow(kind, secs == null ? 20 : secs); }
window.previewObb_turtle = function() { obbTest('turtle', 20); };
window.previewObb_lord = function() { obbTest('lord', 20); };

/* ── M8 "LORD SPAWNED" / "TURTLE SPAWNED" card (replaces the spawn video under M8; played by objSpawnPlayNext in overlay-objectivespawn.js) ──
   Finished art (sponsor baked in) m8_Ingame_lordspawn.png / m8_Ingame_turtlespawn.png, 259x135 at 1661,166 (same spot as the timer above).
   Slides in from the right, a white gleam (the art itself used as the mask) sweeps once, holds OBS_HOLD_MS, slides out. Edit rows: #obs-lord / #obs-turtle. */
var OBS_HOLD_MS = 5000, OBS_IN_MS = 560, OBS_OUT_MS = 480;
var obsTimers = [], obsSyncTimer = null, obsCur = null;
function obsEl(kind) { return { art: document.getElementById('obs-' + kind), gl: document.getElementById('obs-' + kind + '-gl') }; }
function obsClear() { obsTimers.forEach(clearTimeout); obsTimers = []; if (obsSyncTimer) { clearInterval(obsSyncTimer); obsSyncTimer = null; } }
function obsSyncGleam(kind) {   /* gleam box = the art's box, so Edit-tab moves / resizes are followed */
  var e = obsEl(kind); if (!e.art || !e.gl) return;
  var cs = getComputedStyle(e.art), s = e.gl.style;
  s.left = cs.left; s.top = cs.top; s.width = cs.width; s.height = cs.height;
}
function obsShow(kind, auto) {
  var e = obsEl(kind); if (!e.art) return;
  obsClear();
  if (obsCur && obsCur !== kind) obsHideNow(obsCur);
  obsCur = kind;
  e.art.src = OBB_DIR + 'm8_Ingame_' + kind + 'spawn.png';
  e.gl.style.webkitMaskImage = e.gl.style.maskImage = 'url("' + OBB_DIR + 'm8_Ingame_' + kind + 'spawn.png")';
  obsSyncGleam(kind); obsSyncTimer = setInterval(function() { obsSyncGleam(kind); }, 300);
  e.gl.classList.remove('obs-gl-go');
  void e.art.offsetWidth;
  e.art.classList.add('obs-in'); e.gl.classList.add('obs-in');
  obsTimers.push(setTimeout(function() { void e.gl.offsetWidth; e.gl.classList.add('obs-gl-go'); }, OBS_IN_MS + 80));
}
function obsHideNow(kind) { var e = obsEl(kind); if (!e.art) return; e.art.classList.remove('obs-in'); e.gl.classList.remove('obs-in', 'obs-gl-go'); }
function obsPlay(kind, done) {
  obsShow(kind);
  obsTimers.push(setTimeout(function() {
    obsHideNow(kind);
    obsTimers.push(setTimeout(function() { obsClear(); obsCur = null; if (done) done(); }, OBS_OUT_MS));
  }, OBS_IN_MS + OBS_HOLD_MS));
}
/* Edit tab preview: held open, no auto-hide */
window.previewObs_lord = function() { obsShow('lord'); };
window.previewObs_turtle = function() { obsShow('turtle'); };
