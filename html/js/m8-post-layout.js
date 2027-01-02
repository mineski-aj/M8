/* M8 Postgame geometry, one source for postgame.html (CSS) and dashboard.html (Edit-tab defaults). Items / Emblem / Stats: js/m8-post-rows.js, MVP / POTM: js/m8-mvp.js, H2H: js/m8-h2h.js. */
(function () {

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
