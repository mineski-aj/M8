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
