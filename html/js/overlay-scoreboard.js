/* ── [FEATURE: scoreboard] — always-on ingame scoreboard overlay ── */

/* Star match backgrounds (Epic Rivalry, Enduring Legacy, etc. — see
   html/match-dashboard.html's MATCH_TYPES for the full label list) —
   same suffix convention as the asset filenames on disk
   (assets/overlay/ingame/ingamepng2_<SUFFIX>.png / assets/overlay/ingame/anniversary/
   ingamepng2_<SUFFIX>.png / assets/overlay/ingame/playoffs/ingamepng2_<SUFFIX>.png). Not every matchType has art in every theme
   (or at all yet) — resolved at runtime via #scoreboard-bg's own onerror
   (it's a real <img>, unlike Draft.html's CSS-background #scene) rather
   than a hardcoded whitelist, so a newly-dropped-in asset just works
   with no code change, and a missing one silently falls back to the
   plain themed background instead of a broken image. */
var STAR_MATCH_SUFFIX = {
  epic: 'EPIC RIVALRY', international: 'INTERNATIONAL RIVALRY',
  golden: 'GOLDEN RIVALRY', clash: 'CLASH OF TITANS', enduring: 'ENDURING LEGACY',
};
/* 10th Anniversary's golden/clash art is hyphen-named on disk
   (ingamepng2_GOLDEN-RIVALRY.png); Regular keeps the spaced convention. */
var STAR_MATCH_SUFFIX_ANNIV = {
  golden: 'GOLDEN-RIVALRY', clash: 'CLASH-OF-TITANS',
};
function sbStarSuffixFor(matchType) {
  var isAnniv = document.documentElement.getAttribute('data-theme') === '10th_anniversary';
  if (isAnniv && STAR_MATCH_SUFFIX_ANNIV[matchType]) return STAR_MATCH_SUFFIX_ANNIV[matchType];
  /* Playoffs: Golden Rivalry art is hyphen-named too (assets/overlay/ingame/playoffs/ingamepng2_GOLDEN-RIVALRY.png) */
  if (document.documentElement.getAttribute('data-theme') === 'playoffs' && matchType === 'golden') return STAR_MATCH_SUFFIX_ANNIV.golden;
  return STAR_MATCH_SUFFIX[matchType];
}
/* Called every 3s from sbPollMatchState. Must be a no-op when nothing
   changed: re-assigning a star-match src that doesn't exist on disk used to
   flash the 404 (blank) between each poll and its fallback, i.e. a flicker
   every 3 seconds. Remember what's already applied and which primaries are
   known-missing, and only touch the <img> when the wanted src changes. */
var _sbMissingImgs = {};
function sbSetImgWithFallback(imgEl, primarySrc, fallbackSrc) {
  if (!imgEl) return;
  var want = (primarySrc !== fallbackSrc && !_sbMissingImgs[primarySrc]) ? primarySrc : fallbackSrc;
  if (imgEl.dataset.sbWant === want) return;
  imgEl.dataset.sbWant = want;
  if (want === fallbackSrc) { imgEl.onerror = null; imgEl.src = fallbackSrc; return; }
  imgEl.onerror = function () {
    imgEl.onerror = null;
    _sbMissingImgs[primarySrc] = true;
    imgEl.dataset.sbWant = fallbackSrc;
    imgEl.src = fallbackSrc;
  };
  imgEl.src = primarySrc;
}

/* Top-bar art per theme: MCT (data-theme-name="mct", rendered as data-theme="playoffs") has its own bar; everything else uses the M8 bar. */
function sbIsMct() { return document.documentElement.getAttribute('data-theme-name') === 'mct'; }
/* M8 bar (guide M8_Ingame_Overlay_Guide.jpg). Every theme that isn't MCT renders it. */
var SB_M8 = !sbIsMct();
/* Big cropped team logos on the M8 bar: <TRI>.webp; a team without one falls back to its normal logo. */
var SB_CROP_DIR = '/assets/overlay/M8/Ingame/M8 Ingame/Swiss Stage Cropped Team Logo/';
function sbSetLogo(box, tri) {
  var img = box && box.querySelector('.sb-logo-img');
  if (!img || !tri || img.dataset.team === tri) return;
  img.dataset.team = tri;
  img.style.display = 'none';
  img.dataset.crop = SB_M8 ? '1' : '';
  img.classList.remove('sb-logo-plain');
  img.src = SB_M8 ? SB_CROP_DIR + tri + '.webp' : '/assets/team/logos/' + tri + '.png';
}
/* true = a fallback load was started */
function sbLogoFallback(img) {
  if (!img.dataset.crop) return false;
  img.dataset.crop = '';
  img.classList.add('sb-logo-plain');
  img.src = '/assets/team/logos/' + img.dataset.team + '.png';
  return true;
}
function sbTopbarSrc() {
  return sbIsMct()
    ? '/assets/overlay/M8/Ingame/mct_topbar.png'
    : '/assets/overlay/M8/Ingame/m8_topbar.png';
}

(function buildScoreboard() {
  var overlay = document.createElement('div');
  overlay.id = 'scoreboard-overlay';

  /* [FEATURE: stolen-gold] — attached as the scoreboard's own first
     child (behind scoreboard-bg and every other scoreboard element, and
     ahead of nothing) so it slides in/out together with the scoreboard's
     own sb-on transform instead of living as a separate top-level layer.
     The div itself is static markup elsewhere in ingame.html (see
     overlay-stolengold.js) — moved here, not recreated, so its ids and
     the listeners already wired to them keep working unchanged. */
  var sgOverlay = document.getElementById('stolengold-overlay');
  if (sgOverlay) overlay.appendChild(sgOverlay);

  var bg = document.createElement('img');
  bg.id  = 'scoreboard-bg';
  bg.src = sbTopbarSrc();
  bg.alt = '';
  overlay.appendChild(bg);

  var gt = document.createElement('div');
  gt.id          = 'scoreboard-gametime';
  gt.textContent = '00:00';
  overlay.appendChild(gt);

  var k1 = document.createElement('div');
  k1.id = 'scoreboard-kills-c1';
  var k1v = document.createElement('span'); k1v.className = 'sb-kval'; k1v.textContent = '0';
  k1.appendChild(k1v);
  overlay.appendChild(k1);

  var k2 = document.createElement('div');
  k2.id = 'scoreboard-kills-c2';
  var k2v = document.createElement('span'); k2v.className = 'sb-kval'; k2v.textContent = '0';
  k2.appendChild(k2v);
  overlay.appendChild(k2);

  var t1 = document.createElement('div');
  t1.id          = 'scoreboard-tricode-c1';
  t1.textContent = '';
  overlay.appendChild(t1);

  var t2 = document.createElement('div');
  t2.id          = 'scoreboard-tricode-c2';
  t2.textContent = '';
  overlay.appendChild(t2);

  var n1 = document.createElement('div');
  n1.id = 'scoreboard-name-c1';
  overlay.appendChild(n1);
  var n2 = document.createElement('div');
  n2.id = 'scoreboard-name-c2';
  overlay.appendChild(n2);

  var g1 = document.createElement('div');
  g1.id          = 'scoreboard-gold-c1';
  g1.textContent = '';
  overlay.appendChild(g1);

  var g2 = document.createElement('div');
  g2.id          = 'scoreboard-gold-c2';
  g2.textContent = '';
  overlay.appendChild(g2);

  var tw1 = document.createElement('div');
  tw1.id          = 'scoreboard-tower-c1';
  tw1.textContent = '0';
  overlay.appendChild(tw1);

  var lo1 = document.createElement('div');
  lo1.id          = 'scoreboard-lord-c1';
  lo1.textContent = '0';
  overlay.appendChild(lo1);

  var tu1 = document.createElement('div');
  tu1.id          = 'scoreboard-turtle-c1';
  tu1.textContent = '0';
  overlay.appendChild(tu1);

  var tw2 = document.createElement('div');
  tw2.id          = 'scoreboard-tower-c2';
  tw2.textContent = '0';
  overlay.appendChild(tw2);

  var lo2 = document.createElement('div');
  lo2.id          = 'scoreboard-lord-c2';
  lo2.textContent = '0';
  overlay.appendChild(lo2);

  var tu2 = document.createElement('div');
  tu2.id          = 'scoreboard-turtle-c2';
  tu2.textContent = '0';
  overlay.appendChild(tu2);

  /* Icon + amount span, not plain text — see sbUpdateGoldLead below,
     which only ever writes to the .sb-goldlead-amount span so the icon
     (ingameitemgold.png) survives every update instead of being wiped by
     a textContent overwrite. */
  function buildGoldLeadEl(id) {
    var el = document.createElement('div');
    el.id = id;
    var icon = document.createElement('img');
    icon.className = 'sb-goldlead-icon';
    icon.src = sbIsMct() ? '/assets/overlay/M8/Ingame/mct_goldicon.png' : 'assets/overlay/ingame/ingameitemgold.png';
    icon.alt = '';
    var amount = document.createElement('span');
    amount.className = 'sb-goldlead-amount';
    el.appendChild(icon);
    el.appendChild(amount);
    return el;
  }
  var gl1 = buildGoldLeadEl('sb-goldlead-c1');
  overlay.appendChild(gl1);

  var gl2 = buildGoldLeadEl('sb-goldlead-c2');
  overlay.appendChild(gl2);

  var ms1 = document.createElement('div');
  ms1.id = 'sb-score-c1';
  overlay.appendChild(ms1);

  var ms2 = document.createElement('div');
  ms2.id = 'sb-score-c2';
  overlay.appendChild(ms2);

  /* Match info box — regular season / week-day / match-game, pulled from
     the match board (/match/state), sits just left of the sponsor loop. */
  var mi = document.createElement('div');
  mi.id = 'sb-matchinfo';
  var miLabel = document.createElement('div');
  miLabel.id = 'sb-mi-label';
  miLabel.textContent = 'REGULAR SEASON';
  var miTitle = document.createElement('img');
  miTitle.id = 'sb-mi-title';
  miTitle.alt = '';
  if (sbIsMct()) miTitle.src = '/assets/overlay/M8/Ingame/mct_logo.png';
  var miWeek = document.createElement('div');
  miWeek.id = 'sb-mi-week';
  var miMatch = document.createElement('div');
  miMatch.id = 'sb-mi-match';
  mi.appendChild(miLabel);
  mi.appendChild(miTitle);
  mi.appendChild(miWeek);
  mi.appendChild(miMatch);
  overlay.appendChild(mi);

  /* Patch + casters — transparent, sit directly on the scoreboard art.
     Patch comes from the match board; casters render as
     "<mic icon> CASTER1 | CASTER2 | CASTER3". */
  var miPatch = document.createElement('div');
  miPatch.id = 'sb-mi-patch';
  miPatch.innerHTML = '<span class="sb-mi-patch-text"></span>';
  overlay.appendChild(miPatch);

  var miCasters = document.createElement('div');
  miCasters.id = 'sb-mi-casters';
  miCasters.innerHTML = '<svg class="sb-mi-mic" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" fill="currentColor">' +
    '<path d="M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3z"/>' +
    '<path d="M19 11a1 1 0 0 0-2 0 5 5 0 0 1-10 0 1 1 0 0 0-2 0 7 7 0 0 0 6 6.92V20H9a1 1 0 0 0 0 2h6a1 1 0 0 0 0-2h-2v-2.08A7 7 0 0 0 19 11z"/>' +
    '</svg><span class="sb-mi-casters-text"></span>';
  overlay.appendChild(miCasters);
  /* M8: an EMPTY gold plate, always shown (MAIN and REBROADCAST); others overlay the caster names on it, so no text / mic is drawn. MCT: caster names only in REBROADCAST. */
  if (!SB_M8) miCasters.style.display = 'none';
  /* re-read every 5 s so a mode switch applies without reloading the browser source (both ways) */
  if (!SB_M8) (function sbServerMode() {
    fetch('/api/server-mode', { cache: 'no-store' }).then(function (r) { return r.json(); })
      .then(function (d) { miCasters.style.display = (d && d.mode === 'REBROADCAST') ? '' : 'none'; }).catch(function () {});
    setTimeout(sbServerMode, 5000);
  })();

  /* Map box — background art + logo + map name, pulled from the match
     board (/match/state). Map name shrinks to fit via sbFitText since
     "Expanding Rivers" runs much longer than "Flying Cloud". */
  var mapBox = document.createElement('div');
  mapBox.id = 'sb-map';
  var mapLogo = document.createElement('div');
  mapLogo.id = 'sb-map-logo';
  var mapLogoImg = document.createElement('img');
  mapLogoImg.id  = 'sb-map-logo-img';
  mapLogoImg.alt = '';
  mapLogo.appendChild(mapLogoImg);
  var mapName = document.createElement('div');
  mapName.id = 'sb-map-name';
  mapName.innerHTML = '<span class="sb-map-name-text"></span>';
  mapBox.appendChild(mapLogo);
  mapBox.appendChild(mapName);
  overlay.appendChild(mapBox);

  var sbSponBox = document.createElement('div');
  sbSponBox.id = 'sb-sponsor-loop';
  var sbSponImg = document.createElement('img');
  sbSponImg.id  = 'sb-sponsor-img';
  sbSponBox.appendChild(sbSponImg);
  overlay.appendChild(sbSponBox);

  /* Team logo containers — fallback circle shown until img loads */
  var logo1 = document.createElement('div');
  logo1.id = 'sb-logo-c1';
  var logo1fb = document.createElement('div'); logo1fb.className = 'sb-logo-fallback';
  var logo1img = document.createElement('img'); logo1img.className = 'sb-logo-img'; logo1img.alt = '';
  logo1img.style.display = 'none';
  logo1img.onload  = function() { this.style.display = 'block'; logo1fb.style.display = 'none'; };
  logo1img.onerror = function() { if (sbLogoFallback(this)) return; this.style.display = 'none';  logo1fb.style.display = ''; };
  logo1.appendChild(logo1fb); logo1.appendChild(logo1img);
  overlay.appendChild(logo1);

  var logo2 = document.createElement('div');
  logo2.id = 'sb-logo-c2';
  var logo2fb = document.createElement('div'); logo2fb.className = 'sb-logo-fallback';
  var logo2img = document.createElement('img'); logo2img.className = 'sb-logo-img'; logo2img.alt = '';
  logo2img.style.display = 'none';
  logo2img.onload  = function() { this.style.display = 'block'; logo2fb.style.display = 'none'; };
  logo2img.onerror = function() { if (sbLogoFallback(this)) return; this.style.display = 'none';  logo2fb.style.display = ''; };
  logo2.appendChild(logo2fb); logo2.appendChild(logo2img);
  overlay.appendChild(logo2);

  if (SB_M8) {
    /* logos + their shade sit right on the bar, under every text */
    var after = bg.nextSibling;
    [logo1, logo2].forEach(function (l, i) {
      var shade = document.createElement('img');
      shade.className = 'sb-logo-shade c' + (i + 1); shade.alt = '';
      shade.src = '/assets/overlay/M8/Ingame/m8_logoshade.png';
      overlay.insertBefore(l, after); overlay.insertBefore(shade, after);
    });
    /* ranking line under each tricode (Roster tab -> team -> Ranking; blank = nothing) */
    ['sb-rank-c1', 'sb-rank-c2'].forEach(function (id) { var r = document.createElement('div'); r.id = id; overlay.appendChild(r); });
    /* "TURTLE ALIVE" / "LORD ALIVE" (only while that objective is on the map; see sbAlive) */
    var la = document.createElement('div'); la.id = 'sb-lordalive';
    la.innerHTML = '<img class="sb-al-turtle" src="/assets/overlay/M8/Ingame/m8_turtleicon.png" alt=""><img class="sb-al-lord" src="/assets/overlay/M8/Ingame/m8_lordicon.png" alt=""><span></span>';
    overlay.appendChild(la);
  }

  /* Insert as first child of scene — always behind every other feature */
  var scene = document.getElementById('scene');
  scene.insertBefore(overlay, scene.firstChild);
})();

/* ── Scoreboard show/hide with animation (slide only, no fade) ── */
function sbHandleToggle(shown) {
  var el = document.getElementById('scoreboard-overlay');
  if (!el) return;
  if (shown) {
    el.style.transition = 'transform 0.5s ease-out';
    el.classList.add('sb-on');
  } else {
    el.style.transition = 'transform 0.35s ease-in';
    el.classList.remove('sb-on');
  }
}

/* Apply real server-side shown/hidden state on load, so a (re)loaded
   overlay restores instead of guessing (see checkOverlays.scoreboard). */
fetch('/overlay/check-overlays').then(function(r) { return r.json(); }).then(function(d) {
  sbHandleToggle(!(d && d.scoreboard === false));
}).catch(function() { sbHandleToggle(true); });

function formatGold(g) {
  if (g < 1000) return String(g);
  if (SB_M8 && g >= 99950) return Math.round(g / 1000) + 'K';   /* 6 characters would run into the separator */
  return (g / 1000).toFixed(1) + 'K';
}

/* ── Local timer (smooth game clock) ──
   The feed's game_time is whole seconds and arrives in bursts (upstream is polled ~1/s, plus network jitter), so showing it
   raw makes the clock stutter / skip. Instead a local clock free-runs and the feed only STEERS it:
   - the feed's second N means the true time is somewhere in N..N+1, so on every feed change we aim the local clock at N+0.5;
   - if the clock is within 1.6s of that target it is slewed gently (10% per change) — no visible jump;
   - beyond that (seek / reconnect / long stall) it snaps;
   - it only freezes when the feed has been unchanged for > 2.5 s of REAL time (game paused). Counting polls instead (the old
     rule) froze it every second at a 150ms refresh rate, then re-snapped on every feed tick — that was the skipping. */
var _sb = {
  running:    false,
  startMs:    0,       // Date.now() at the last reference point
  offsetSec:  0,       // clock value at that reference point
  frozenSec:  0,       // display value when paused / not started
  prevApi:    -1,      // last seen api game_time
  lastChange: 0,       // Date.now() when the api value last changed
  STALL_MS:   2500,    // feed unchanged this long (real time) = game paused
  SNAP_S:     1.6,     // clock further than this from the feed's target = snap
  SLEW:       0.1,     // otherwise correct this fraction of the error per feed change
};

function _sbNow() {
  if (!_sb.running) return _sb.frozenSec;
  return _sb.offsetSec + (Date.now() - _sb.startMs) / 1000;
}

function _sbSetAt(sec) {
  _sb.offsetSec = sec;
  _sb.startMs   = Date.now();
}

/* 100ms tick — only redraws when the displayed second changes */
var _sbLastSec = -1;
setInterval(function() {
  var sec = Math.floor(_sbNow());
  if (sec < 0) sec = 0;
  if (sec === _sbLastSec) return;
  _sbLastSec = sec;
  var el = document.getElementById('scoreboard-gametime');
  if (el) el.textContent = formatTime(sec);
}, 100);

registerPollHandler(function(data) {
  var k1 = document.getElementById('scoreboard-kills-c1');
  var k2 = document.getElementById('scoreboard-kills-c2');

  var apiSec = data.game_time || 0;

  var nowMs = Date.now();
  if (apiSec === 0) {
    /* Game not started / ended — reset */
    _sb.running = false; _sb.frozenSec = 0; _sb.prevApi = -1;
  } else if (apiSec !== _sb.prevApi) {
    /* Feed moved to a new second */
    _sb.lastChange = nowMs;
    var target = apiSec + 0.5;
    if (!_sb.running || _sb.prevApi < 0) {
      _sbSetAt(target); _sb.running = true;                      /* first reading, or resume from pause */
    } else {
      var cur = _sbNow(), err = target - cur;
      _sbSetAt(Math.abs(err) > _sb.SNAP_S ? target : cur + err * _sb.SLEW);
    }
    _sb.prevApi = apiSec; _sb.frozenSec = apiSec;
  } else if (_sb.running && nowMs - _sb.lastChange > _sb.STALL_MS) {
    /* Feed stuck for real: game paused — hold the feed's value */
    _sb.frozenSec = apiSec; _sb.running = false;
  }

  var camps = data.camp_list || [];
  var c1 = camps.find(function(c) { return c.campid === 1; });
  var c2 = camps.find(function(c) { return c.campid === 2; });

  sbUpdateKill('scoreboard-kills-c1', c1 ? (c1.score != null ? c1.score : 0) : 0);
  sbUpdateKill('scoreboard-kills-c2', c2 ? (c2.score != null ? c2.score : 0) : 0);

  var t1 = document.getElementById('scoreboard-tricode-c1');
  var t2 = document.getElementById('scoreboard-tricode-c2');
  if (t1 && c1) {
    var name1 = c1.team_simple_name || '';
    if (name1) t1.textContent = name1.toUpperCase();
    t1.style.color = '';
  }
  if (t2 && c2) {
    var name2 = c2.team_simple_name || '';
    if (name2) t2.textContent = name2.toUpperCase();
    t2.style.color = '';
  }

  /* M8 top bar: the big gold text is the tricode */
  [[c1, 'scoreboard-name-c1'], [c2, 'scoreboard-name-c2']].forEach(function(x) {
    var el = document.getElementById(x[1]);
    if (!el || !x[0]) return;
    var nm = String((SB_M8 ? x[0].team_simple_name : '') || x[0].team_name || x[0].team_simple_name || '').toUpperCase();
    sbFitTeamName(el, nm);
  });

  /* Team logos — only reload when team name changes */
  [[c1, 'c1'], [c2, 'c2']].forEach(function (x) {
    var tri = x[0] ? (x[0].team_simple_name || '').toUpperCase() : '';
    sbSetLogo(document.getElementById('sb-logo-' + x[1]), tri);
    var rk = document.getElementById('sb-rank-' + x[1]);
    if (rk) { var rt = _sbRanks[tri] || ''; if (rk.textContent !== rt) rk.textContent = rt; }
  });
  if (SB_M8) sbAliveFeed(data, c1, c2);

  var tw1 = document.getElementById('scoreboard-tower-c1');
  var lo1 = document.getElementById('scoreboard-lord-c1');
  var tu1 = document.getElementById('scoreboard-turtle-c1');
  var tw1 = document.getElementById('scoreboard-tower-c1');
  var lo1 = document.getElementById('scoreboard-lord-c1');
  var tu1 = document.getElementById('scoreboard-turtle-c1');
  var tw2 = document.getElementById('scoreboard-tower-c2');
  var lo2 = document.getElementById('scoreboard-lord-c2');
  var tu2 = document.getElementById('scoreboard-turtle-c2');
  if (c1) {
    if (tw1) tw1.textContent = c1.kill_tower    != null ? c1.kill_tower    : 0;
    if (lo1) lo1.textContent = c1.kill_lord     != null ? c1.kill_lord     : 0;
    if (tu1) tu1.textContent = c1.kill_tortoise != null ? c1.kill_tortoise : 0;
  }
  if (c2) {
    if (tw2) tw2.textContent = c2.kill_tower    != null ? c2.kill_tower    : 0;
    if (lo2) lo2.textContent = c2.kill_lord     != null ? c2.kill_lord     : 0;
    if (tu2) tu2.textContent = c2.kill_tortoise != null ? c2.kill_tortoise : 0;
  }

  var g1 = document.getElementById('scoreboard-gold-c1');
  var g2 = document.getElementById('scoreboard-gold-c2');
  var total1 = 0, total2 = 0;
  if (c1) { for (var s = 1; s <= 5; s++) { var seat = c1['seat_' + s]; if (seat) total1 += seat.gold || 0; } }
  if (c2) { for (var s = 1; s <= 5; s++) { var seat = c2['seat_' + s]; if (seat) total2 += seat.gold || 0; } }
  if (g1) g1.textContent = c1 ? formatGold(total1) : '';
  if (g2) g2.textContent = c2 ? formatGold(total2) : '';
  sbUpdateGoldLead(total1, total2);
});

/* ── TURTLE ALIVE / LORD ALIVE (M8, #sb-lordalive) ──
   Same game rules as overlay-objectivespawn.js, but tracked here per battle, so a new game on a page that was never reloaded starts clean.
   Turtle: its timer ran down to 0 (or the page loaded during 2:00-6:00 with the timer at 0) until it is killed or its timer starts again;
   killed after 6:00, or 8:00 reached = gone for the match. A kill clears it at once, before the feed restarts the timer.
   Lord: first one 120 s after a 6:00-8:00 turtle kill, else at 8:05; from then on up whenever lord_left_time is 0.
   While a "SPAWNED" card is on air (also from the dashboard's test trigger) the label follows that card. */
var _sbAl = { id: null, turtle: false, lord: false, shown: null };
function sbAliveFeed(data, c1, c2) {
  var s = _sbAl, t = data.game_time || 0, left = data.tortoise_left_time;
  var kills = ((c1 && c1.kill_tortoise) || 0) + ((c2 && c2.kill_tortoise) || 0);
  if (s.id !== data.battleid || !t || t < s.t - 5) {       /* new game (or the clock jumped back): forget everything */
    s.id = data.battleid; s.left = s.kills = null; s.turtle = s.wait = s.gone = false; s.lordAt = null;
    if (t >= 480) { s.gone = true; s.lordAt = 0; }         /* loaded after the turtle -> Lord change: trust lord_left_time */
  }
  s.t = t;
  if (s.kills != null && kills > s.kills) {
    s.turtle = false; s.wait = true;
    if (t > 360 && !s.gone) { s.gone = true; s.lordAt = t + 120; }
  }
  s.kills = kills;
  if (t >= 480 && !s.gone) { s.gone = true; s.lordAt = 485; }
  if (typeof left === 'number') {
    if (left > 0) s.turtle = s.wait = false;
    else if (!s.wait && t && (s.left > 0 || (t >= 120 && t <= 360))) s.turtle = true;
    s.left = left;
  }
  if (s.gone) s.turtle = false;
  s.lord = s.lordAt != null && t >= s.lordAt && t > 0 && data.lord_left_time === 0;
  sbAliveDraw();
}
function sbAliveDraw() {
  var la = document.getElementById('sb-lordalive'); if (!la) return;
  var card = typeof obsCur !== 'undefined' ? obsCur : null, k = card || (_sbAl.lord ? 'lord' : _sbAl.turtle ? 'turtle' : null);
  if (k === _sbAl.shown) return;
  _sbAl.shown = k;
  if (k) { la.classList.toggle('turtle', k === 'turtle'); la.querySelector('span').textContent = k === 'turtle' ? 'TURTLE ALIVE' : 'LORD ALIVE'; }
  la.classList.toggle('on', !!k);
}
if (SB_M8) setInterval(sbAliveDraw, 200);

/* ── Ranking line per tricode (M8) — roster "rank" field, re-read every 30 s ── */
var _sbRanks = {};
function sbLoadRanks() {
  fetch('/api/roster', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) {
    var m = {}, t = (d && d.teams) || {};
    Object.keys(t).forEach(function (id) { if (t[id].tag) m[String(t[id].tag).toUpperCase()] = t[id].rank || ''; });
    _sbRanks = m;
  }).catch(function () {});
}
if (SB_M8) { sbLoadRanks(); setInterval(sbLoadRanks, 30000); }

/* ── Kill score flip animation ── */
var _sbKillVals = {};

function sbUpdateKill(id, newVal) {
  newVal = String(newVal);
  if (_sbKillVals[id] === newVal) return;
  _sbKillVals[id] = newVal;

  var container = document.getElementById(id);
  if (!container) return;

  /* purge any stale spans left over from backgrounded-tab missed animationends */
  var all = container.querySelectorAll('.sb-kval');
  var current = all[all.length - 1] || null;
  for (var i = 0; i < all.length - 1; i++) {
    if (all[i].parentNode) all[i].parentNode.removeChild(all[i]);
  }
  if (!current) return;

  /* entering digit — behind the exiting one */
  var next = document.createElement('span');
  next.className = 'sb-kval';
  next.style.zIndex = '1';
  next.style.animation = 'sb-k-in 0.3s cubic-bezier(0.4, 0, 0.2, 1) forwards';
  next.textContent = newVal;
  container.appendChild(next);

  /* exiting digit — stays on top while it falls */
  current.style.zIndex = '2';
  current.style.animation = 'sb-k-out 0.3s cubic-bezier(0.4, 0, 0.2, 1) forwards';
  var removed = false;
  function removeOld() {
    if (removed) return;
    removed = true;
    if (current.parentNode) current.parentNode.removeChild(current);
  }
  current.addEventListener('animationend', removeOld, { once: true });
  setTimeout(removeOld, 400);
}

/* ── Gold lead indicator ── */
var _glSide = null;

function sbUpdateGoldLead(total1, total2) {
  var el1 = document.getElementById('sb-goldlead-c1');
  var el2 = document.getElementById('sb-goldlead-c2');
  if (!el1 || !el2) return;
  var amt1 = el1.querySelector('.sb-goldlead-amount');
  var amt2 = el2.querySelector('.sb-goldlead-amount');

  var diff    = total1 - total2;
  var newSide = diff > 0 ? 'c1' : diff < 0 ? 'c2' : null;
  var amount  = '+' + formatGold(Math.abs(diff));

  if (newSide === null) {
    var hideSide = _glSide;
    _glSide = null;
    if (hideSide) {
      var hideEl = hideSide === 'c1' ? el1 : el2;
      hideEl.style.animation = 'sb-gl-out-' + hideSide + ' 0.3s ease-in forwards';
    }
    return;
  }

  var newEl  = newSide === 'c1' ? el1  : el2;
  var newAmt = newSide === 'c1' ? amt1 : amt2;

  if (newSide === _glSide) {
    if (newAmt) newAmt.textContent = amount;
    return;
  }

  var oldSide = _glSide;
  var oldEl   = oldSide === 'c1' ? el1 : oldSide === 'c2' ? el2 : null;
  _glSide = newSide;

  if (oldEl) {
    oldEl.style.animation = 'sb-gl-out-' + oldSide + ' 0.3s ease-in forwards';
    setTimeout(function() {
      oldEl.style.animation = 'none';
      if (newAmt) newAmt.textContent = amount;
      newEl.style.animation = 'sb-gl-in-' + newSide + ' 0.4s ease-out forwards';
    }, 320);
  } else {
    if (newAmt) newAmt.textContent = amount;
    newEl.style.animation = 'sb-gl-in-' + newSide + ' 0.4s ease-out forwards';
  }
}

/* ── Shrink-to-fit text (binary search font-size) — used by the
   patch/casters boxes below since their content length varies a lot. ── */
/* Team name box (#scoreboard-name-c1/c2): the box width is the container (CSS / Edit tab); the name auto-shrinks (down to 9px) to stay inside it. */
/* Re-checked on every poll (cheap: one scrollWidth read): the name must always fit the box minus a small safety margin. A one-shot fit measured the fallback font
   before Panchang loaded, so the name came out too wide and got cropped by the box. A font load or a changed text / box width restarts from the full size. */
var sbNameFontEpoch = 0;
if (document.fonts) { document.fonts.addEventListener && document.fonts.addEventListener('loadingdone', function() { sbNameFontEpoch++; }); document.fonts.ready.then(function() { sbNameFontEpoch++; }); }
/* content width of the text itself (scrollWidth is never below the box width, so it cannot tell "fits with room to spare" from "fits exactly") */
function sbTextW(el) { var r = document.createRange(); r.selectNodeContents(el); return r.getBoundingClientRect().width; }
function sbFitTeamName(el, nm) {
  var key = nm + '|' + el.clientWidth + '|' + sbNameFontEpoch;
  var W = el.clientWidth - 8;   /* safety margin so the last letter is never clipped by the box */
  if (el.dataset.fitKey !== key) {
    el.dataset.fitKey = key;
    if (el.textContent !== nm) el.textContent = nm;
    el.style.removeProperty('font-size');
  }
  if (!W || sbTextW(el) <= W) return;
  var hi = parseFloat(getComputedStyle(el).fontSize) || 25, lo = 9;
  while (hi - lo > 0.25) {
    var mid = (lo + hi) / 2;
    el.style.setProperty('font-size', mid + 'px', 'important');
    if (sbTextW(el) <= W) lo = mid; else hi = mid;
  }
  el.style.setProperty('font-size', lo + 'px', 'important');   /* !important: a saved Edit-tab font-size is injected !important and would beat a plain inline size */
}
function sbFitText(el, maxWidth, maxPx) {
  maxPx = maxPx || 13;
  el.style.fontSize = maxPx + 'px';
  if (SB_M8) el.style.transform = '';
  if (el.scrollWidth <= maxWidth) return;
  var lo = SB_M8 ? 8 : 6, hi = maxPx;
  while (hi - lo > 0.5) {
    var mid = (lo + hi) / 2;
    el.style.fontSize = mid + 'px';
    if (el.scrollWidth <= maxWidth) lo = mid; else hi = mid;
  }
  el.style.fontSize = lo + 'px';
  /* M8: never below 8px — squeeze the rest sideways instead of running out of the box */
  if (SB_M8 && el.scrollWidth > maxWidth) el.style.transform = 'scaleX(' + (maxWidth / el.scrollWidth) + ')';
}

/* Playoffs match-title line (#sb-mi-week): one line up to 38px; if it won't
   fit the 168px room, wrap to at most 2 lines and shrink to fit. */
function sbFitStage(el) {
  var W = 150;
  el.style.whiteSpace = 'nowrap';
  el.style.fontSize = '17px';
  if (el.scrollWidth <= W) return;
  el.style.whiteSpace = 'normal';
  for (var size = 16; size >= 9; size--) {
    el.style.fontSize = size + 'px';
    if (el.scrollWidth <= W && el.scrollHeight <= size * 2.2) return;
  }
}

/* M8 stage title: two lines (one word group each), Panchang squeezed to 70% like the PSD; a long stage shrinks as a whole. */
function sbM8Stage(el, stage) {
  var w = stage.split(/\s+/).filter(Boolean), best = [stage], bl = 1e9;
  for (var i = 1; i < w.length; i++) { var a = w.slice(0, i).join(' '), b = w.slice(i).join(' '), L = Math.max(a.length, b.length); if (L < bl) { bl = L; best = [a, b]; } }
  var key = best.join('|') + '|' + sbNameFontEpoch;
  if (el.dataset.stg === key) return;
  el.dataset.stg = key;
  el.textContent = ''; el.style.fontSize = '';
  var max = 0;
  best.forEach(function (t) {
    var line = document.createElement('div'); line.className = 'sb-stg';
    var s = document.createElement('span'); s.textContent = t; line.appendChild(s); el.appendChild(line);
    max = Math.max(max, sbTextW(s));
  });
  if (max > 160) el.style.fontSize = (33 * 160 / max) + 'px';
}
function sbM8Match(el, text) {
  var key = text + '|' + sbNameFontEpoch;
  if (el.dataset.txt === key) return;
  el.dataset.txt = key;
  el.innerHTML = '<span></span>'; el.firstChild.textContent = text;
  var w = sbTextW(el.firstChild);
  if (w > 165) el.firstChild.style.transform = 'scaleX(' + (0.7 * 165 / w) + ')';
}

/* Patch/caster box text-fit budget — NOT a plain CSS font-size, because
   sbFitText() above sets an inline font-size on the text span every poll
   tick, and an inline style always beats an inherited value no matter how
   the inherited value was set (even via !important on the box), so a
   blanket CSS override on #sb-mi-patch/#sb-mi-casters would never actually
   reach .sb-mi-patch-text/.sb-mi-casters-text. Same reasoning as
   .sidecheck-name's SIDECHECK_NAME_FONT_CEILING (see dashboard.html) — the
   Edit tab's saved fontSize/width become the ceiling sbFitText starts
   from, not a fixed size, so it can still shrink further for long
   strings instead of overflowing. The width offsets below (20/38px)
   reproduce the original hardcoded 113/241 maxWidth values exactly at the
   default 133/279 box widths, then scale proportionally from there. */
var SB_MI_WIDTH_OFFSET = { patch: 10, casters: 12 };
var SB_MI_FIT_CONFIG = {
  patch:   { maxWidth: SB_M8 ? 111 : 98,  maxPx: SB_M8 ? 10 : 11 },
  casters: { maxWidth: 170, maxPx: 11 },
};
function sbMiTextBudget(which, containerWidth) {
  return Math.max(10, containerWidth - (SB_MI_WIDTH_OFFSET[which] || 0));
}
function sbRefitMi() {
  var miPatchTxt   = document.querySelector('#sb-mi-patch .sb-mi-patch-text');
  var miCastersTxt = document.querySelector('#sb-mi-casters .sb-mi-casters-text');
  if (miPatchTxt)   sbFitText(miPatchTxt,   SB_MI_FIT_CONFIG.patch.maxWidth,   SB_MI_FIT_CONFIG.patch.maxPx);
  if (miCastersTxt) sbFitText(miCastersTxt, SB_MI_FIT_CONFIG.casters.maxWidth, SB_MI_FIT_CONFIG.casters.maxPx);
}
/* Called from the Edit tab (dashboard.html's applyToEditIframe, cross-
   frame) and from loadSbOverrides below (real page load) whenever the
   saved width/fontSize for one of these two boxes changes. */
window.sbSetMiFit = function(which, opts) {
  var cfg = SB_MI_FIT_CONFIG[which];
  if (!cfg || !opts) return;
  if (opts.width    !== undefined) cfg.maxWidth = sbMiTextBudget(which, opts.width);
  if (opts.fontSize !== undefined) cfg.maxPx    = opts.fontSize;
  sbRefitMi();
};

/* ── Match score bars ── */
function sbRenderBars(container, total, scored, fromRight) {
  container.innerHTML = '';
  for (var i = 0; i < total; i++) {
    var bar = document.createElement('img');
    bar.className = 'sb-score-bar';
    bar.alt = '';
    /* M8 art fills from the OUTER edge inwards (empty pill nearest the logo-less centre) */
    var filled = fromRight ? (i < scored) : (i >= total - scored);
    if (sbIsMct()) filled = !fromRight ? (i < scored) : (i >= total - scored);   /* MCT fills from the centre outwards */
    if (filled) bar.classList.add('filled');
    bar.src = sbIsMct()
      ? '/assets/overlay/M8/Ingame/mct_score' + (filled ? 'YES' : 'NO') + '.png'
      : '/assets/overlay/M8/Ingame/m8_pip' + (filled ? 'YES' : 'EMPTY') + '.png';
    container.appendChild(bar);
  }
}

/* Shared with registerPollHandler below — #scoreboard-tricode-c1/c2's
   textContent is set from the live game-data poll (masterPoll), not from
   /match/state, but the gold-vs-white color decision comes from
   /match/state's matchType. Keeping it on a module-level flag (updated
   here every 3s) lets the poll handler apply the right color whenever it
   (re)writes the tricode text, without itself needing to know matchType. */
var sbIsEnduring = false;

function sbPollMatchState() {
  fetch('/match/state', { cache: 'no-store' })
    .then(function(r) { return r.json(); })
    .then(function(s) {
      var maxWins = Math.ceil(parseInt((s.series || 'BO3').replace('BO', '')) / 2);
      var home    = s.home || s.teamA;
      var away    = s.away || s.teamB;
      var swapped = s.swapped !== undefined ? s.swapped : (s.blueTeam === 'B');
      var c1Team  = swapped ? away : home;
      var c2Team  = swapped ? home : away;
      sbRenderBars(document.getElementById('sb-score-c1'), maxWins, c1Team.score, true);
      sbRenderBars(document.getElementById('sb-score-c2'), maxWins, c2Team.score, false);

      var miLabelEl = document.getElementById('sb-mi-label');
      var miWeek  = document.getElementById('sb-mi-week');
      var miMatch = document.getElementById('sb-mi-match');
      /* Title line: the current match's stage from the Match Board. M8 sets every stage as
         a two-line silver title (sbM8Stage). */
      var stage  = String(s.stage || 'Wild Card').toUpperCase();
      var isWild = !SB_M8 && /WILD\s*CARD/.test(stage);
      var miTitleEl = document.getElementById('sb-mi-title');
      if (miTitleEl) miTitleEl.classList.toggle('on', isWild);
      if (miWeek && SB_M8) sbM8Stage(miWeek, stage);
      else if (miWeek) {
        miWeek.classList.toggle('hide', isWild);
        if (!isWild) {
          miWeek.textContent = stage || ('WEEK ' + (s.week != null ? s.week : 1) + ' - DAY ' + (s.day != null ? s.day : 1));
          sbFitStage(miWeek);
        }
      }
      var miMatchText = matchLabelFor(s.match != null ? s.match : 1, s) + ' GAME ' + (s.game  != null ? s.game  : 1);
      if (miMatch && SB_M8) sbM8Match(miMatch, miMatchText.toUpperCase());
      else if (miMatch) miMatch.textContent = miMatchText;

      /* maxWidth/maxPx come from SB_MI_FIT_CONFIG (see sbFitText above) —
         driven by the saved Patch Box/Caster Box width+fontSize, not
         hardcoded, so an Edit-tab resize actually changes what fits. */
      var miPatchTxt   = document.querySelector('#sb-mi-patch .sb-mi-patch-text');
      var miCastersTxt = document.querySelector('#sb-mi-casters .sb-mi-casters-text');
      if (miPatchTxt) {
        miPatchTxt.textContent = s.patch || '';
        sbFitText(miPatchTxt, SB_MI_FIT_CONFIG.patch.maxWidth, SB_MI_FIT_CONFIG.patch.maxPx);
      }
      if (miCastersTxt) {
        miCastersTxt.textContent = (s.casters || []).filter(Boolean).join(' | ').toUpperCase();
        sbFitText(miCastersTxt, SB_MI_FIT_CONFIG.casters.maxWidth, SB_MI_FIT_CONFIG.casters.maxPx);
      }

      // 'NONE' is an explicit Match Board dropdown choice (match-
      // dashboard.html's #map-select) meaning "no map configured" —
      // checked before the 'Broken Walls' fallback below, which exists
      // only for "field not set yet", not "deliberately cleared".
      // Applies under every theme.
      var mapBoxEl = document.getElementById('sb-map');
      if (s.map === 'NONE') {
        if (mapBoxEl) mapBoxEl.style.display = 'none';
      } else {
        if (mapBoxEl) mapBoxEl.style.display = '';
        var mapVal     = s.map || 'Flying Cloud';
        var mapNameTxt = document.querySelector('#sb-map-name .sb-map-name-text');
        var mapLogoImg = document.getElementById('sb-map-logo-img');
        if (mapNameTxt) {
          mapNameTxt.textContent = mapVal.toUpperCase();
          sbFitText(mapNameTxt, 92, SB_M8 ? 10.2 : 11);
        }
        if (mapLogoImg && mapLogoImg.dataset.map !== mapVal) {
          mapLogoImg.dataset.map = mapVal;
          mapLogoImg.src = '/assets/game/maps/' + encodeURIComponent(mapVal) + '.png';
        }
      }

      /* scoreboard background — a star match (Epic Rivalry, Enduring
         Legacy, etc.) uses its own ingamepng2 variant when one exists for
         the active theme, checked at runtime (see sbSetImgWithFallback
         above) rather than hardcoded per matchType, so this covers both
         Regular's and 10th Anniversary's assets/ingame(/anniversary)/
         folders uniformly and falls back to the plain themed background
         if that matchType has no art for this theme. */
      var curMatch    = (s.todayMatches || [])[(s.match || 1) - 1];
      var isEnduring  = curMatch && curMatch.matchType === 'enduring';
      var isAnniv     = document.documentElement.getAttribute('data-theme') === '10th_anniversary';
      var isPlayoffs  = document.documentElement.getAttribute('data-theme') === 'playoffs';
      var ingamePlain = sbTopbarSrc();   /* one top bar per theme (M8 / MCT), same for every match type */
      var starSuffix  = curMatch && sbStarSuffixFor(curMatch.matchType);
      var ingameStar  = ingamePlain;
      sbSetImgWithFallback(document.getElementById('scoreboard-bg'), ingameStar, ingamePlain);

      /* #scoreboard-tricode-c1/c2 sit directly on that background's gold
         panel in the Enduring Legacy art (white elsewhere) — flip color
         now for whatever text is already there, and record the flag for
         registerPollHandler below (which is what actually keeps the
         tricode text up to date). Both Regular's and 10th Anniversary's
         Enduring Legacy art have that same gold panel, so this applies
         under either theme. */
      sbIsEnduring = isEnduring;
      var triC1 = document.getElementById('scoreboard-tricode-c1');
      var triC2 = document.getElementById('scoreboard-tricode-c2');
      if (triC1) triC1.style.color = '';
      if (triC2) triC2.style.color = '';
    })
    .catch(function() {});
}

sbPollMatchState();
setInterval(sbPollMatchState, 3000);

/* ── Sponsor loop ── */
(function() {
  var SPONSORS = [];
  var idx = 0;

  function runLoop() {
    var img = document.getElementById('sb-sponsor-img');
    (function next() {
      var s = SPONSORS[idx];
      img.className = '';
      img.src = s.src;
      void img.offsetWidth;
      img.classList.add('sb-spon-in');

      function onIn(ev) {
        if (ev.propertyName !== 'transform') return;
        img.removeEventListener('transitionend', onIn);
        setTimeout(function() {
          img.classList.remove('sb-spon-in');
          img.classList.add('sb-spon-out');
          function onOut(ev) {
            if (ev.propertyName !== 'transform') return;
            img.removeEventListener('transitionend', onOut);
            idx = (idx + 1) % SPONSORS.length;
            next();
          }
          img.addEventListener('transitionend', onOut);
        }, s.dur);
      }
      img.addEventListener('transitionend', onIn);
    })();
  }

  fetch('/api/sponsors?ingame=1' + SponsorSet.qs(true))
    .then(function(r) { return r.json(); })
    .then(function(list) {
      if (!list || !list.length) return;
      SPONSORS = list;
      runLoop();
    })
    .catch(function() {});
})();

/* ── Load saved position/style overrides from dashboard editor ── */
(function loadSbOverrides() {
  fetch('/api/overlay-styles?file=mploverlay_v7')
    .then(function(r) { return r.json(); })
    .then(function(styles) {
      if (!styles || !Object.keys(styles).length) return;
      /* Seed SB_MI_FIT_CONFIG from the saved Patch Box/Caster Box
         width+fontSize (see sbFitText above for why these two skip the
         blanket !important path below). */
      ['patch', 'casters'].forEach(function(which) {
        var props = styles[which === 'patch' ? '#sb-mi-patch' : '#sb-mi-casters'];
        if (!props) return;
        var opts = {};
        if (props.width    !== undefined) opts.width    = parseFloat(props.width);
        if (props.fontSize !== undefined) opts.fontSize = parseFloat(props.fontSize);
        if (opts.width !== undefined || opts.fontSize !== undefined) window.sbSetMiFit(which, opts);
      });
      var css = Object.keys(styles).map(function(sel) {
        var props = styles[sel];
        /* #bpmmeter-sizewrap's saved width/height are NOT literal CSS box
           dimensions — .bpmmeter-shell inside it is a fixed 508x97 flex
           layout, so resizing the container would just clip/underfill it
           instead of resizing anything inside. Read them as a target box
           and convert to transform:scale() against the natural 508x97
           size instead (right top origin so growing it expands into the
           canvas, not past the right edge — see the #bpmmeter-* CSS
           comment in mploverlay_v7.css). Same conversion dashboard.html's
           applyToEditIframe() does for the live Edit-tab preview via
           TW_MATCHES_SCALE_NATIVE. */
        if (sel === '#bpmmeter-sizewrap') {
          var bw = props.width  !== undefined ? parseFloat(props.width)  : 508;
          var bh = props.height !== undefined ? parseFloat(props.height) : 97;
          return sel + '{transform:scale(' + (bw / 508) + ',' + (bh / 97) + ') !important;transform-origin:right top !important;}';
        }
        /* .sidecheck-name's saved font-size (only — left/top go through
           the normal path below) is read directly by
           overlay-sidecheck-core.js (SIDECHECK_NAME_FONT_CEILING) instead
           of being injected as a blanket override here — a `!important`
           rule would always win over that script's own inline font-size
           assignment, permanently defeating its shrink-to-fit-the-box
           protection for long names. See the SIDECHECK_DEFAULTS comment
           in dashboard.html for the full reasoning. #sb-mi-patch/
           #sb-mi-casters' saved font-size is excluded the same way and
           for the same reason (see SB_MI_FIT_CONFIG above) — their width
           is NOT excluded, since it's still a real CSS box dimension on
           top of also feeding the fit budget. */
        var skipFontSize = (sel === '.sidecheck-name' || sel === '#sb-mi-patch' || sel === '#sb-mi-casters');
        var decls = Object.keys(props).filter(function(prop) {
          /* smoothRadius (Gold Graph Check's spike-smoothing setting on
             #ggc-chart) is never a real CSS property — see its own
             dedicated loadGgcSmoothRadius() loader in
             overlay-goldgraphcheck.js and the matching direct-cross-
             frame-call comment in dashboard.html's applyToEditIframe.
             Loading it here would just emit a dead, ignored
             declaration. */
          if (prop === 'smoothRadius') return false;
          return !(skipFontSize && prop === 'fontSize');
        }).map(function(prop) {
          /* camelCase saved prop name -> kebab-case CSS property (fontSize
             -> font-size, strokeWidth -> stroke-width, etc.) — generic so
             a new tunable (e.g. Gold Graph Check's diff-label strokeWidth,
             GGC_DEFAULTS in dashboard.html) never needs a matching special
             case added here. */
          var cssProp = prop.replace(/([A-Z])/g, '-$1').toLowerCase();
          return cssProp + ':' + props[prop] + ' !important';
        }).join(';');
        return sel + '{' + decls + '}';
      }).join('\n');
      var style = document.createElement('style');
      style.id = 'sb-overrides';
      style.textContent = css;
      document.head.appendChild(style);
    })
    .catch(function() {});
})();
