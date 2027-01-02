/* M8 Post H2H = GOLD DISTRIBUTION (#h2g-page), from the PSD "D011 GOLD DISTRIBUTION": both teams' player in the role chosen on the dashboard (photo + hero +
   role + name on each side), team logos / match / series score on top, the title, four gold rows (the glow on a line sits on the side with more), sponsor.
   Art: assets/overlay/M8/PostGame/h2h/M8_H2H_*.png; series pips from the POST folder. Used by postgame.html (M8H2H.create) and dashboard.html (defaults /
   elements = the Edit-tab rows). Boxes are in 1920x1080 page coordinates; .h2g-wrap has no size and only carries the in / out motion. */
window.M8H2H = (function () {
  var D = '/assets/overlay/M8/PostGame/h2h/M8_H2H_', P = '/assets/overlay/M8/PostGame/POST/M8_POSTGAME_';
  var ROWS = [
    { label: ['TOTAL', 'GOLD'],     name: 'Total Gold',    get: function (s) { return s.gold || 0; } },
    { label: ['KILL &', 'ASSIST'],  name: 'Kill & Assist', key: '6' },
    { label: ['JUNGLE', 'CREEPS'],  name: 'Jungle Creeps', key: '2' },
    { label: ['LORD &', 'TURTLE'],  name: 'Lord & Turtle', key: '3' }];
  var DY = [0, 89, 179, 268];
  var PW = 1200, PH = 1120, PY = 60;                                       /* photo canvases: bigger than what the frame shows, so a moved photo has no cut edge */
  var HEAD = [{ cx: 325, top: 132, w: 284, x: -300 }, { cx: 1598, top: 140, w: 284, x: 1020 }];
  var LIST = [
    ['hero-1', 'Left Hero', 0, 0, 416, 544], ['hero-2', 'Right Hero', 1438, 0, 482, 496],
    ['photo-1', 'Left Player Photo', HEAD[0].x, PY, PW, PH], ['photo-2', 'Right Player Photo', HEAD[1].x, PY, PW, PH],
    ['role-1', 'Left Role', 125, 932, 52, 52], ['role-2', 'Right Role', 1744, 932, 52, 52],
    ['name-1', 'Left Name', 196, 938, 440, 40, 25], ['name-2', 'Right Name', 1285, 938, 440, 40, 25],
    ['corner-1', 'Left Red Corner', 0, 860, 355, 220], ['corner-2', 'Right Red Corner', 1556, 860, 364, 220],
    ['logo-1', 'Left Team Logo', 541, 75, 230, 240], ['logo-2', 'Right Team Logo', 1148, 75, 230, 240], ['m8', 'M8 Logo', 884, 126, 155, 167],
    ['match', 'Match - Game', 835, 313, 250, 20, 15.1], ['pips-1', 'Left Series Score', 592, 354, 120, 20], ['pips-2', 'Right Series Score', 1208, 354, 120, 20],
    ['title', 'GOLD DISTRIBUTION', 698, 395, 526, 158], ['claws-1', 'Left Title Claws', 583, 391, 265, 153], ['claws-2', 'Right Title Claws', 1072, 391, 266, 153],
    ['panel', 'Stats Panel', 486, 596, 946, 397], ['sp', 'Sponsor Logo', 825, 988, 270, 84]];
  ROWS.forEach(function (r, i) {
    var n = r.name, y = DY[i];
    LIST.push(['v1-' + i, n + ' (left)', 660, 620 + y, 180, 50, 40, n], ['lab-' + i, n + ' Label', 860, 627 + y, 200, 38, 15.6, n], ['v2-' + i, n + ' (right)', 1077, 620 + y, 180, 50, 40, n],
      ['line-' + i, n + ' Line', 647, 671 + y, 626, 9, 0, n], ['g1-' + i, n + ' Glow (left)', 584, 653 + y, 308, 49, 0, n], ['g2-' + i, n + ' Glow (right)', 1021, 653 + y, 308, 49, 0, n], ['shade-' + i, n + ' Shade', 597, 620 + y, 728, 60, 0, n]);
  });
  function defaults() { var d = {}; LIST.forEach(function (b) { var o = d['#h2g-' + b[0]] = { left: b[2], top: b[3], width: b[4], height: b[5] }; if (b[6]) o.fontSize = b[6]; }); return d; }
  function elements() { return LIST.map(function (b) { return { group: 'M8 H2H ' + (b[7] || b[1]), id: '#h2g-' + b[0], name: b[1] }; }); }

  function css() {
    var d = defaults(), IN = 'cubic-bezier(.16,1,.3,1)', OUT = 'cubic-bezier(.5,0,.75,0)';
    return Object.keys(d).map(function (k) { var b = d[k]; return k + '{left:' + b.left + 'px;top:' + b.top + 'px;width:' + b.width + 'px;height:' + b.height + 'px' + (b.fontSize ? ';font-size:' + b.fontSize + 'px' : '') + '}'; }).join('\n') + `
#h2g-page { position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; display: none; overflow: hidden; }
#h2g-page.h2g-on { display: block; }
#h2g-page * { position: absolute; }
/* motion: out = the plain state (quick, all together), in = .h2g-visible (staggered by --d). .h2g-swap = the two players and the numbers leave for a role change */
.h2g-wrap { left: 0; top: 0; width: 0; height: 0; opacity: 0; transition: opacity 260ms ease-in, transform 320ms ${OUT}; will-change: transform, opacity; }
.h2g-l { transform: translateX(-80px); } .h2g-r { transform: translateX(80px); } .h2g-u { transform: translateY(26px); } .h2g-t { transform: translateY(-26px); }
.h2g-sl { transform: translateX(-30px); } .h2g-sr { transform: translateX(30px); } .h2g-bl { transform: translate(-70px, 60px); } .h2g-br { transform: translate(70px, 60px); }
#h2g-page.h2g-visible .h2g-wrap { opacity: 1; transform: none; transition: opacity 440ms ease-out var(--d), transform 780ms ${IN} var(--d); }
#h2g-page.h2g-visible .h2g-wrap.h2g-big { transition-duration: 560ms, 1000ms; }
#h2g-page.h2g-swap .h2g-wrap.h2g-who { opacity: 0; transition: opacity 240ms ease-in, transform 300ms ${OUT}; }
#h2g-page.h2g-swap .h2g-who.h2g-l { transform: translateX(-80px); } #h2g-page.h2g-swap .h2g-who.h2g-r { transform: translateX(80px); }
#h2g-page.h2g-swap .h2g-who.h2g-sl { transform: translateX(-30px); } #h2g-page.h2g-swap .h2g-who.h2g-sr { transform: translateX(30px); }
.h2g-line { transform: scaleX(0); transition: transform 300ms ${OUT}; }
#h2g-page.h2g-visible .h2g-line { transform: none; transition: transform 900ms ${IN} var(--d); }
.h2g-glow { opacity: 0; transform: scaleX(.3); transition: opacity 200ms ease-in, transform 260ms ease-in; }
#h2g-page.h2g-visible .h2g-glow.on { opacity: 1; transform: none; transition: opacity 420ms ease-out, transform 700ms ${IN}; }
#h2g-page canvas, #h2g-shadebg { display: block; }
#h2g-shadebg { left: 0; top: 632px; width: 1920px; height: 448px; background: linear-gradient(180deg, rgba(0,0,0,0.004) 0.0%, rgba(0,0,0,0.082) 7.1%, rgba(0,0,0,0.176) 14.3%, rgba(0,0,0,0.275) 21.4%, rgba(0,0,0,0.373) 28.6%, rgba(0,0,0,0.467) 35.7%, rgba(0,0,0,0.553) 42.9%, rgba(0,0,0,0.631) 50.0%, rgba(0,0,0,0.702) 57.1%, rgba(0,0,0,0.769) 64.3%, rgba(0,0,0,0.827) 71.4%, rgba(0,0,0,0.878) 78.6%, rgba(0,0,0,0.925) 85.7%, rgba(0,0,0,0.957) 92.9%, rgba(0,0,0,0.984) 100.0%); }
/* the design's background is nearly black in the middle; the loop is brighter, so it is darkened behind the title and the logos */
#h2g-mid { left: 260px; top: 0; width: 1400px; height: 1080px; background: radial-gradient(closest-side, rgba(0,0,0,.72) 0%, rgba(0,0,0,.66) 45%, rgba(0,0,0,.3) 78%, rgba(0,0,0,0) 100%); }
.h2g-role { background: #f1d990; } .h2g-role > i { left: 15%; top: 15%; width: 70%; height: 70%; background: center / contain no-repeat; }
#h2g-page span { position: static; display: inline-block; white-space: nowrap; }
.h2g-name { font-family: 'Panchang', sans-serif; font-weight: 600; line-height: 40px; color: #b3b3b3; white-space: nowrap; } #h2g-name-2 { text-align: right; }
#h2g-match { text-align: center; font-family: 'Panchang', sans-serif; font-weight: 600; line-height: 20px; color: #fff; white-space: nowrap; } #h2g-match > span { transform: scaleX(.7); margin: 0 -80px; }
.h2g-val { font-family: 'Kalnia', serif; font-weight: 400; line-height: 50px; color: #fff; text-align: center; white-space: nowrap; }
.h2g-lab { font-family: 'Panchang', sans-serif; font-weight: 600; line-height: 19px; color: #f1d990; text-align: center; }
.h2g-pips { display: flex; justify-content: center; gap: 3.5px; } #h2g-page .h2g-pips > b { position: static; width: 20px; height: 20px; background: url('${P}PIP_OFF.png') center / contain no-repeat; } #h2g-page .h2g-pips > b.on { background-image: url('${P}PIP_ON.png'); }
#h2g-title { background: url('${D}TITLE.png') center / 100% 100% no-repeat; -webkit-mask: url('${D}TITLE.png') center / 100% 100% no-repeat; mask: url('${D}TITLE.png') center / 100% 100% no-repeat; overflow: hidden; }
#h2g-title > i { left: 0; top: -10%; width: 110px; height: 120%; opacity: 0; transform: translateX(-160px) skewX(-20deg); background: linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,.85) 50%, rgba(255,255,255,0)); }
#h2g-sp { overflow: hidden; } #h2g-sp > img { left: 0; top: 0; width: 100%; height: 100%; object-fit: contain; }`;
  }

  /* ── pictures (baked before anything on screen changes) ── */
  var load = function (u) { return new Promise(function (r) { if (!u) return r(null); var i = new Image(); i.onload = function () { r(i); }; i.onerror = function () { r(null); }; i.src = u; }); };
  var first = async function (urls) { for (var u of urls) { var i = u && await load(u); if (i) return i; } return null; };
  var cvs = function (w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; var g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; return [c, g]; };
  /* k = side 0 / 1. Every head gets the design's size and place; a photo that still ends above the bottom of the frame fades out there */
  function bakePhoto(img, k) {
    var h = img && m8FunHead(img), H = HEAD[k], x = cvs(PW, PH), g = x[1]; if (!h) return null;
    var w = H.w / Math.max(.17, Math.min(.36, h.w)), r = img.naturalHeight / img.naturalWidth;
    w = Math.min(w * 1.06, Math.max(w, (1100 - H.top) / (r - h.top)));      /* a photo cut at the chest: a little bigger, so that it reaches the bottom */
    var y = H.top - PY - h.top * w, ih = w * r;
    g.drawImage(img, H.cx - H.x - h.cx * w, y, w, ih);
    var end = y + ih; if (end < PH) { var f = g.createLinearGradient(0, end - 90, 0, end - 2); f.addColorStop(0, '#000'); f.addColorStop(1, 'rgba(0,0,0,0)'); g.globalCompositeOperation = 'destination-in'; g.fillStyle = f; g.fillRect(0, 0, PW, PH); }
    /* elbows that reach under the numbers fade out */
    var e = g.createLinearGradient((k ? 1330 : 590) - H.x, 0, (k ? 1180 : 740) - H.x, 0); e.addColorStop(0, '#000'); e.addColorStop(.5, 'rgba(0,0,0,.45)'); e.addColorStop(1, 'rgba(0,0,0,0)');
    g.globalCompositeOperation = 'destination-in'; g.fillStyle = e; g.fillRect(0, 0, PW, PH);
    return x[0];
  }
  /* hero (assets/hero/potg, 1920x1080, head near 1280,330, its body to the right): the left one is mirrored, so both look at the middle with the body on the outside; the PSD's soft edge */
  function bakeHero(img, k, mask) {
    if (!img) return null;
    var W = k ? 482 : 416, H = k ? 496 : 544, x = cvs(W, H), g = x[1], s = .66, hx = k ? 372 : 118, hy = 172;
    g.save(); if (!k) { g.translate(W, 0); g.scale(-1, 1); hx = W - hx; }
    g.drawImage(img, hx - 1280 * s, hy - 330 * s, 1920 * s, 1080 * s); g.restore();
    if (mask) { g.globalCompositeOperation = 'destination-in'; g.drawImage(mask, 0, 0, W, H); }
    return x[0];
  }

  /* ── runtime (postgame.html) ── */
  function create(dep) {
    var page, $ = function (id) { return document.getElementById('h2g-' + id); }, masks = null, logos = {}, run = 0, glFirst = null, glTimer = null;
    var mk = function (tag, id, cls, par) { var e = document.createElement(tag); if (id) e.id = 'h2g-' + id; if (cls) e.className = cls; if (tag === 'img') e.alt = ''; par.appendChild(e); return e; };
    var art = function (id, file, cls, par) { var i = mk('img', id, cls, par); i.src = D + file + '.png'; return i; };
    var wrap = function (cls, d) { var w = mk('div', '', 'h2g-wrap ' + cls, page); w.style.setProperty('--d', d + 'ms'); return w; };
    function build() {
      if (page) return page;
      var st = document.createElement('style'); st.id = 'm8-h2h-css'; st.textContent = css();
      document.head.insertBefore(st, document.head.firstChild);          /* first = saved Edit-tab overrides always win */
      page = document.createElement('div'); page.id = 'h2g-page'; dep.parent.appendChild(page);
      mk('div', 'mid', '', wrap('', 0));
      [1, 2].forEach(function (k) { mk('canvas', 'hero-' + k, '', wrap('h2g-big h2g-who ' + (k === 1 ? 'h2g-l' : 'h2g-r'), 160)); });
      [1, 2].forEach(function (k) { mk('canvas', 'photo-' + k, '', wrap('h2g-big h2g-who ' + (k === 1 ? 'h2g-l' : 'h2g-r'), 0)); });
      mk('div', 'shadebg', '', wrap('', 60)); art('panel', 'PANEL', '', wrap('h2g-u', 260));
      ROWS.forEach(function (r, i) {
        var w = wrap('h2g-u', 420 + i * 80); art('shade-' + i, 'ROWSHADE', '', w); art('line-' + i, 'LINE', 'h2g-line', w);
        mk('div', 'lab-' + i, 'h2g-lab', w).innerHTML = '<span>' + r.label[0].replace('&', '&amp;') + '</span><br><span>' + r.label[1] + '</span>';
        art('g1-' + i, 'GLOW', 'h2g-glow', w); art('g2-' + i, 'GLOW', 'h2g-glow', w); mk('div', 'v1-' + i, 'h2g-val', w); mk('div', 'v2-' + i, 'h2g-val', w);
      });
      mk('i', '', '', mk('div', 'title', '', wrap('h2g-u', 300)));
      art('claws-1', 'CLAWS_LEFT', '', wrap('h2g-sr', 480)); art('claws-2', 'CLAWS_RIGHT', '', wrap('h2g-sl', 480));   /* the claws shoot out from behind the title */
      [1, 2].forEach(function (k) { var w = wrap('h2g-who ' + (k === 1 ? 'h2g-sl' : 'h2g-sr'), 560); mk('i', '', '', mk('div', 'role-' + k, 'h2g-role', w)); mk('span', '', '', mk('div', 'name-' + k, 'h2g-name', w)); });
      var w = wrap('h2g-t', 140); mk('canvas', 'logo-1', '', w); mk('canvas', 'logo-2', '', w); art('m8', 'LOGO', '', w);
      w = wrap('h2g-t', 220); mk('span', '', '', mk('div', 'match', '', w)); mk('div', 'pips-1', 'h2g-pips', w); mk('div', 'pips-2', 'h2g-pips', w);
      art('corner-1', 'CORNER_LEFT', '', wrap('h2g-bl', 360)); art('corner-2', 'CORNER_RIGHT', '', wrap('h2g-br', 360));
      mk('img', '', '', mk('div', 'sp', 'mct-spon-box', wrap('h2g-u', 760)));
      return page;
    }
    var TXT = ['400 20px Kalnia', '600 20px Panchang'];
    /* seats = the two players (null = none), camps, ms = Match Board, role = the compared role */
    async function prepare(seats, camps, ms, role) {
      masks = masks || Promise.all([load(D + 'HEROMASK_LEFT.png'), load(D + 'HEROMASK_RIGHT.png')]);
      var up = function (v) { return String(v || '').toUpperCase().trim(); }, tris = camps.map(function (c) { return up(c && c.team_simple_name); });
      var r = await Promise.all([masks, Promise.all(seats.map(function (s, k) { return s && s.name ? first(dep.photos(s.name, k)) : null; })), Promise.all(seats.map(function (s) { return load(s && s.heroid && dep.hero(s.heroid)); })),
        Promise.all(tris.map(function (t) { return t ? (logos[t] = logos[t] || dep.logo(t)) : null; })), dep.role(role),
        Promise.race([Promise.all(TXT.map(function (f) { return document.fonts.load(f); })).catch(function () {}), new Promise(function (k) { setTimeout(k, 1500); })])]);
      tris.forEach(function (t, k) { if (!r[3][k]) delete logos[t]; });     /* not loaded: try again next time */
      var h = ms.home || {}, a = ms.away || {}, need = Math.max(1, Math.ceil((parseInt(String(ms.series || 'BO5').replace(/\D/g, ''), 10) || 5) / 2));
      var game = ((Number(h.score) || 0) + (Number(a.score) || 0)) || ms.game;   /* the Match Board score is entered after the win: the game just played = its sum */
      return { key: seats.map(function (s, k) { return s ? [s.name, s.heroid, tris[k]].join() : ''; }).join('|') + role,
        photo: r[1].map(bakePhoto), hero: r[2].map(function (i, k) { return bakeHero(i, k, r[0][k]); }), logo: r[3], role: r[4], names: seats.map(function (s) { return (s && s.name) || ''; }), has: seats.map(Boolean),
        vals: ROWS.map(function (row) { return seats.map(function (s) { if (!s) return null; if (row.get) return row.get(s); var g = s.gold_map || {}; return Number(g[row.key] != null ? g[row.key] : s['gold_map_' + row.key]) || 0; }); }),
        match: [ms.match && 'MATCH ' + ms.match, game && 'GAME ' + game].filter(Boolean).join(' - '),
        pips: camps.map(function (c, k) {
          var team = tris[k] && up(h.short) === tris[k] ? h : tris[k] && up(a.short) === tris[k] ? a : ((k === 0) !== !!ms.swapped ? h : a), sc = Math.max(0, Math.min(need, Number(team.score) || 0)), t = '';
          for (var p = 0; p < need; p++) t += '<b' + ((k ? need - 1 - p : p) < sc ? ' class="on"' : '') + '></b>'; return t; }) };   /* filled from the outer side */
    }
    var paint = function (el, src) { el.width = src ? src.width : 1; el.height = src ? src.height : 1; if (src) el.getContext('2d').drawImage(src, 0, 0); };
    function fit(box, el) {                                                /* a name that outgrows its box gets smaller (canvas-measured) */
      el.style.fontSize = ''; var cs = getComputedStyle(box), base = parseFloat(cs.fontSize), g = document.createElement('canvas').getContext('2d'); g.font = cs.fontWeight + ' ' + base + 'px ' + cs.fontFamily;
      var w = g.measureText(el.textContent).width, W = parseFloat(cs.width); if (w > W) el.style.fontSize = (base * W / w).toFixed(2) + 'px';
    }
    function setHeader(s) { [1, 2].forEach(function (k) { paint($('logo-' + k), s.logo[k - 1]); if ($('pips-' + k).innerHTML !== s.pips[k - 1]) $('pips-' + k).innerHTML = s.pips[k - 1]; }); $('match').firstChild.textContent = s.match; }
    function setPlayers(s) {
      [1, 2].forEach(function (k) {
        var i = k - 1, n = $('name-' + k); paint($('photo-' + k), s.photo[i]); paint($('hero-' + k), s.hero[i]);
        n.firstChild.textContent = s.names[i]; fit(n, n.firstChild);
        $('role-' + k).firstChild.style.backgroundImage = s.role ? 'url("' + s.role + '")' : 'none'; $('role-' + k).style.visibility = s.has[i] ? '' : 'hidden';
      });
    }
    /* 950 -> 950, 12 400 -> 12.4K, 120 300 -> 120K */
    var fmt = function (v) { v = Math.round(v); return v < 1000 ? String(v) : v < 99950 ? (v / 1000).toFixed(1) + 'K' : Math.round(v / 1000) + 'K'; };
    function glows(s, on) { s.vals.forEach(function (v, i) { $('g1-' + i).classList.toggle('on', on && (v[0] || 0) > (v[1] || 0)); $('g2-' + i).classList.toggle('on', on && (v[1] || 0) > (v[0] || 0)); }); }
    function put(s, f) { s.vals.forEach(function (v, i) { [0, 1].forEach(function (k) { $('v' + (k + 1) + '-' + i).textContent = v[k] == null ? '-' : fmt(v[k] * f); }); }); }
    function setValues(s) { run++; put(s, 1); glows(s, true); }
    /* the numbers count up, then the glow lights up on the side with more */
    function grow(s, delay) {
      var my = ++run, t0 = performance.now() + delay, T = 750; put(s, 0); glows(s, false);
      (function tick(now) { if (my !== run) return; var t = Math.max(0, Math.min(1, (now - t0) / T)); put(s, 1 - Math.pow(1 - t, 3)); if (t < 1) requestAnimationFrame(tick); else glows(s, true); })(performance.now());
    }
    function stop() { run++; gleam(false); }
    function gleam(on) {                                                   /* one sweep over the title once it is in, then every 7 s */
      clearTimeout(glFirst); clearInterval(glTimer); if (!on) return;
      var go = function () { var b = $('title').firstChild, W = b.parentNode.offsetWidth; b.animate([{ transform: 'translateX(-160px) skewX(-20deg)', opacity: 1 }, { transform: 'translateX(' + (W + 60) + 'px) skewX(-20deg)', opacity: 1 }], { duration: 1100, easing: 'ease-in-out' }); };
      glFirst = setTimeout(function () { go(); glTimer = setInterval(go, 7000); }, 1400);
    }
    return { page: build, prepare: prepare, setHeader: setHeader, setPlayers: setPlayers, setValues: setValues, grow: grow, gleam: gleam, stop: stop };
  }
  return { defaults: defaults, elements: elements, css: css, create: create, photo: bakePhoto };
})();
