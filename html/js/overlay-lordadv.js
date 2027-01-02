/* ── [FEATURE: lordadv — M8 theme only] LORD ADVANTAGE recap card ──
   PSD "M8_KO-C024 LORD ADVANTAGE"; art in assets/overlay/M8/Ingame/M8 Ingame/LORD ADVANTAGE/ (M8_LORDADV_*). Top right, the same place for both
   teams (the game's minimap sits top left). Every piece is its own #lda-* element (Edit tab: "Lord Advantage (M8)").
   DATA: camp_list[].kill_lord_advantage {begin_time, end_time, gold, exp, tower_hp} = what the team won in the 2 minutes after its Lord.
   The feed publishes it when those 2 minutes are over, so the card is a recap: GOLD BENEFITS = gold, PUSH BENEFITS = tower_hp.
   Shares its corner with the Turtle / Lord timer, the SPAWNED card and the side damage / gold checks: it waits for them, and leaves when one comes up.
   Sponsor = the PSD's realme unless this country set has a "Lord Spawn" event sponsor (same rule as the Lord timer). */
var LORDADV_SHOW_MS = 8000, LORDADV_IN_MS = 900, LORDADV_OUT_MS = 480, LORDADV_WAIT_MS = 90000;
var LDA_DIR = 'assets/overlay/M8/Ingame/' + encodeURIComponent('M8 Ingame') + '/' + encodeURIComponent('LORD ADVANTAGE') + '/M8_LORDADV_';
var ldaSeen = {}, ldaLastGt = null, ldaQueue = [], ldaOn = false, ldaFrozen = false, ldaTimers = [], ldaTick = null, ldaRaf = 0, ldaBuilt = false;
function ldaEl(k) { return document.getElementById('lda-' + k); }
function ldaInit() {
  if (ldaBuilt || !ldaEl('root')) return; ldaBuilt = true;
  ['titlebar', 'lord', 'title', 'claw', 'goldbox', 'goldicon', 'pushbox', 'pushicon', 'sponsorbar'].forEach(function (k) { ldaEl(k).src = LDA_DIR + k.toUpperCase() + '.png'; });
  ldaEl('gleam').style.webkitMaskImage = ldaEl('gleam').style.maskImage = 'url("' + LDA_DIR + 'TITLEBAR.png")';
  var sp = ldaEl('sponsor'), own = LDA_DIR + 'SPONSOR.png';
  function set(u) { if (sp.dataset.u !== u) { sp.dataset.u = u; sp.src = u; } }
  sp.onerror = function () { set(own); };
  function pick() { var v = typeof EventSponsors !== 'undefined' ? EventSponsors.get('lordspawn') : ''; set(v && v !== 'builtin' ? '/' + v : own); }
  pick(); if (typeof EventSponsors !== 'undefined') EventSponsors.onChange(pick);
}
if (obbIsM8()) ldaInit();   /* art is loaded ahead of the first Lord */

function ldaFmt(n) { n = Math.round(n); return (n < 0 ? '-' : '+') + Math.abs(n).toLocaleString('en-US'); }
function ldaNumbers(gold, push, animate) {
  cancelAnimationFrame(ldaRaf);
  var L = [['goldnum', gold], ['pushnum', push]].map(function (x) {
    var box = ldaEl(x[0]), s = box.firstChild;
    s.textContent = ldaFmt(x[1]);   /* fitted on the final number, so nothing resizes while it counts */
    s.style.transform = 'scale(' + Math.min(1, box.clientWidth / Math.max(1, s.offsetWidth)).toFixed(3) + ')';
    return [s, x[1]];
  });
  if (!animate) return;
  var t0 = performance.now() + 380;
  (function step(now) {
    var k = Math.max(0, Math.min(1, (now - t0) / 900)), e = 1 - Math.pow(1 - k, 3);
    L.forEach(function (x) { var t = ldaFmt(x[1] * e); if (x[0].textContent !== t) x[0].textContent = t; });
    if (k < 1) ldaRaf = requestAnimationFrame(step);
  })(performance.now());
}
function ldaShow(gold, push) {
  ldaInit();
  var g = ldaEl('gleam'), cs = getComputedStyle(ldaEl('titlebar'));   /* the gleam follows Edit-tab moves of the title bar */
  ['left', 'top', 'width', 'height'].forEach(function (p) { g.style[p] = cs[p]; });
  g.classList.remove('lda-go');
  ldaNumbers(gold, push, !ldaFrozen);
  ldaEl('root').classList.add('lda-in');
  ldaTimers.push(setTimeout(function () { void g.offsetWidth; g.classList.add('lda-go'); }, LORDADV_IN_MS));
}
function ldaHide() {
  ldaTimers.forEach(clearTimeout); ldaTimers = [];
  ldaEl('root').classList.remove('lda-in');
  ldaTimers.push(setTimeout(function () { ldaOn = false; }, LORDADV_OUT_MS));
}
function ldaBlocked() { return !!document.querySelector('.obb-in, .obs-in, .pd8-in, .sidecheck-in'); }
function ldaRun() {   /* only ticks while a card is waiting or on air */
  if (ldaTick || ldaFrozen) return;
  ldaTick = setInterval(ldaStep, 200); ldaStep();
}
function ldaStep() {
  var up = ldaEl('root').classList.contains('lda-in'), blocked = ldaBlocked();
  if (up) { if (blocked) ldaHide(); return; }
  if (ldaOn) return;   /* still leaving */
  while (ldaQueue.length && Date.now() > ldaQueue[0].until) ldaQueue.shift();
  if (!ldaQueue.length) { clearInterval(ldaTick); ldaTick = null; return; }
  if (blocked) return;
  var q = ldaQueue.shift(); ldaOn = true;
  ldaShow(q.gold, q.push);
  ldaTimers.push(setTimeout(ldaHide, LORDADV_SHOW_MS));
}
function ldaPlay(gold, push) {
  if (!obbIsM8() || ldaFrozen) return;
  ldaQueue.push({ gold: gold, push: push, until: Date.now() + LORDADV_WAIT_MS }); ldaRun();
}
/* the team's latest finished window, or null */
function ldaWindow(data, camp) {
  var c = ((data && data.camp_list) || []).find(function (x) { return x.campid === camp; }), a = c && c.kill_lord_advantage;
  return a && a.end_time > 0 && (data.game_time || 0) >= a.end_time ? a : null;
}
/* dashboard "Show" button: that team's latest Lord, on air now (also with the toggle off) */
function lordAdvManual(data, camp) {
  var a = ldaWindow(data, camp === 'red' ? 2 : 1);
  if (a) ldaPlay(a.gold || 0, a.tower_hp || 0);
}
registerPollHandler(function (data) {
  if (!obbIsM8()) return;
  var gt = data.game_time || 0, first = ldaLastGt === null;
  if (!first && gt < ldaLastGt - 5) { ldaSeen = {}; ldaQueue = []; }   /* new game */
  ldaLastGt = gt;
  [1, 2].forEach(function (camp) {
    var a = ldaWindow(data, camp); if (!a) return;
    var key = camp + ':' + a.begin_time; if (ldaSeen[key]) return; ldaSeen[key] = true;
    if (first || !featureEnabled.lordadv || gt - a.end_time > 60) return;   /* a page loaded mid-game never replays an old Lord */
    ldaPlay(a.gold || 0, a.tower_hp || 0);
  });
});
/* Edit tab: held open with the longest usual numbers */
window.previewLordAdv = function () { ldaFrozen = true; clearInterval(ldaTick); ldaTick = null; ldaShow(31409, 31409); };
