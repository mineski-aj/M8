/* M8 Post Game Items / Emblem / Stats (#pgr-page) — one page for the three scenes, from the PSDs "M8_KO-POST GAME BUILD" (items), "M8_KO-POST EMBLEM"
   and "M8_KO-POST DATA STATS": team photos + VICTORY / DEFEAT, logos, match info, ten player rows, seven team rows, sponsor. Only the blocks inside a
   row differ between the scenes, so switching between them swaps just those. Art: assets/overlay/M8/PostGame/POST/M8_POSTGAME_*.png.
   Used by postgame.html (M8PostRows.create) and dashboard.html (defaults / elements = the Edit-tab rows). Left team = rows 1-5, right team = 6-10 (mirrored).
   Every box is in 1920x1080 page coordinates; the row / head / middle wrappers have no size and only carry the in / out motion. */
window.M8PostRows = (function () {
  var D = '/assets/overlay/M8/PostGame/POST/M8_POSTGAME_';
  var ROWS = [0, 140, 280, 419, 559];                                   /* row tops, relative to the first */
  var MID = [['KILLS', 941, 346, 41, 43, 340, 358], ['GOLD', 940, 434, 42, 49, 440, 450], ['TOWER', 948, 527, 26, 48, 529, 541], ['TURTLE', 934, 620, 53, 53, 618, 633],
    ['LORD', 938, 717, 45, 44, 707, 724], ['BLUEBUFF', 941, 806, 40, 44, 797, 816], ['REDBUFF', 941, 894, 40, 44, 886, 907]];   /* icon x y w h, number top, arrow top */
  var MIDNAME = ['Kills', 'Gold', 'Turrets', 'Turtles', 'Lords', 'Blue Buff', 'Red Buff'];
  var ITEM_X = [479, 520, 562, 601, 641, 683], EMB_X = [479, 538, 583, 628];

  function rowBoxes(n) {
    var R = n > 5, y = ROWS[(n - 1) % 5], o = {};
    function b(k, x, t, w, h, fs) { o['#pgr-' + k + '-' + n] = { left: R ? 1920 - x - w : x, top: t + y, width: w, height: h }; if (fs) o['#pgr-' + k + '-' + n].fontSize = fs; }
    b('hero', 66, 287, 188, 117); b('lvl', 36, 287, 30, 58, 19.5); b('spell', 36, 346, 30, 58); b('line', 200, 321, 526, 20);
    b('role', 205, 292, 32, 32); b('name', 250, 291, 440, 36, 28.6);
    b('kico', 208, 340, 21, 25); b('dico', 253, 340, 20, 25); b('aico', 302, 340, 17, 25); b('gico', 389, 340, 21, 25);
    b('k', 198, 366, 43, 40, 30); b('d', 242, 366, 44, 40, 30); b('a', 289, 366, 44, 40, 30); b('gold', 340, 366, 119, 40, 31);
    b('ilab', 485, 336, 220, 18, 14.2); for (var j = 0; j < 6; j++) b('item' + j, ITEM_X[j], 363, 38, 38);
    b('elab', 485, 337, 220, 18, 14.2); for (j = 0; j < 4; j++) b('emb' + j, EMB_X[j], 365, 38, 38);
    b('dlab', 212, 346, 225, 16, 13); b('dbar', 208, 370, 229, 27, 14.3); b('tlab', 479, 346, 225, 16, 13); b('tbar', 473, 370, 231, 27, 14.3);
    return o;
  }
  function defaults() {
    var d = {
      '#pgr-team-1': { left: 79, top: 33, width: 640, height: 245 }, '#pgr-team-2': { left: 1227, top: 33, width: 640, height: 245 },
      '#pgr-res-1': { left: 185, top: 149, width: 428, height: 175 }, '#pgr-res-2': { left: 1327, top: 149, width: 428, height: 175 },
      '#pgr-logo-1': { left: 770, top: 90, width: 118, height: 123 }, '#pgr-logo-2': { left: 1033, top: 90, width: 118, height: 123 },
      '#pgr-m8': { left: 924, top: 117, width: 75, height: 80 }, '#pgr-pips-1': { left: 767, top: 225, width: 113, height: 20 }, '#pgr-pips-2': { left: 1041, top: 225, width: 113, height: 20 },
      '#pgr-match': { left: 885, top: 227, width: 150, height: 20, fontSize: 13.9 }, '#pgr-time': { left: 860, top: 258, width: 200, height: 50, fontSize: 44 },
      '#pgr-panel': { left: 724, top: 325, width: 472, height: 634 }, '#pgr-sp': { left: 825, top: 974, width: 270, height: 84 }
    };
    MID.forEach(function (m, i) {
      d['#pgr-mico-' + i] = { left: m[1], top: m[2], width: m[3], height: m[4] };
      d['#pgr-mv1-' + i] = { left: 744, top: m[5], width: 140, height: 50, fontSize: 40 }; d['#pgr-mv2-' + i] = { left: 1036, top: m[5], width: 140, height: 50, fontSize: 40 };
      d['#pgr-ar1-' + i] = { left: 893, top: m[6], width: 23, height: 19 }; d['#pgr-ar2-' + i] = { left: 1005, top: m[6], width: 23, height: 19 };
    });
    for (var n = 1; n <= 10; n++) Object.assign(d, rowBoxes(n));
    return d;
  }
  /* Edit-tab rows of one scene */
  function elements(mode) {
    var e = [], add = function (g, id, name) { e.push({ group: g, id: id, name: name }); };
    [['team-1', 'Left Team Photos'], ['team-2', 'Right Team Photos'], ['res-1', 'Left VICTORY / DEFEAT'], ['res-2', 'Right VICTORY / DEFEAT'], ['logo-1', 'Left Team Logo'], ['logo-2', 'Right Team Logo'], ['m8', 'M8 Logo'],
      ['pips-1', 'Left Series Score'], ['pips-2', 'Right Series Score'], ['match', 'Match - Game'], ['time', 'Game Time'], ['panel', 'Middle Panel'], ['sp', 'Sponsor Logo']].forEach(function (x) { add(x[1], '#pgr-' + x[0], x[1]); });
    MIDNAME.forEach(function (t, i) { add('Middle ' + t, '#pgr-mv1-' + i, t + ' (left)'); add('Middle ' + t, '#pgr-mico-' + i, t + ' Icon'); add('Middle ' + t, '#pgr-mv2-' + i, t + ' (right)'); add('Middle ' + t, '#pgr-ar1-' + i, t + ' Arrow (left)'); add('Middle ' + t, '#pgr-ar2-' + i, t + ' Arrow (right)'); });
    var kda = [['kico', 'Kill Icon'], ['k', 'Kills'], ['dico', 'Death Icon'], ['d', 'Deaths'], ['aico', 'Assist Icon'], ['a', 'Assists'], ['gico', 'Gold Icon'], ['gold', 'Gold']];
    var per = [['hero', 'Hero'], ['lvl', 'Level'], ['spell', 'Spell'], ['role', 'Role'], ['name', 'Name'], ['line', 'Line']].concat(
      mode === 'stats' ? [['dlab', 'Dmg Dealt Label'], ['dbar', 'Dmg Dealt Bar'], ['tlab', 'Dmg Taken Label'], ['tbar', 'Dmg Taken Bar']]
        : mode === 'emblems' ? kda.concat([['elab', 'EMBLEM Label'], ['emb0', 'Core Talent'], ['emb1', 'Talent 1'], ['emb2', 'Talent 2'], ['emb3', 'Emblem Set']])
          : kda.concat([['ilab', 'EQUIPMENT Label']], [0, 1, 2, 3, 4, 5].map(function (j) { return ['item' + j, 'Item ' + (j + 1)]; })));
    for (var n = 1; n <= 10; n++) per.forEach(function (p) { var s = (n > 5 ? 'Right ' : 'Left ') + ((n - 1) % 5 + 1); add('Player ' + s, '#pgr-' + p[0] + '-' + n, s + ' ' + p[1]); });
    return e;
  }

  function css() {
    var d = defaults(), GOLD = 'color: transparent; -webkit-background-clip: text; background-clip: text;';
    return Object.keys(d).map(function (k) { var b = d[k]; return k + '{left:' + b.left + 'px;top:' + b.top + 'px;width:' + b.width + 'px;height:' + b.height + 'px' + (b.fontSize ? ';font-size:' + b.fontSize + 'px' : '') + '}'; }).join('\n') + `
#pgr-page { position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; display: none; overflow: hidden; }
#pgr-page.pgr-on { display: block; }
#pgr-page *, .pgr-wrap { position: absolute; }
.pgr-wrap { left: 0; top: 0; width: 0; height: 0; opacity: 0; transition: opacity 240ms ease-in, transform 300ms cubic-bezier(.5,0,.75,0); will-change: transform, opacity; }
#pgr-page.pgr-visible .pgr-wrap { opacity: 1; transform: none; transition: opacity 420ms ease-out var(--d), transform 680ms cubic-bezier(.16,1,.3,1) var(--d); }
.pgr-rl { transform: translateX(-70px); } .pgr-rr { transform: translateX(70px); } .pgr-up { transform: translateY(26px); } .pgr-down { transform: translateY(-22px); }
.pgr-blk { left: 0; top: 0; width: 0; height: 0; opacity: 0; transition: opacity 200ms linear; }
#pgr-page.pgr-items .pgr-b-kda, #pgr-page.pgr-emblems .pgr-b-kda, #pgr-page.pgr-items .pgr-b-items, #pgr-page.pgr-emblems .pgr-b-emblems, #pgr-page.pgr-stats .pgr-b-stats { opacity: 1; transition: opacity 320ms linear calc(200ms + var(--r) * 35ms); }
#pgr-page span { position: static; display: inline-block; white-space: nowrap; }
.pgr-hero { object-fit: cover; -webkit-mask-image: linear-gradient(90deg,#000 48%,rgba(0,0,0,.93) 55%,rgba(0,0,0,.84) 61%,rgba(0,0,0,.65) 66%,rgba(0,0,0,.43) 71%,rgba(0,0,0,.24) 77%,rgba(0,0,0,.11) 82%,rgba(0,0,0,.035) 93%,transparent); mask-image: linear-gradient(90deg,#000 48%,rgba(0,0,0,.93) 55%,rgba(0,0,0,.84) 61%,rgba(0,0,0,.65) 66%,rgba(0,0,0,.43) 71%,rgba(0,0,0,.24) 77%,rgba(0,0,0,.11) 82%,rgba(0,0,0,.035) 93%,transparent); }
.pgr-flip { transform: scaleX(-1); }
.pgr-lvl { background: #191919; text-align: center; font-family: 'Panchang', sans-serif; font-weight: 700; line-height: 60px; color: #b3b3b3; }
.pgr-lvl > span { transform: scaleX(.77); margin: 0 -10px; }
.pgr-spell { object-fit: cover; background: #191919; }
.pgr-role { background: center / contain no-repeat; }
.pgr-name { font-family: 'Panchang', sans-serif; font-weight: 700; line-height: 36px; }
.pgr-name > span { transform: scaleX(.7); transform-origin: 0 50%; background-image: linear-gradient(to bottom,#ffe8b4 .42em,#d3a763 .73em,#c18a45 .98em); ${GOLD} }
.pgr-R .pgr-name { text-align: right; } .pgr-R .pgr-name > span { transform-origin: 100% 50%; }
.pgr-num { font-family: 'Kalnia', serif; font-weight: 400; line-height: 40px; color: #fff; text-align: center; white-space: nowrap; }
.pgr-lab { font-family: 'Panchang', sans-serif; font-weight: 500; line-height: 18px; color: #fff; white-space: nowrap; }
.pgr-dlab { font-weight: 700; line-height: 16px; }
.pgr-R .pgr-lab { text-align: right; }
.pgr-item { border-radius: 50%; background: url('${D}SLOT.png') center / 100% 100% no-repeat; }
.pgr-item > img { left: 1px; top: 1px; width: 36px; height: 36px; border-radius: 50%; object-fit: cover; box-shadow: 0 0 0 1px rgba(150,150,160,.55); }
.pgr-bar { background: #606060; overflow: hidden; font-family: 'Panchang', sans-serif; font-weight: 700; line-height: 27px; color: #2f2f2f; }
.pgr-bar > i { left: 0; top: 0; width: 100%; height: 100%; transform: scaleX(0); transform-origin: 0 50%; transition: transform 200ms linear; }
.pgr-R .pgr-bar > i { transform-origin: 100% 50%; }
.pgr-dbar > i { background: #f1d990; } .pgr-tbar > i { background: #d0d0d0; }
.pgr-bar.short > span { color: #fff; text-shadow: 0 0 3px #2f2f2f, 0 0 3px #2f2f2f; }
#pgr-page .pgr-bar > span { position: absolute; left: 6px; top: 0; } #pgr-page .pgr-R .pgr-bar > span { left: auto; right: 6px; }
#pgr-page.pgr-visible.pgr-stats .pgr-bar > i { transform: scaleX(var(--p, 0)); transition: transform 1000ms cubic-bezier(.22,1,.36,1) calc(var(--b, 520ms) + var(--r) * 50ms); }
.pgr-mv { line-height: 50px; }
.pgr-pips { display: flex; justify-content: center; gap: 4px; } #pgr-page .pgr-pips > b { position: static; width: 20px; height: 20px; background: url('${D}PIP_OFF.png') center / contain no-repeat; } #pgr-page .pgr-pips > b.on { background-image: url('${D}PIP_ON.png'); }
#pgr-match { text-align: center; font-family: 'Panchang', sans-serif; font-weight: 600; line-height: 20px; color: #fff; } #pgr-match > span { transform: scaleX(.757); margin: 0 -60px; }
#pgr-time { text-align: center; font-family: 'Panchang', sans-serif; font-weight: 700; line-height: 50px; } #pgr-time > span { transform: scaleX(.7); background-image: linear-gradient(to bottom,#ffe8b4 .62em,#c89650 .92em); ${GOLD} }
#pgr-logo-1, #pgr-logo-2 { object-fit: contain; object-position: center bottom; }
.pgr-arr { opacity: 0; } .pgr-arr.on { opacity: 1; }
#pgr-sp { overflow: hidden; } #pgr-sp > img { left: 0; top: 0; width: 100%; height: 100%; object-fit: contain; }`;
  }

  /* ── runtime (postgame.html) ── */
  function create(dep) {
    var page, mode = '', $ = function (id) { return document.getElementById('pgr-' + id); };
    var mk = function (tag, id, cls, par) { var e = document.createElement(tag); if (id) e.id = 'pgr-' + id; if (cls) e.className = cls; if (tag === 'img') e.alt = ''; par.appendChild(e); return e; };
    var art = function (id, file, cls, par) { var i = mk('img', id, cls, par); i.src = D + file + '.png'; return i; };
    var wrap = function (cls, d, par) { var w = mk('div', '', 'pgr-wrap ' + cls, par || page); w.style.setProperty('--d', d + 'ms'); return w; };
    function build() {
      if (page) return page;
      var st = document.createElement('style'); st.id = 'm8-post-rows-css'; st.textContent = css();
      document.head.insertBefore(st, document.head.firstChild);          /* first = saved Edit-tab overrides always win */
      page = document.createElement('div'); page.id = 'pgr-page'; dep.parent.appendChild(page);
      [1, 2].forEach(function (k) { mk('img', 'team-' + k, '', wrap('pgr-up', 60)); });
      var w = wrap('', 140); art('panel', 'PANEL', '', w);
      for (var n = 1; n <= 10; n++) {
        var R = n > 5, r = (n - 1) % 5, row = wrap((R ? 'pgr-R pgr-rr' : 'pgr-rl'), 200 + r * 65), f = R ? ' pgr-flip' : '';
        row.style.setProperty('--r', r);
        mk('img', 'hero-' + n, 'pgr-hero' + f, row); mk('div', 'lvl-' + n, 'pgr-lvl', row).appendChild(document.createElement('span')); mk('img', 'spell-' + n, 'pgr-spell', row);
        art('line-' + n, 'LINE', f, row); mk('div', 'role-' + n, 'pgr-role', row); mk('div', 'name-' + n, 'pgr-name', row).appendChild(document.createElement('span'));
        var b = mk('div', '', 'pgr-blk pgr-b-kda', row);
        art('kico-' + n, 'STAT_KILL', '', b); art('dico-' + n, 'STAT_DEATH', '', b); art('aico-' + n, 'STAT_ASSIST', '', b); art('gico-' + n, 'STAT_COIN', '', b);
        ['k', 'd', 'a', 'gold'].forEach(function (x) { mk('div', x + '-' + n, 'pgr-num', b); });
        b = mk('div', '', 'pgr-blk pgr-b-items', row); mk('div', 'ilab-' + n, 'pgr-lab', b).textContent = 'EQUIPMENT';
        for (var j = 0; j < 6; j++) mk('img', '', '', mk('div', 'item' + j + '-' + n, 'pgr-item', b));
        b = mk('div', '', 'pgr-blk pgr-b-emblems', row); mk('div', 'elab-' + n, 'pgr-lab', b).textContent = 'EMBLEM';
        for (j = 0; j < 4; j++) mk('img', '', '', mk('div', 'emb' + j + '-' + n, 'pgr-item', b));
        b = mk('div', '', 'pgr-blk pgr-b-stats', row);
        [['d', 'DMG. DEALT'], ['t', 'DMG. TAKEN']].forEach(function (s) { mk('div', s[0] + 'lab-' + n, 'pgr-lab pgr-dlab', b).textContent = s[1]; var bar = mk('div', s[0] + 'bar-' + n, 'pgr-bar pgr-' + s[0] + 'bar', b); mk('i', '', '', bar); mk('span', '', '', bar); });
      }
      MID.forEach(function (m, i) {
        var x = wrap('pgr-up', 280 + i * 55); art('mico-' + i, 'ICON_' + m[0], '', x);
        [1, 2].forEach(function (k) { mk('div', 'mv' + k + '-' + i, 'pgr-num pgr-mv', x); art('ar' + k + '-' + i, 'ARROW', 'pgr-arr' + (k === 1 ? ' pgr-flip' : ''), x); });
      });
      w = wrap('pgr-down', 120); mk('img', 'logo-1', '', w); mk('img', 'logo-2', '', w); art('m8', 'LOGO', '', w); mk('div', 'pips-1', 'pgr-pips', w); mk('div', 'pips-2', 'pgr-pips', w);
      mk('div', 'match', '', w).appendChild(document.createElement('span')); mk('div', 'time', '', w).appendChild(document.createElement('span'));
      [1, 2].forEach(function (k) { mk('img', 'res-' + k, '', wrap('pgr-up', 460)); });
      mk('img', '', '', mk('div', 'sp', 'mct-spon-box', wrap('pgr-up', 620)));
      return page;
    }
    function setImg(el, urls) {                                            /* first url that loads; none = hidden */
      urls = urls.filter(Boolean); var i = 0;
      el.onerror = function () { i++; if (i < urls.length) el.src = urls[i]; else { el.removeAttribute('src'); el.style.visibility = 'hidden'; } };
      el.style.visibility = urls.length ? '' : 'hidden';
      if (urls.length) el.src = urls[0]; else el.removeAttribute('src');
    }
    var load = function (u) { return new Promise(function (r) { if (!u) return r(null); var i = new Image(); i.onload = function () { r(i); }; i.onerror = function () { r(null); }; i.src = u; }); };
    var first = async function (urls) { for (var u of urls) { var i = await load(u); if (i) return i; } return null; };
    var bakes = {};
    async function bake(el, key, make) {                                   /* one picture per slot, kept while its content stays the same */
      if (bakes[el.id] && bakes[el.id].key === key) return;
      bakes[el.id] = { key: key };
      var cv = await make(), url = cv && await new Promise(function (r) { cv.toBlob(function (b) { r(b ? URL.createObjectURL(b) : null); }); });
      if (!bakes[el.id] || bakes[el.id].key !== key) { if (url) URL.revokeObjectURL(url); return; }
      var old = el.dataset.blob; if (url) { el.dataset.blob = url; el.src = url; el.style.visibility = ''; } else { delete el.dataset.blob; el.removeAttribute('src'); el.style.visibility = 'hidden'; }
      if (old) URL.revokeObjectURL(old);
    }
    /* the five players side by side (row order left to right, the middle one in front and biggest), every head brought to the design's size and height */
    var SPOT = [[108, 41, 72], [208, 21, 76], [320, 3, 82], [436, 22, 76], [538, 41, 72]];   /* head centre x, hair top y, head width */
    async function teamPhoto(names) {
      var imgs = await Promise.all(names.map(function (n) { return n ? first(dep.photos(n)) : null; }));
      if (!imgs.some(Boolean)) return null;
      var cv = document.createElement('canvas'), g = cv.getContext('2d'); cv.width = 640; cv.height = 245; g.imageSmoothingQuality = 'high';
      g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 16;
      [4, 3, 0, 1, 2].forEach(function (i) {
        var h = imgs[i] && m8FunHead(imgs[i]); if (!h) return;
        var w = SPOT[i][2] / Math.max(.17, Math.min(.27, h.w));
        g.drawImage(imgs[i], SPOT[i][0] - h.cx * w, SPOT[i][1] - h.top * w, w, w * imgs[i].naturalHeight / imgs[i].naturalWidth);
      });
      var f = g.createLinearGradient(0, 182, 0, 243); [[0, 0], [.16, .07], [.33, .24], [.49, .46], [.66, .68], [.82, .87], [1, 1]].forEach(function (s) { f.addColorStop(s[0], 'rgba(0,0,0,' + s[1] + ')'); });
      g.shadowColor = 'transparent'; g.globalCompositeOperation = 'destination-out'; g.fillStyle = f; g.fillRect(0, 182, 640, 63);
      return cv;
    }
    /* cropped team logo: its own content fills the box and stands on the bottom edge, with the design's longer fade */
    async function teamLogo(tri) {
      var t = encodeURIComponent(tri), crop = await load('/assets/overlay/M8/Ingame/M8%20Ingame/Swiss%20Stage%20Cropped%20Team%20Logo/' + t + '.webp'), img = crop || await load('/assets/team/logos/' + t + '.png');
      if (!img) return null;
      var c = document.createElement('canvas'), W = c.width = 200, H = c.height = Math.round(200 * img.naturalHeight / img.naturalWidth), q = c.getContext('2d', { willReadFrequently: true });
      q.drawImage(img, 0, 0, W, H); var p = q.getImageData(0, 0, W, H).data, x0 = W, x1 = 0, y0 = H, y1 = 0;
      for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) if (p[(y * W + x) * 4 + 3] > 8) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      if (x1 < x0) return null;
      var cv = document.createElement('canvas'), g = cv.getContext('2d'); cv.width = 236; cv.height = 246; g.imageSmoothingQuality = 'high';
      var k = Math.min(236 / (x1 - x0 + 1), 246 / (y1 - y0 + 1));
      g.drawImage(img, 118 - (x0 + x1 + 1) / 2 * k, 246 - (y1 + 1) * k, W * k, H * k);
      var f = g.createLinearGradient(0, 91, 0, 246); f.addColorStop(0, '#000'); f.addColorStop(1, 'rgba(0,0,0,' + (crop ? .2 : 0) + ')');
      g.globalCompositeOperation = 'destination-in'; g.fillStyle = f; g.fillRect(0, 0, 236, 246);
      return cv;
    }
    /* text that outgrows its box gets smaller (canvas-measured, so it works while hidden); sx = the face's squeeze */
    var mc = null;
    function fit(box, el, sx) {
      el.style.fontSize = '';
      var cs = getComputedStyle(box), base = parseFloat(cs.fontSize), w = parseFloat(cs.width); mc = mc || document.createElement('canvas'); var g = mc.getContext('2d');
      g.font = cs.fontWeight + ' ' + base + 'px ' + cs.fontFamily; var t = g.measureText(el.textContent).width * sx;
      if (t > w) el.style.fontSize = (base * w / t).toFixed(2) + 'px';
    }
    var kfmt = function (v) { return (Math.round((v || 0) / 100) / 10).toFixed(1) + 'k'; }, dots = function (v) { return String(Math.round(v || 0)).replace(/\B(?=(\d{3})+$)/g, '.'); };
    async function apply(gd, ms, pi) {
      build(); ms = ms || {};
      var camps = [1, 2].map(function (id) { return (gd.camp_list || []).find(function (c) { return c.campid === id; }) || {}; }), jobs = [];
      var all = []; camps.forEach(function (c) { all = all.concat(dep.slots(c)); });
      var max = function (k) { return Math.max.apply(null, [1].concat(all.map(function (s) { return (s && s[k]) || 0; }))); }, mD = max('total_damage'), mT = max('total_hurt');
      for (var i = 0; i < 10; i++) {
        var s = all[i], n = i + 1, t = function (k, v) { $(k + '-' + n).textContent = v; };
        setImg($('hero-' + n), [s && s.heroid && '/assets/hero/post/' + s.heroid + '_POST_HERO.webp']);
        setImg($('spell-' + n), [s && dep.spell(s.skillid)]);
        $('lvl-' + n).firstChild.textContent = s && s.level != null ? s.level : '';
        $('name-' + n).firstChild.textContent = (s && s.name) || '';
        $('role-' + n).style.backgroundImage = s ? 'url("/assets/overlay/M8/Role/GOLD/' + encodeURIComponent(['EXP LANE', 'JUNGLER', 'MID LANE', 'ROAMER', 'GOLD LANE'][i % 5]) + '.webp")' : 'none';
        t('k', s ? s.kill_num || 0 : ''); t('d', s ? s.dead_num || 0 : ''); t('a', s ? s.assist_num || 0 : ''); t('gold', s ? kfmt(s.gold) : '');
        var it = (s && s.equip_list) || []; for (var j = 0; j < 6; j++) setImg($('item' + j + '-' + n).firstChild, [it[j] && it[j].value && '/assets/game/items/' + it[j].value + '.png']);
        var tal = s ? dep.talents(s).concat(s.rune_id) : []; for (j = 0; j < 4; j++) setImg($('emb' + j + '-' + n).firstChild, [dep.rune(tal[j])]);
        [['d', 'total_damage', mD], ['t', 'total_hurt', mT]].forEach(function (x) { var b = $(x[0] + 'bar-' + n), v = (s && s[x[1]]) || 0; b.firstChild.style.setProperty('--p', (v / x[2]).toFixed(4)); b.lastChild.textContent = s ? dots(v) : '';
          b.classList.toggle('short', v / x[2] * 230 < dots(v).length * 13 + 12); });   /* the number reaches past a short bar: light text */
      }
      var kills = camps.map(function (c) { return c.score != null ? c.score : dep.slots(c).reduce(function (a, s) { return a + ((s && s.kill_num) || 0); }, 0); });
      var pc = [1, 2].map(function (id) { return ((pi && pi.camp_list) || []).find(function (c) { return c.campid === id; }) || {}; }), num = function (v) { return v == null ? null : Number(v) || 0; };
      [[kills[0], kills[1]], [num(camps[0].total_money), num(camps[1].total_money)], [num(camps[0].kill_tower), num(camps[1].kill_tower)], [num(camps[0].kill_tortoise), num(camps[1].kill_tortoise)],
        [num(camps[0].kill_lord), num(camps[1].kill_lord)], [num(pc[0].blue_buff_num), num(pc[1].blue_buff_num)], [num(pc[0].red_buff_num), num(pc[1].red_buff_num)]].forEach(function (v, r) {
        [0, 1].forEach(function (k) {                                       /* arrow toward the side with more, both on a tie; no data = '-' */
          $('mv' + (k + 1) + '-' + r).textContent = v[k] == null ? '-' : r === 1 ? kfmt(v[k]) : v[k];
          $('ar' + (k + 1) + '-' + r).classList.toggle('on', v[0] != null && v[1] != null && v[k] >= v[1 - k]);
        });
      });
      var win = Number(gd.win_camp) || 0, up = function (v) { return String(v || '').toUpperCase().trim(); }, h = ms.home || {}, a = ms.away || {};
      var need = Math.max(1, Math.ceil((parseInt(String(ms.series || 'BO5').replace(/\D/g, ''), 10) || 5) / 2));
      camps.forEach(function (c, k) {
        var tri = up(c.team_simple_name), team = up(h.short) === tri ? h : up(a.short) === tri ? a : ((k === 0) !== !!ms.swapped ? h : a), sc = Math.max(0, Math.min(need, Number(team.score) || 0)), html = '';
        for (var p = 0; p < need; p++) html += '<b' + ((k ? need - 1 - p : p) < sc ? ' class="on"' : '') + '></b>';   /* filled from the outer side */
        $('pips-' + (k + 1)).innerHTML = html;
        setImg($('res-' + (k + 1)), [win && D + (win === k + 1 ? 'VICTORY' : 'DEFEAT') + '.png']);
        jobs.push(bake($('logo-' + (k + 1)), tri, function () { return tri ? teamLogo(tri) : null; }));
        var names = dep.slots(c).map(function (s) { return (s && s.name) || ''; });
        jobs.push(bake($('team-' + (k + 1)), names.join('|'), function () { return teamPhoto(names); }));
      });
      var game = ((Number(h.score) || 0) + (Number(a.score) || 0)) || ms.game;   /* the Match Board score is entered after the win: the game just played = its sum */
      $('match').firstChild.textContent = [ms.match && 'MATCH ' + ms.match, game && 'GAME ' + game].filter(Boolean).join(' - ');
      $('time').firstChild.textContent = dep.time(gd.game_time);
      await Promise.all(jobs);
    }
    function fitAll() {
      for (var n = 1; n <= 10; n++) { fit($('name-' + n), $('name-' + n).firstChild, .7); fit($('gold-' + n), $('gold-' + n), 1); }
      page.querySelectorAll('.pgr-mv').forEach(function (e) { fit(e, e, 1); });
    }
    function setMode(m) { page.style.setProperty('--b', mode && mode !== m && page.classList.contains('pgr-visible') ? '260ms' : '560ms'); mode = m; ['items', 'emblems', 'stats'].forEach(function (x) { page.classList.toggle('pgr-' + x, x === m); }); }
    return { page: build, apply: apply, fit: fitAll, setMode: setMode, logo: teamLogo };
  }
  return { defaults: defaults, elements: elements, css: css, create: create };
})();
