/* LED line-up pages: HomeLineup.html / AwayLineup.html (664 x 1844). <html data-side="home|away">.
   M8_BG3 loop, and the side's Match Board line-up (GET /match/state -> home.lineup / away.lineup) one player at a time in the 664 x 1722 photo area.
   Shown / hidden from Control (/overlay/homelineup|awaylineup/show|hide, SSE 'ledlineup'); hidden = transparent and idle (video paused, no polling). */
(function () {
  var SIDE = document.documentElement.getAttribute('data-side') === 'away' ? 'away' : 'home', KEY = SIDE + 'lineup', POSE = SIDE === 'away' ? 'LEFT' : 'RIGHT';
  /* A new player every 3 s, 0.5 s crossfade. Each one glides to the centre for 2 s (home to the right, away to the left), stops there, holds still, and slides
     out on the opposite side while it fades. No slow creep anywhere: motion far below a pixel per frame looks like stuttering (user feedback). */
  var SLOT = 3000, FADE = 500, GLIDE_MS = 2000, GLIDE = 110;   /* GLIDE = px from the start to the centre */
  var W = 664, H = 1722, DIR = SIDE === 'away' ? -1 : 1, PREVIEW = /[?&]preview=1(?:&|$)/.test(location.search);
  var ORDER = ['EXP', 'JUNG', 'MID', 'ROAM', 'GOLD'];
  var stage = document.getElementById('led'), video = document.getElementById('led-bg'), box = document.getElementById('led-photo');
  var visible = false, run = 0, pollT = null, slotT = null, hideT = null, list = [], listKey = '', offset = 0, cur = null, cache = {};

  function rank(r) { r = String(r || '').toUpperCase(); for (var i = 0; i < ORDER.length; i++) if (r.indexOf(ORDER[i]) >= 0) return i; return 9; }
  /* A player = one canvas, drawn ONCE at its final size (as tall as the photo area, head in the middle, only the part the glide can show) and then kept in
     the page at opacity 0. During the slide nothing is loaded, scaled, added or removed; only opacity and transform move. No photo = null (skipped). */
  var PAD = GLIDE + 2, EASE = 'cubic-bezier(.4,0,.6,1)';   /* symmetric, so the two fades always add up to 1 */
  function canvas() {
    var c = document.createElement('canvas'); c.width = W + 2 * PAD; c.height = H; c.className = 'pl'; c.style.left = -PAD + 'px';
    return c;
  }
  function load(ign) {
    return cache[ign] || (cache[ign] = new Promise(function (res) {
      var im = new Image();
      im.onload = function () {
        var h = null; try { h = m8FunHead(im); } catch (e) {}
        var w = H * im.naturalWidth / im.naturalHeight, x = W / 2 - (h ? Math.max(.3, Math.min(.7, h.cx)) : .5) * w, c = canvas(), g = c.getContext('2d');
        g.imageSmoothingQuality = 'high'; g.drawImage(im, Math.round(x) + PAD, 0, Math.round(w), H);
        c.dataset.ign = ign; box.appendChild(c); res([c]);
      };
      im.onerror = function () { res(null); };
      im.src = '/assets/photo/hires/' + POSE + '_web/' + encodeURIComponent(ign + '_' + POSE) + '.webp';
    }));
  }
  function forget(keep) {   /* players no longer in the line-up, once they have faded out */
    Object.keys(cache).forEach(function (k) { if (keep.indexOf(k) < 0) { cache[k].then(function (p) { (p || []).forEach(function (c) { c.remove(); }); }); delete cache[k]; } });
  }
  function fade(el, from, to) { el.animate([{ opacity: from }, { opacity: to }], { duration: FADE, easing: EASE, fill: 'both' }); }
  var INTO = 'cubic-bezier(.333,.667,.667,1)';   /* steady braking to a full stop (quadratic): a short, clean end instead of a long slow tail */
  function at(x) { return 'translate3d(' + DIR * x + 'px,0,0) rotate(' + (x ? .01 : 0) + 'deg)'; }   /* invisible turn: keeps renderers from snapping to whole pixels; 0 at rest = sharp */
  function fadeOut() { var o = cur; cur = null; if (!o) return;
    var c = getComputedStyle(o.el), from = c.transform; fade(o.el, c.opacity, 0);
    o.el.animate([{ transform: from === 'none' ? at(0) : from }, { transform: at(GLIDE) }], { duration: FADE, easing: 'cubic-bezier(.333,0,.667,.333)', fill: 'both' });   /* on out the far side, picking up speed */
  }
  /* `late` = how far into the turn we are (page just shown, line-up just changed): the glide joins there, so both screens stay level */
  function place(ign, slot, late) {
    if (cur && cur.ign === ign && cur.slot === slot) return;
    load(ign).then(function (p) {
      if (!p || !visible || (cur && cur.ign === ign && cur.slot === slot)) return;
      var el = p[0];
      if (cur && cur.el === el) {   /* a one-player line-up fades into itself: needs a second copy */
        if (!p[1]) { p[1] = canvas(); p[1].dataset.ign = ign; p[1].getContext('2d').drawImage(el, 0, 0); box.appendChild(p[1]); }
        el = p[1];
      }
      fadeOut(); el.getAnimations().forEach(function (a) { a.cancel(); }); cur = { ign: ign, slot: slot, el: el };
      fade(el, 0, 1);
      el.animate([{ transform: at(-GLIDE) }, { transform: at(0) }], { duration: GLIDE_MS, easing: INTO, fill: 'both' }).currentTime = late;
    });
  }
  /* Static team logo + gold tricode over the photos. The logo's visible artwork (its empty margins cut off) is centred in LW x LH; a near-black logo uses its
     white <TRI>_3.png, or is painted white without one (ONIC, TLPH). Redrawn only when the team changes. */
  var team = document.getElementById('led-team'), logo = document.getElementById('led-logo'), tri = document.getElementById('led-tri'), gleam = document.getElementById('led-gleam'), teamTag = null;
  function img(u) { return new Promise(function (r) { var i = new Image(); i.onload = function () { r(i); }; i.onerror = function () { r(null); }; i.src = u; }); }
  function art(im) {   /* box of the visible pixels (shares of the picture) and how bright the brightest ones are */
    var n = 200, c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }), l = n, t = n, r = -1, b = -1, hist = [], k, x, y;
    c.width = c.height = n; g.drawImage(im, 0, 0, n, n); var d = g.getImageData(0, 0, n, n).data;
    for (y = 0; y < n; y++) for (x = 0; x < n; x++) { k = (y * n + x) * 4; if (d[k + 3] < 40) continue; l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); b = Math.max(b, y); if (d[k + 3] > 200) hist.push(Math.max(d[k], d[k + 1], d[k + 2])); }
    hist.sort(function (p, q) { return p - q; });
    return r < 0 ? null : { x: l / n, y: t / n, w: (r - l + 1) / n, h: (b - t + 1) / n, max: hist.length ? hist[Math.floor(hist.length * .95)] : 255 };
  }
  /* the gold tricode, and the same letters as the mask of the gleam (a light stripe that sweeps across every 5 s, CSS ledgleam) */
  function drawTri(tag) {
    var g = tri.getContext('2d'), w = tri.width, h = tri.height; g.clearRect(0, 0, w, h);
    g.font = "600 100px 'Kalnia SB'"; var tw = g.measureText(tag).width, px = Math.min(120, tw ? 48000 / tw : 120);   /* at most 480 px wide */
    g.font = '600 ' + px.toFixed(1) + "px 'Kalnia SB'"; g.textAlign = 'center';
    var m = g.measureText(tag), f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(.22, '#ffe8b4'); f.addColorStop(.55, '#d9b57a'); f.addColorStop(.82, '#aa7438');
    g.fillStyle = f; g.fillText(tag, w / 2, (h + m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2);
    var u = 'url(' + tri.toDataURL() + ')'; gleam.style.webkitMaskImage = u; gleam.style.maskImage = u;
  }
  /* both screens gleam together: follow the server clock, corrected only between sweeps (never mid-sweep) */
  function gleamSync() {
    var a = gleam.firstElementChild.getAnimations()[0], t = (Date.now() + offset) % 5000; if (!a) return;
    var d = Math.abs((a.currentTime || 0) % 5000 - t); d = Math.min(d, 5000 - d);
    if (d > 40 && t > 1300 && t < 4800 && ((a.currentTime || 0) % 5000 > 1150 || d > 1000)) a.currentTime = t;
  }
  function setTeam(tag) {
    tag = String(tag || '').trim().toUpperCase(); if (tag === teamTag) return; teamTag = tag;
    var u = '/assets/team/logos/' + encodeURIComponent(tag);
    Promise.all([tag ? img(u + '.png') : null, document.fonts.load("600 100px 'Kalnia SB'", 'A'), new Promise(function (r) { team.classList.remove('on'); setTimeout(r, 320); })]).then(function (a) {
      var i = a[0], m = i && art(i); if (!m || m.max >= 90) return [i, m];
      return img(u + '_3.png').then(function (w) { return w ? [w, art(w)] : [i, m, true]; });
    }).then(function (a) {
      if (tag !== teamTag) return;
      var i = a[0], m = a[1], g = logo.getContext('2d'); g.clearRect(0, 0, logo.width, logo.height);
      if (i && m) {
        var sw = i.naturalWidth * m.w, sh = i.naturalHeight * m.h, z = Math.min(logo.width / sw, logo.height / sh), w = sw * z, h = sh * z;
        g.imageSmoothingQuality = 'high'; g.drawImage(i, i.naturalWidth * m.x, i.naturalHeight * m.y, sw, sh, (logo.width - w) / 2, (logo.height - h) / 2, w, h);
        if (a[2]) { g.save(); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, logo.width, logo.height); g.restore(); }   /* no white file: paint it white */
      }
      drawTri(tag);
      if (tag) team.classList.add('on');
    }).catch(function () {});
  }
  /* whose turn it is comes from the server clock, so the Home and the Away screen always change player together */
  function tick() {
    clearTimeout(slotT); if (!visible) return;
    var now = Date.now() + offset;
    var slot = Math.floor(now / SLOT); if (list.length) place(list[slot % list.length], slot, now % SLOT);
    slotT = setTimeout(tick, SLOT - (now % SLOT) + 5);
  }
  function poll() {
    var my = run;
    return fetch('/match/state', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (s) {
      if (my !== run || !visible) return;
      if (typeof s.serverNow === 'number') offset = s.serverNow - Date.now();
      gleamSync();
      setTeam((s[SIDE] || {}).short);
      var l = ((s[SIDE] || {}).lineup || []).filter(function (p) { return p && p.ign; }).map(function (p, i) { return { ign: p.ign, r: rank(p.role), i: i }; });
      l.sort(function (a, b) { return a.r - b.r || a.i - b.i; });
      var key = l.map(function (p) { return p.ign; }).join('|'); if (key === listKey) return; listKey = key;
      return Promise.all(l.map(function (p) { return load(p.ign); })).then(function (ims) {
        if (my !== run || listKey !== key) return;
        list = l.filter(function (p, i) { return ims[i]; }).map(function (p) { return p.ign; });
        if (!list.length) { fadeOut(); return; }
        setTimeout(function () { if (listKey === key) forget(list); }, FADE + 300);
        tick();
      });
    }).catch(function () {});
  }
  function show() {
    if (visible) return; visible = true; run++; clearTimeout(hideT); list = [];
    stage.classList.add('on'); var p = video.play(); if (p && p.catch) p.catch(function () {});
    listKey = ''; poll(); clearInterval(pollT); pollT = setInterval(poll, 1000);
  }
  function hide() {
    if (!visible) return; visible = false; run++; clearInterval(pollT); clearTimeout(slotT);
    stage.classList.remove('on');
    hideT = setTimeout(function () { video.pause(); cur = null; cache = {}; box.innerHTML = ''; }, 600);
  }
  var pv = false;   /* Control tab Preview button is holding the page */
  function sync() { return fetch('/overlay/check-overlays', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (s) { if (pv) return; if (s && s[KEY]) show(); else hide(); }).catch(function () {}); }
  sync();
  var sse = createOverlaySSE();
  sse.addEventListener('ledlineup', function (e) { try { var d = JSON.parse(e.data); if (d.side !== SIDE || pv) return; if (d.action === 'show') show(); else hide(); } catch (err) {} });
  sse.addEventListener('reload', function () { location.reload(); });
  if (/[?&]fps=1(?:&|$)/.test(location.search)) (function () {   /* ?fps=1: what this screen / vMix really draws (testing only) */
    var d = document.createElement('div'), n = 0, worst = 0, last = 0, t0 = 0; document.body.appendChild(d);
    d.style.cssText = 'position:absolute;left:12px;top:12px;z-index:9;padding:8px 12px;background:#000;color:#0f0;font:700 28px monospace';
    requestAnimationFrame(function f(t) {
      if (last) { n++; worst = Math.max(worst, t - last); } else t0 = t;
      last = t; if (t - t0 >= 1000) { d.textContent = Math.round(n * 1000 / (t - t0)) + ' fps, longest frame ' + Math.round(worst) + ' ms'; n = 0; worst = 0; t0 = t; }
      requestAnimationFrame(f);
    });
  })();
  if (PREVIEW) window.previewTrigger = function (ev, action) { pv = action !== 'hide'; if (pv) show(); else sync(); };   /* local only: no route, no SSE */
})();
