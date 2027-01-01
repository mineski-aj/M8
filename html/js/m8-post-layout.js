/* M8 Postgame geometry, one source for postgame.html (CSS) and dashboard.html (Edit-tab defaults). Items / Emblem / Stats: js/m8-post-rows.js. */
(function () {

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
