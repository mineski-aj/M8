/* M8 MVP / POTM (#mvk-page) — one page for the two scenes, from the PSB "M8_KO-D003 MVP ALT 2": the player's face close up with the team logo over it, the hero upper left, the vertical name, the sponsor, and a data block: MVP = title, hero name, kills / deaths / assists; POTM = PLAYER OF THE MATCH,
   equipment, emblem. Switching between the two swaps only that block (and the player, if it is another one). Art: assets/overlay/M8/PostGame/MVP/M8_MVP_*.png.
   Used by postgame.html (M8Mvp.create) and dashboard.html (defaults / elements = the Edit-tab rows). Boxes are in 1920x1080 page coordinates; the
   .mvk-wrap wrappers have no size and only carry the in / out motion. */
window.M8Mvp = (function () {
  var D = '/assets/overlay/M8/PostGame/MVP/M8_MVP_';
  var COMMON = [
    ['photo', 'Player Photo', 620, -120, 1400, 1200], ['tlogo', 'Team Logo', -131, -463, 1318, 1486], ['hero', 'Hero', 0, 0, 700, 1080], ['role', 'Role Icon', 959, 248, 30, 29], ['name', 'Player Name (vertical)', 955, 296, 40, 480, 34.5],
    ['phones', 'Sponsor Phones', 56, 531, 145, 187], ['sponsor', 'Sponsor Logo + Title', 225, 623, 364, 75], ['line', 'Gold Line', 40, 705, 593, 16]];
  var MVP = [
    ['title', 'MVP Title', 44, 770, 600, 189], ['heroname', 'Hero Name', 119, 980, 450, 64, 52.1], ['claw1', 'Left Claw', 40, 989, 61, 56], ['claw2', 'Right Claw', 585, 989, 61, 56],
    ['kico', 'Kills Icon', 694, 777, 50, 53], ['k', 'Kills', 750, 768, 100, 72, 60], ['dico', 'Deaths Icon', 697, 881, 43, 50], ['d', 'Deaths', 750, 870, 100, 72, 60],
    ['aico', 'Assists Icon', 700, 981, 40, 58], ['a', 'Assists', 750, 974, 100, 72, 60]];
  var POTM = [['ptitle', 'PLAYER OF THE MATCH Title', 38, 758, 772, 49], ['eqlab', 'EQUIPMENT Label', 652, 878, 170, 30, 24.4], ['emlab', 'EMBLEM Label', 392, 983, 130, 30, 24.4]];
  for (var j = 0; j < 7; j++) POTM.push(['item' + j, 'Item ' + (j + 1), 45 + j * 83, 855, 77, 77]);
  for (j = 0; j < 4; j++) POTM.push(['emb' + j, ['Core Talent', 'Talent 1', 'Talent 2', 'Emblem Set'][j], 46 + j * 82, 961, 72, 72]);

  function defaults() {
    var d = {};
    COMMON.concat(MVP, POTM).forEach(function (b) { var o = d['#mvk-' + b[0]] = { left: b[2], top: b[3], width: b[4], height: b[5] }; if (b[6]) o.fontSize = b[6]; });
    return d;
  }
  function elements(potm) { return COMMON.concat(potm ? POTM : MVP).map(function (b) { return { group: 'M8 ' + (potm ? 'POTM ' : 'MVP ') + b[1], id: '#mvk-' + b[0], name: b[1] }; }); }

  function css() {
    var d = defaults();
    return Object.keys(d).map(function (k) { var b = d[k]; return k + '{left:' + b.left + 'px;top:' + b.top + 'px;width:' + b.width + 'px;height:' + b.height + 'px' + (b.fontSize ? ';font-size:' + b.fontSize + 'px' : '') + '}'; }).join('\n') + `
#mvk-page { position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; display: none; overflow: hidden; }
#mvk-page.mvk-on { display: block; }
#mvk-page * { position: absolute; }
/* motion: out = the plain state (quick, all together), in = .mvk-visible (staggered by --d). .mvk-swapd / .mvk-swapp = the data block / the player leave for a switch */
.mvk-wrap { left: 0; top: 0; width: 0; height: 0; opacity: 0; transition: opacity 260ms ease-in, transform 320ms cubic-bezier(.5,0,.75,0); will-change: transform, opacity; }
.mvk-l { transform: translateX(-60px); } .mvk-r { transform: translateX(70px); } .mvk-u { transform: translateY(26px); } .mvk-t { transform: translateY(-34px); }
#mvk-page.mvk-visible .mvk-wrap { opacity: 1; transform: none; transition: opacity 460ms ease-out var(--d), transform 760ms cubic-bezier(.16,1,.3,1) var(--d); }
#mvk-page.mvk-visible .mvk-wrap.mvk-big { transition-duration: 620ms, 1100ms; }
#mvk-page .mvk-b-mvp, #mvk-page .mvk-b-potm { visibility: hidden; }
#mvk-page.mvk-mvp .mvk-b-mvp, #mvk-page.mvk-potm .mvk-b-potm { visibility: visible; }
#mvk-page.mvk-swapd .mvk-wrap.mvk-data, #mvk-page.mvk-swapp .mvk-wrap.mvk-who { opacity: 0; transition: opacity 260ms ease-in, transform 320ms cubic-bezier(.5,0,.75,0); }
#mvk-page.mvk-swapd .mvk-wrap.mvk-data.mvk-l, #mvk-page.mvk-swapp .mvk-wrap.mvk-who.mvk-l { transform: translateX(-60px); } #mvk-page.mvk-swapd .mvk-wrap.mvk-data.mvk-u { transform: translateY(26px); }
#mvk-page.mvk-swapd .mvk-wrap.mvk-data.mvk-r, #mvk-page.mvk-swapp .mvk-wrap.mvk-who.mvk-r { transform: translateX(70px); } #mvk-page.mvk-swapp .mvk-wrap.mvk-who.mvk-t { transform: translateY(-34px); }
/* the team logo comes up over the face once it is nearly in place */
#mvk-hero > canvas { left: 0; top: 0; width: 100%; height: 100%; }
#mvk-tlogo { opacity: 0; transition: opacity 260ms ease-in; }
#mvk-page.mvk-visible #mvk-tlogo { opacity: 1; transition: opacity 620ms ease-out 320ms; }
#mvk-page.mvk-swapp #mvk-tlogo { opacity: 0; transition: opacity 260ms ease-in; }
.mvk-shade { left: 0; top: 0; width: 1920px; height: 1080px; }
#mvk-line { transform: scaleX(0); transform-origin: 0 50%; transition: transform 300ms cubic-bezier(.5,0,.75,0); }
#mvk-page.mvk-visible #mvk-line { transform: none; transition: transform 800ms cubic-bezier(.16,1,.3,1) 380ms; }
#mvk-phones { overflow: hidden; }
#mvk-phones > img { left: 0; top: 0; width: 100%; height: 100%; transform: translateY(102%); transition: transform 300ms cubic-bezier(.5,0,.75,0); }
#mvk-page.mvk-visible #mvk-phones > img { transform: none; transition: transform 800ms cubic-bezier(.16,1,.3,1) 560ms; }
#mvk-role { background: #fff; -webkit-mask: center / contain no-repeat; mask: center / contain no-repeat; }
#mvk-name { white-space: nowrap; color: #fff; text-shadow: 0 0 6px rgba(0,0,0,.75), 0 0 2px rgba(0,0,0,.6); }   /* readable on a light logo */
#mvk-name > span { left: 0; top: 0; width: 100%; line-height: 40px; writing-mode: vertical-rl; font-family: 'Panchang', sans-serif; font-weight: 600; letter-spacing: .1em; text-transform: uppercase; transform: scaleY(.7); transform-origin: 50% 0; }
#mvk-title, #mvk-ptitle { background: center / 100% 100% no-repeat; overflow: hidden; }
#mvk-title { background-image: url('${D}TITLE.png'); -webkit-mask: url('${D}TITLE.png') center / 100% 100% no-repeat; mask: url('${D}TITLE.png') center / 100% 100% no-repeat; }
#mvk-ptitle { background-image: url('${D}TITLE_POTM.png'); -webkit-mask: url('${D}TITLE_POTM.png') center / 100% 100% no-repeat; mask: url('${D}TITLE_POTM.png') center / 100% 100% no-repeat; }
.mvk-gl { left: 0; top: -10%; width: 110px; height: 120%; opacity: 0; transform: translateX(-160px) skewX(-20deg); background: linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,.85) 50%, rgba(255,255,255,0)); }
#mvk-heroname, .mvk-num, .mvk-lab { font-family: 'Kalnia', serif; font-weight: 400; color: #fff; white-space: nowrap; }
#mvk-heroname { text-align: center; line-height: 64px; text-transform: uppercase; }
#mvk-page #mvk-heroname > span, #mvk-page .mvk-num > span { position: static; display: inline-block; }
#mvk-heroname > span { letter-spacing: .1em; margin-right: -.1em; }
.mvk-num { text-align: center; line-height: 72px; }
.mvk-lab { font-weight: 500; line-height: 30px; }
.mvk-slot { background: url('${D}SLOT.png') center / 100% 100% no-repeat; }
.mvk-slot > img { left: 2%; top: 2%; width: 96%; height: 96%; border-radius: 50%; object-fit: cover; }
.mvk-slot::after { content: ''; position: absolute; left: 0; top: 0; width: 100%; height: 100%; background: url('${D}RING.png') center / 100% 100% no-repeat; }`;
  }

  /* ── pictures (baked once per player, off screen) ── */
  var load = function (u) { return new Promise(function (r) { if (!u) return r(null); var i = new Image(); i.onload = function () { r(i); }; i.onerror = function () { r(null); }; i.src = u; }); };
  var first = async function (urls) { for (var u of urls) { var i = u && await load(u); if (i) return i; } return null; };
  var cvs = function (w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; var g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; return [c, g]; };
  var HEAD = { w: 795, cx: 1345, top: -44 };                              /* the face close-up: head width, centre x, top of the hair */

  /* the photo, its head enlarged to the design's size; the source head is only ~250 px wide, so the result is sharpened a little */
  var FW = 1400, FH = 1200, FX = 620, FY = -120, LW = 1318, LH = 1486;      /* own canvases, bigger than what the frame shows, so a moved photo / logo has no cut edge */
  /* the PSB's soft edge (a 1920x1080 page mask), placed on a canvas whose page box is [x, y, w, h]; outside the page = kept */
  function pageMask(g, W, H, mask, B) {
    if (!mask) return; var m = cvs(W, H), q = m[1], kx = W / B[2], ky = H / B[3], X = -B[0] * kx, Y = -B[1] * ky;
    q.fillRect(0, 0, W, H); q.clearRect(X, Y, 1920 * kx, 1080 * ky); q.drawImage(mask, X, Y, 1920 * kx, 1080 * ky);
    g.globalCompositeOperation = 'destination-in'; g.drawImage(m[0], 0, 0); g.globalCompositeOperation = 'source-over';
  }
  function bakeFace(img, mask) {
    var h = img && m8FunHead(img), x = cvs(FW, FH), g = x[1];
    if (!h) return null;
    var w = HEAD.w / Math.max(.17, Math.min(.36, h.w)), dx = HEAD.cx - FX - h.cx * w, dy = HEAD.top - FY - h.top * w, dh = w * img.naturalHeight / img.naturalWidth, r = w / img.naturalWidth * .7;
    g.drawImage(img, dx, dy, w, dh);
    var b = cvs(FW, FH); b[1].filter = 'blur(' + r.toFixed(1) + 'px)'; b[1].drawImage(x[0], 0, 0);
    var A = g.getImageData(0, 0, FW, FH), p = A.data, q = b[1].getImageData(0, 0, FW, FH).data;
    for (var i = 0; i < p.length; i += 4) if (p[i + 3] > 250) { p[i] += (p[i] - q[i]) * .7; p[i + 1] += (p[i + 1] - q[i + 1]) * .7; p[i + 2] += (p[i + 2] - q[i + 2]) * .7; }
    g.putImageData(A, 0, 0);
    pageMask(g, FW, FH, mask, [FX, FY, FW, FH]);
    g.globalCompositeOperation = 'destination-in';
    var f = g.createLinearGradient(0, 930 - FY, 0, 1060 - FY); f.addColorStop(0, '#000'); f.addColorStop(.5, 'rgba(0,0,0,.6)'); f.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = f; g.fillRect(0, 0, FW, FH);
    g.globalCompositeOperation = 'source-over';
    return x[0];
  }
  /* the cropped team logo in its own colours (the PSB has it in grey; user's choice), filling its box from the right edge. The cropped files fade out downwards
     by themselves: that fade is measured per row and taken out */
  function baseLogo(img) {
    if (!img) return null;
    var s = cvs(220, Math.round(220 * img.naturalHeight / img.naturalWidth)), W = 220, H = s[0].height; s[1].drawImage(img, 0, 0, W, H);
    var p = s[1].getImageData(0, 0, W, H).data, x0 = W, x1 = 0, y0 = H, y1 = 0;
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) { var i = (y * W + x) * 4; if (p[i + 3] > 8) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } }
    if (x1 < x0) return null;
    var k = Math.min(LW / (x1 - x0 + 1), LH / (y1 - y0 + 1)), oy = LH / 2 - (y0 + y1 + 1) / 2 * k, c = cvs(LW, LH), g = c[1];
    g.drawImage(img, LW - (x1 + 1) * k, oy, W * k, H * k);
    var A = g.getImageData(0, 0, LW, LH), d = A.data, fade = new Float32Array(LH), top, row = [];
    for (y = H - 1, top = 0; y >= 0; y--) { for (x = 0; x < W; x++) top = Math.max(top, p[(y * W + x) * 4 + 3]); row[y] = top / 255; }
    for (y = 0; y < LH; y++) { var ry = (y - oy) / k - .5, r0 = Math.max(0, Math.min(H - 1, Math.floor(ry))), r1 = Math.min(H - 1, r0 + 1), v0 = row[r0] + (row[r1] - row[r0]) * Math.max(0, Math.min(1, ry - r0)); fade[y] = Math.min(1, v0 / .3) / Math.max(v0, .02); }
    for (i = 0; i < d.length; i += 4) if (d[i + 3]) d[i + 3] = Math.min(255, d[i + 3] * fade[Math.floor(i / 4 / LW)]);
    g.putImageData(A, 0, 0);
    return c[0];
  }
  /* L / P = the page boxes [left, top, width, height] of logo and photo. Where the logo covers the face, the face shows through, tinted in the logo's colour (the
     PSB's luminosity copy of the photo, 80 %) */
  function tintLogo(logo, L, face, P, mask) {
    if (!logo) return null;
    var c = cvs(LW, LH), g = c[1], kx = LW / L[2], ky = LH / L[3]; g.drawImage(logo, 0, 0);
    if (face) {
      var q = cvs(LW, LH)[1]; q.drawImage(face, (P[0] - L[0]) * kx, (P[1] - L[1]) * ky, P[2] * kx, P[3] * ky);
      var A = g.getImageData(0, 0, LW, LH), d = A.data, f = q.getImageData(0, 0, LW, LH).data;
      for (var i = 0; i < d.length; i += 4) if (d[i + 3] && f[i + 3]) { var v = ((.232 * f[i] + .409 * f[i + 1] + .05 * f[i + 2]) - (.3 * d[i] + .59 * d[i + 1] + .11 * d[i + 2])) * .8 * f[i + 3] / 255; d[i] += v; d[i + 1] += v; d[i + 2] += v; }
      g.putImageData(A, 0, 0);
    }
    pageMask(g, LW, LH, mask, L);
    g.globalCompositeOperation = 'destination-in'; g.fillStyle = 'rgba(0,0,0,.95)'; g.fillRect(0, 0, LW, LH); g.globalCompositeOperation = 'source-over';
    return c[0];
  }
  function bakeHero(img, mask) {                                           /* hero (assets/hero/potg, 1920x1080, head near x 1280) with the PSD's soft right edge */
    if (!img) return null;
    var c = cvs(700, 1080), g = c[1]; g.drawImage(img, -850, -20, 1632, 918);
    g.globalCompositeOperation = 'destination-in'; if (mask) g.drawImage(mask, 0, 0, 1920, 1080);
    return c[0];
  }

  /* ── runtime (postgame.html) ── */
  function create(dep) {
    var page, $ = function (id) { return document.getElementById('mvk-' + id); }, masks = null, glTimer = null, glFirst = null;
    var mk = function (tag, id, cls, par) { var e = document.createElement(tag); if (id) e.id = 'mvk-' + id; if (cls) e.className = cls; if (tag === 'img') e.alt = ''; par.appendChild(e); return e; };
    var art = function (id, file, cls, par) { var i = mk('img', id, cls, par); i.src = D + file + '.png'; return i; };
    var wrap = function (cls, d) { var w = mk('div', '', 'mvk-wrap ' + cls, page); w.style.setProperty('--d', d + 'ms'); return w; };
    function build() {
      if (page) return page;
      var st = document.createElement('style'); st.id = 'm8-mvp-css'; st.textContent = css();
      document.head.insertBefore(st, document.head.firstChild);           /* first = saved Edit-tab overrides always win */
      page = document.createElement('div'); page.id = 'mvk-page'; dep.parent.appendChild(page);
      var w = wrap('mvk-r mvk-big mvk-who', 0); mk('canvas', 'photo', '', w); mk('canvas', 'tlogo', '', w);
      art('', 'DARK', 'mvk-shade', wrap('', 0));
      mk('canvas', '', '', mk('div', 'hero', '', wrap('mvk-l mvk-big mvk-who', 120)));
      art('', 'SHADOW', 'mvk-shade', wrap('', 60));
      w = wrap('mvk-t mvk-who', 620); mk('div', 'role', '', w); mk('span', '', '', mk('div', 'name', '', w));
      w = wrap('', 300); art('line', 'LINE', '', w); art('', 'PHONES', '', mk('div', 'phones', '', w));
      art('sponsor', 'SPONSOR', '', wrap('mvk-l', 640));
      var M = ' mvk-data mvk-b-mvp', P = ' mvk-data mvk-b-potm';
      mk('div', '', 'mvk-gl', mk('div', 'title', '', wrap('mvk-u' + M, 440)));
      mk('span', '', '', mk('div', 'heroname', '', wrap('mvk-u mvk-who' + M, 600))); art('claw1', 'CLAW_LEFT', '', wrap('mvk-l' + M, 660)); art('claw2', 'CLAW_RIGHT', '', wrap('mvk-r' + M, 660));
      [['k', 'KILL'], ['d', 'DEATH'], ['a', 'ASSIST']].forEach(function (x, i) { var r = wrap('mvk-u' + M, 620 + i * 90); art(x[0] + 'ico', x[1], '', r); mk('span', '', '', mk('div', x[0], 'mvk-num', r)); });
      mk('div', '', 'mvk-gl', mk('div', 'ptitle', '', wrap('mvk-u' + P, 440)));
      for (var j = 0; j < 7; j++) mk('img', '', '', mk('div', 'item' + j, 'mvk-slot', wrap('mvk-u' + P, 540 + j * 45)));
      mk('div', 'eqlab', 'mvk-lab', wrap('mvk-l' + P, 880)).textContent = 'EQUIPMENT';
      for (j = 0; j < 4; j++) mk('img', '', '', mk('div', 'emb' + j, 'mvk-slot', wrap('mvk-u' + P, 660 + j * 45)));
      mk('div', 'emlab', 'mvk-lab', wrap('mvk-l' + P, 880)).textContent = 'EMBLEM';
      return page;
    }
    var TXT = ['400 20px Kalnia', '500 20px Kalnia', '600 20px Panchang'];
    /* everything a player needs, loaded and baked before anything on screen changes */
    async function prepare(pl) {
      masks = masks || Promise.all([load(D + 'FACEMASK.png'), load(D + 'HEROMASK.png')]);
      var tri = encodeURIComponent(String(pl.team_simple_name || '').toUpperCase().trim());
      var items = (pl.equip_list || []).map(function (e) { return e && e.value; }).filter(Boolean), x = pl.extra_param || {}, kda = String(x.kda || pl.kda || '').split('/');
      var n = function (v, i) { return v != null ? v : kda[i] != null && kda[i] !== '' ? kda[i] : '-'; };
      var r = await Promise.all([masks, first(dep.photos(pl.name)), first(tri ? ['/assets/overlay/M8/Ingame/M8%20Ingame/Swiss%20Stage%20Cropped%20Team%20Logo/' + tri + '.webp', '/assets/team/logos/' + tri + '.png'] : []), first([dep.hero(pl.heroid)]),
        dep.heroName(pl), dep.role(pl.role), Promise.all([0, 1, 2, 3, 4, 5, 6].map(function (i) { return load(items[i] && '/assets/game/items/' + items[i] + '.png'); })),
        Promise.all(dep.talents(pl).concat(pl.rune_id).map(function (t) { return load(dep.rune(t)); })),
        Promise.race([Promise.all(TXT.map(function (f) { return document.fonts.load(f); })).catch(function () {}), new Promise(function (k) { setTimeout(k, 1500); })])]);
      var face = bakeFace(r[1], r[0][0]);
      return { key: [pl.name, pl.heroid, pl.team_simple_name].join('|'), name: pl.name || '', face: face, logo: baseLogo(r[2]), mask: r[0][0], hero: bakeHero(r[3], r[0][1]), heroName: r[4] || '', role: r[5],
        items: r[6], runes: r[7], k: n(pl.kill_num, 0), d: n(pl.dead_num, 1), a: n(pl.assist_num, 2) };
    }
    var mc = null;
    function fit(box, el, room) {                                          /* text that outgrows its box gets smaller (canvas-measured, so it works while hidden) */
      el.style.fontSize = '';
      var cs = getComputedStyle(el), base = parseFloat(cs.fontSize), g = (mc = document.createElement('canvas')).getContext('2d'), t = cs.textTransform === 'uppercase' ? el.textContent.toUpperCase() : el.textContent;
      g.font = cs.fontWeight + ' ' + base + 'px ' + cs.fontFamily; g.letterSpacing = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing;
      var w = g.measureText(t).width; if (w > room) el.style.fontSize = (base * room / w).toFixed(2) + 'px';
    }
    var paint = function (el, src) { el.width = src ? src.width : 1; el.height = src ? src.height : 1; if (src) el.getContext('2d').drawImage(src, 0, 0); };
    var put = function (el, img) { if (img) { el.src = img.src; el.style.visibility = ''; } else { el.removeAttribute('src'); el.style.visibility = 'hidden'; } };
    function setData(s) {
      [['k', s.k], ['d', s.d], ['a', s.a]].forEach(function (x) { var e = $(x[0]); e.firstChild.textContent = x[1]; fit(e, e.firstChild, parseFloat(getComputedStyle(e).width)); });
      s.items.forEach(function (i, n) { put($('item' + n).firstChild, i); });
      for (var n = 0; n < 4; n++) put($('emb' + n).firstChild, s.runes[n]);
    }
    function setPlayer(s) {
      cur = s; paint($('photo'), s.face); tint(true); paint($('hero').firstChild, s.hero);
      var nm = $('name'), h = $('heroname'), m = s.role ? 'url("' + s.role + '")' : 'none';
      nm.firstChild.textContent = s.name; fit(nm, nm.firstChild, parseFloat(getComputedStyle(nm).height) / .7);
      h.firstChild.textContent = s.heroName; fit(h, h.firstChild, parseFloat(getComputedStyle(h).width));
      $('role').style.webkitMaskImage = $('role').style.maskImage = m; $('role').style.visibility = s.role ? '' : 'hidden';
    }
    /* the logo is tinted by the face under it: drawn again whenever the photo or the logo has been moved / resized (Edit tab, nudges) */
    var cur = null, geo = '', geoTimer = null;
    var box = function (id) { var c = getComputedStyle($(id)); return [c.left, c.top, c.width, c.height].map(parseFloat); };
    function tint(force) {
      if (!cur) return; var P = box('photo'), L = box('tlogo'), k = P.concat(L).join(); if (!force && k === geo) return;
      geo = k; paint($('tlogo'), tintLogo(cur.logo, L, cur.face, P, cur.mask));
    }
    function setMode(potm) { page.classList.toggle('mvk-potm', potm); page.classList.toggle('mvk-mvp', !potm); }
    function gleam(on) {                                                   /* one sweep over the title 1.5 s after it is in, then every 7 s */
      clearTimeout(glFirst); clearInterval(glTimer); clearInterval(geoTimer); if (!on) return;
      geoTimer = setInterval(tint, 200);
      var go = function () { page.querySelectorAll('.mvk-gl').forEach(function (b) {
        var W = b.parentNode.offsetWidth; b.animate([{ transform: 'translateX(-160px) skewX(-20deg)', opacity: 1 }, { transform: 'translateX(' + (W + 60) + 'px) skewX(-20deg)', opacity: 1 }], { duration: 1100, easing: 'ease-in-out' }); }); };
      glFirst = setTimeout(function () { go(); glTimer = setInterval(go, 7000); }, 1500);
    }
    return { page: build, prepare: prepare, setData: setData, setPlayer: setPlayer, setMode: setMode, gleam: gleam };
  }
  return { defaults: defaults, elements: elements, css: css, create: create, face: bakeFace };
})();
