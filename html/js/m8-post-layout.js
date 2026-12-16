/* M8 Postgame Items / Emblem / Stats (#mcp-page under data-pg-m8="1") — row + middle-column geometry measured from
   assets/overlay/M8/PostGame/POST/M8_POST_{ITEM,EMBLEM,STAT}_GUIDE.jpg (the guide FILES are crossed: *_ITEM_GUIDE shows the emblem diamond,
   *_EMBLEM_GUIDE shows the 3x2 items; the layouts below follow the picture, not the file name).
   One source for both postgame.html (generates the CSS) and dashboard.html (Edit-tab defaults). Left team = rows 1-5, right team = 6-10 (mirrored
   about x 960, except the emblem diamond which keeps its order on both sides, as in the guide). Row pitch 151. */
(function () {
  var PITCH = 151, TOP = 285;
  /* middle column rows: icon art (natural size, from assets/overlay/M8/PostGame) + its measured top-left */
  var MID = [
    { key: 'gold',   w: 42, h: 49, x: 940, y: 390 },
    { key: 'tower',  w: 26, h: 48, x: 948, y: 480 },
    { key: 'turtle', w: 53, h: 53, x: 934, y: 567 },
    { key: 'lord',   w: 45, h: 44, x: 938, y: 661 },
    { key: 'blue',   w: 40, h: 44, x: 941, y: 750 },
    { key: 'red',    w: 40, h: 44, x: 941, y: 839 }
  ];
  function defaults() {
    var d = {};
    for (var n = 1; n <= 10; n++) {
      var R = n > 5, r = (n - 1) % 5, t = TOP + PITCH * r;
      var mx = function (x, w) { return 1920 - x - w; };           /* mirror a left-side box for the right team */
      var X = function (x, w) { return R ? mx(x, w) : x; };
      d['#mcp-bg-' + n]    = { left: X(48, 659), top: t, width: 659, height: 143 };
      d['#mcp-art-' + n]   = { left: X(49, 185), top: t + 1, width: 185, height: 141 };
      d['#mcp-spell-' + n] = { left: X(163, 34), top: t + 110, width: 34, height: 34 };
      d['#mcp-lvl-' + n]   = { left: X(198, 37), top: t + 110, width: 37, height: 34, fontSize: 16 };
      d['#mcp-role-' + n]  = { left: X(259, 28), top: t + 19, width: 28, height: 28 };
      d['#mcp-name-' + n]  = { left: R ? 1920 - 303 - 190 : 301, top: t + 21, width: 190, height: 24, fontSize: 20 };
      d['#mcp-kdal-' + n]  = { left: R ? 1920 - 257 - 110 : 257, top: t + 75, width: 110, height: 18, fontSize: 14 };
      d['#mcp-kda-' + n]   = { left: R ? 1920 - 258 - 140 : 258, top: t + 95, width: 140, height: 30, fontSize: 25 };
      d['#mcp-goldl-' + n] = { left: R ? 1920 - 399 - 100 : 399, top: t + 75, width: 100, height: 18, fontSize: 14 };
      d['#mcp-gold-' + n]  = { left: R ? 1920 - 398 - 110 : 398, top: t + 95, width: 110, height: 30, fontSize: 25 };
      d['#mcp-div-' + n]   = { left: R ? 1408 : 511, top: t + 31, width: 1.5, height: 96 };
      var ix = [525, 583.5, 642];
      for (var j = 0; j < 6; j++) d['#mcp-item-' + n + '-' + j] = { left: X(ix[j % 3], 52), top: t + (j < 3 ? 15 : 76), width: 52, height: 52 };
      var ex = [[524, 45], [583, 12], [583, 77], [642, 45]];
      for (var k = 0; k < 4; k++) d['#mcp-emb-' + n + '-' + k] = { left: (R ? 700 : 0) + ex[k][0], top: t + ex[k][1], width: 52, height: 52 };
      d['#mcp-dl-' + n] = { left: R ? 1220 : 520, top: t + 18, width: 180, height: 18, fontSize: 12.4 };
      d['#mcp-db-' + n] = { left: R ? 1222 : 522, top: t + 39, width: 176, height: 17 };
      d['#mcp-tl-' + n] = { left: R ? 1220 : 520, top: t + 78, width: 180, height: 18, fontSize: 12.4 };
      d['#mcp-tb-' + n] = { left: R ? 1222 : 522, top: t + 98, width: 176, height: 17 };
    }
    d['#mcp-mid'] = { left: 717, top: 285, width: 486, height: 748 };
    d['#mcp-gt-label'] = { left: 810, top: 305, width: 300, height: 26, fontSize: 19 };
    d['#mcp-gt'] = { left: 810, top: 330, width: 300, height: 40, fontSize: 31 };
    MID.forEach(function (m, i) {
      var c = m.y + m.h / 2;
      d['#mcp-v1-' + i] = { left: 660, top: c - 22, width: 200, height: 40, fontSize: 36 };
      d['#mcp-al-' + i] = { left: 883, top: c - 9, width: 17, height: 19 };
      d['#mcp-ico-' + i] = { left: m.x, top: m.y, width: m.w, height: m.h };
      d['#mcp-ar-' + i] = { left: 1021, top: c - 9, width: 17, height: 19 };
      d['#mcp-v2-' + i] = { left: 1043, top: c - 22, width: 200, height: 40, fontSize: 36 };
    });
    d['#mcp-sp-label'] = { left: 810, top: 904, width: 300, height: 30 };
    d['#mcp-sp'] = { left: 860, top: 936, width: 200, height: 64 };
    return d;
  }
  /* position-only CSS (font sizes live in the static CSS so the Edit tab's saved sizes still win) */
  function css() {
    var d = defaults(), out = [];
    Object.keys(d).forEach(function (sel) {
      var b = d[sel];
      out.push('html[data-pg-m8="1"] ' + sel + ' { left: ' + b.left + 'px; top: ' + b.top + 'px; width: ' + b.width + 'px; height: ' + b.height + 'px; }');
    });
    return out.join('\n');
  }
  window.M8PostLayout = { defaults: defaults, css: css, MID: MID };

  /* ── M8 MVP / POTM scene (#mvm-page): coordinates measured off assets/overlay/M8/PostGame/MVP/M8_MVP_Guide.png ── */
  function mvpDefaults() {
    var d = {
      '#mvm-container': { left: 36, top: 526, width: 1430, height: 520 },
      '#mvm-sign': { left: 52, top: 53, width: 896, height: 314 },
      '#mvm-potm-sign': { left: 55, top: 181, width: 979, height: 150 },
      '#mvm-potm-logo': { left: 51, top: 53, width: 109, height: 115 },
      '#mvm-potm-sub': { left: 199, top: 362, width: 611, height: 25 },
      '#mvm-water': { left: 1382, top: 578, width: 538, height: 502 },
      '#mvm-teamlogo': { left: 58, top: 421, width: 82, height: 82 },
      '#mvm-role': { left: 163, top: 431, width: 54, height: 61 },
      '#mvm-role-glyph': { left: 12, top: 13, width: 30, height: 34 },
      '#mvm-name': { left: 235, top: 438, width: 700, height: 50, fontSize: 40 },
      '#mvm-kda-label': { left: 57, top: 652, width: 360, height: 24, fontSize: 16.5 },
      '#mvm-gpm-label': { left: 358, top: 652, width: 360, height: 24, fontSize: 16.5 },
      '#mvm-kp-label': { left: 650, top: 652, width: 360, height: 24, fontSize: 16.5 },
      '#mvm-kda': { left: 37, top: 599, width: 400, height: 50, fontSize: 42 },
      '#mvm-gpm': { left: 338, top: 599, width: 400, height: 50, fontSize: 42 },
      '#mvm-kp': { left: 630, top: 599, width: 400, height: 50, fontSize: 42 },
      '#mvm-spell-title': { left: 90, top: 796, width: 200, height: 24, fontSize: 15.7 },
      '#mvm-emblem-title': { left: 356, top: 796, width: 200, height: 24, fontSize: 15.7 },
      '#mvm-items-title': { left: 273, top: 942, width: 260, height: 24, fontSize: 15.7 },
      '#mvm-spell': { left: 102, top: 714, width: 72, height: 72 },
      '#mvm-emb-div': { left: 322, top: 726, width: 2, height: 62 },
      '#mvm-sponsor-title': { left: 632, top: 830, width: 400, height: 40, fontSize: 14 },
      '#mvm-sponsor': { left: 748, top: 886, width: 164, height: 78 }
    };
    [231, 353, 437, 523].forEach(function (x, i) { d['#mvm-rune-' + i] = { left: x, top: 714, width: 72, height: 72 }; });
    [102, 186, 270, 355, 439, 523].forEach(function (x, i) { d['#mvm-item-' + i] = { left: x, top: 860, width: 72, height: 72 }; });
    return d;
  }
  function mvpCss() {
    var d = mvpDefaults(), out = [];
    Object.keys(d).forEach(function (s) { var b = d[s]; out.push('html[data-pg-m8="1"] ' + s + ' { left: ' + b.left + 'px; top: ' + b.top + 'px; width: ' + b.width + 'px; height: ' + b.height + 'px; }'); });
    return out.join('\n');
  }
  window.M8MvpLayout = { defaults: mvpDefaults, css: mvpCss };

  /* ── M8 Post H2H (#p2m-page): measured off assets/overlay/M8/PostGame/h2h/m8_PostH2H_Guide.png ── */
  function h2hDefaults() {
    var d = {
      '#p2m-cont1': { left: 25, top: 257, width: 496, height: 762 }, '#p2m-cont2': { left: 1396, top: 257, width: 496, height: 762 },
      '#p2m-card1': { left: 50, top: 265, width: 445, height: 624 }, '#p2m-card2': { left: 1422, top: 265, width: 445, height: 624 },
      '#p2m-hero1': { left: -30, top: -45, width: 481, height: 792 }, '#p2m-hero2': { left: -6, top: -45, width: 481, height: 792 },
      '#p2m-photo1': { left: 80, top: 72, width: 550, height: 550 }, '#p2m-photo2': { left: -221, top: 72, width: 550, height: 550 },
      '#p2m-spell1': { left: 65, top: 901, width: 54, height: 54 }, '#p2m-spell2': { left: 1801, top: 901, width: 54, height: 54 },
      '#p2m-role1': { left: 441, top: 909, width: 37, height: 38 }, '#p2m-role2': { left: 1439, top: 910, width: 38, height: 37 },
      '#p2m-name1': { left: 122, top: 913, width: 300, height: 30, fontSize: 24 }, '#p2m-name2': { left: 1494, top: 913, width: 300, height: 30, fontSize: 24 },
      '#p2m-heroname1': { left: 102, top: 967, width: 340, height: 24, fontSize: 22 }, '#p2m-heroname2': { left: 1475, top: 967, width: 340, height: 24, fontSize: 22 },
      '#p2m-title1': { left: 693, top: 322, width: 535, height: 118 },
      '#p2m-panel': { left: 571, top: 468, width: 778, height: 566 }
    };
    var lc = [528, 625.5, 724, 823.5, 921.5], bc = [554, 652, 751, 849, 947];
    for (var i = 0; i < 5; i++) {
      d['#p2m-lbl-' + i] = { left: 760, top: lc[i] - 12, width: 400, height: 24, fontSize: 17.5 };
      d['#p2m-v1-' + i] = { left: 623, top: bc[i] - 16, width: 120, height: 32, fontSize: 22 };
      d['#p2m-bar-' + i] = { left: 740, top: bc[i] - 7, width: 440, height: 14 };
      d['#p2m-v2-' + i] = { left: 1180, top: bc[i] - 16, width: 120, height: 32, fontSize: 22 };
    }
    return d;
  }
  function h2hCss() {
    var d = h2hDefaults(), out = [];
    Object.keys(d).forEach(function (s) { var b = d[s]; out.push('html[data-pg-m8="1"] ' + s + ' { left: ' + b.left + 'px; top: ' + b.top + 'px; width: ' + b.width + 'px; height: ' + b.height + 'px; }'); });
    return out.join('\n');
  }
  window.M8H2HLayout = { defaults: h2hDefaults, css: h2hCss };

  /* ── M8 Post Gold Graph (#pgg-page): measured off assets/overlay/M8/PostGame/GoldGraph/M8_POST_GoldGraph_Guide.png ── */
  function ggDefaults() {
    var d = {
      '#pgg-cont1': { left: 26, top: 312, width: 579, height: 300 }, '#pgg-cont2': { left: 26, top: 717, width: 579, height: 300 },
      '#pgg-gcont': { left: 627, top: 362, width: 1267, height: 655 },
      '#pgg-title': { left: 49, top: 643, width: 404, height: 43 },
      '#pgg-chart': { left: 600, top: 290, width: 1320, height: 740 }
    };
    [1, 2].forEach(function (t) {
      var y0 = t === 1 ? 312 : 717;
      for (var r = 0; r < 5; r++) {
        var cy = y0 + 40 + r * 54.3;
        d['#pgg-hero-' + t + '-' + (r + 1)] = { left: 60, top: cy - 24, width: 48, height: 48 };
        d['#pgg-role-' + t + '-' + (r + 1)] = { left: 123, top: cy - 20, width: 40, height: 40 };
        d['#pgg-name-' + t + '-' + (r + 1)] = { left: 181, top: cy - 12, width: 215, height: 24, fontSize: 18 };
      }
      var st = [['kdal', 'kda'], ['goldl', 'gold'], ['lbl-tower', 'n-tower'], ['lbl-lord', 'n-lord'], ['lbl-turtle', 'n-turtle']];
      st.forEach(function (p, k) {
        d['#pgg-' + p[0] + '-' + t] = { left: 474, top: y0 + 16 + 58 * k, width: 125, height: 14, fontSize: 12.6 };
        d['#pgg-' + p[1] + '-' + t] = { left: 474, top: y0 + 31 + 58 * k, width: 125, height: 24, fontSize: 17.3 };
      });
    });
    return d;
  }
  function ggCss() {
    var d = ggDefaults(), out = [];
    Object.keys(d).forEach(function (s) { var b = d[s]; out.push('html[data-pg-m8="1"] ' + s + ' { left: ' + b.left + 'px; top: ' + b.top + 'px; width: ' + b.width + 'px; height: ' + b.height + 'px; }'); });
    return out.join('\n');
  }
  window.M8GgLayout = { defaults: ggDefaults, css: ggCss };
})();
