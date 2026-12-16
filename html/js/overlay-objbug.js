/* ── [FEATURE: objective timer bug — M8 theme only] ──
   "TURTLE TIME / LORD TIME 00:20" bug at the right edge, shown while the Turtle / Lord respawn timer is at or below 20 s.
   Driven by overlay-objectivespawn.js (objSpawnUpdate calls obbUpdate with the seconds left for each objective — same rules as the spawn
   video: no turtle after 8:00 / late kill, first Lord scheduled off game_time, later Lords off lord_left_time).
   Art: assets/overlay/M8/Ingame/M8 Ingame/LordTurtle Timerbug/ (guides m8_ingame_turtlebug_guide.png / m8_ingame_lordbug_guide.png).
   Elements (each its own Edit row): #obb-cont, #obb-icon, #obb-title, #obb-timer inside #obb-root. */
var OBB_SHOW_AT = 20;   /* seconds left when the bug appears */
var OBB_DIR = 'assets/overlay/M8/Ingame/' + encodeURIComponent('M8 Ingame') + '/' + encodeURIComponent('LordTurtle Timerbug') + '/';
function obbIsM8() { var h = document.documentElement; return h.getAttribute('data-theme') === 'playoffs' && h.getAttribute('data-theme-name') !== 'mct'; }
var obbFrozen = false;   /* set by obbTest: the live poll leaves the bug alone (Edit-tab preview / console test) */
var obbEls = null, obbKind = null, obbOn = false, obbLordContUrl = null, obbHideTimer = null;
function obbInit() {
  if (obbEls) return obbEls;
  obbEls = { root: document.getElementById('obb-root'), cont: document.getElementById('obb-cont'), icon: document.getElementById('obb-icon'),
             title: document.getElementById('obb-title'), timer: document.getElementById('obb-timer') };
  return obbEls;
}
/* The Lord guide has a gold rim where the Turtle container has a grey one; only the grey container art exists, so the rim is recoloured (grey, low-saturation pixels -> gold). */
function obbLordCont() {
  if (obbLordContUrl) return obbLordContUrl;
  return (obbLordContUrl = new Promise(function(res) {
    var im = new Image();
    im.onload = function() {
      try {
        var c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
        var x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0);
        var d = x.getImageData(0, 0, c.width, c.height), p = d.data;
        for (var i = 0; i < p.length; i += 4) {
          if (p[i + 3] < 8) continue;
          var r = p[i], g = p[i + 1], b = p[i + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b);
          if (mx - mn < 28 && mx > 80) { p[i] = Math.min(255, mx * 1.02); p[i + 1] = mx * 0.8; p[i + 2] = mx * 0.42; }
        }
        x.putImageData(d, 0, 0); res(c.toDataURL());
      } catch (err) { res(OBB_DIR + 'TurtleTimerBug_Cont.png'); }
    };
    im.onerror = function() { res(OBB_DIR + 'TurtleTimerBug_Cont.png'); };
    im.src = OBB_DIR + 'TurtleTimerBug_Cont.png';
  }));
}
function obbFmt(s) { s = Math.max(0, Math.ceil(s)); return '00:' + (s < 10 ? '0' : '') + s; }
function obbSetKind(kind) {
  var e = obbInit();
  if (obbKind === kind) return;
  obbKind = kind;
  e.title.textContent = kind === 'lord' ? 'LORD TIME' : 'TURTLE TIME';
  e.icon.src = OBB_DIR + (kind === 'lord' ? 'M8_Ingame_Timerbug_Lord.png' : 'M8_Ingame_Timerbug_Turtle.png');
  if (kind === 'lord') obbLordCont().then(function(u) { if (obbKind === 'lord') e.cont.src = u; });
  else e.cont.src = OBB_DIR + 'TurtleTimerBug_Cont.png';
}
function obbShow(kind, secs) {
  var e = obbInit();
  if (obbHideTimer) { clearTimeout(obbHideTimer); obbHideTimer = null; }
  obbSetKind(kind);
  e.timer.firstChild ? (e.timer.firstChild.textContent = obbFmt(secs)) : (e.timer.innerHTML = '<span></span>', e.timer.firstChild.textContent = obbFmt(secs));
  if (!obbOn) { obbOn = true; void e.root.offsetWidth; e.root.classList.add('obb-in'); }
}
function obbHide() {
  if (!obbOn) return;
  obbOn = false;
  var e = obbInit(); e.root.classList.remove('obb-in');
  obbHideTimer = setTimeout(function() { obbHideTimer = null; obbKind = null; }, 600);   /* let the slide-out finish before the art can change */
}
/* tRemain / lRemain = seconds until the Turtle / Lord spawns (<= 0 or null = no countdown) */
function obbUpdate(tRemain, lRemain) {
  if (obbFrozen || !obbIsM8() || !obbInit().root) return;
  if (typeof featureEnabled !== 'undefined' && !featureEnabled.objectivespawn) { obbHide(); return; }
  var l = (typeof lRemain === 'number' && lRemain > 0 && lRemain <= OBB_SHOW_AT) ? lRemain : 0;
  var t = (typeof tRemain === 'number' && tRemain > 0 && tRemain <= OBB_SHOW_AT) ? tRemain : 0;
  if (l && (!t || l <= t)) obbShow('lord', l);
  else if (t) obbShow('turtle', t);
  else obbHide();
}
/* Edit tab / console test: freezes the bug on screen (Edit showFn previewObb_turtle / previewObb_lord) */
function obbTest(kind, secs) { obbFrozen = true; obbShow(kind, secs == null ? 20 : secs); }
window.previewObb_turtle = function() { obbTest('turtle', 20); };
window.previewObb_lord = function() { obbTest('lord', 20); };

/* ── M8 "LORD SPAWNED" / "TURTLE SPAWNED" card (replaces the spawn video under M8; played by objSpawnPlayNext in overlay-objectivespawn.js) ──
   Finished art (sponsor baked in) m8_Ingame_lordspawn.png / m8_Ingame_turtlespawn.png, 256x243 at 1664,114 / 1664,111 (template-matched on the guides).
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
