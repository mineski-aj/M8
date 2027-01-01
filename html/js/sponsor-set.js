/* html/js/sponsor-set.js — which sponsor set (country feed) this page shows: MAIN | TR | MY | PH | TH.
   Taken from the page URL (?set=TR). With no ?set the default follows the Server Mode (Settings -> Server Mode):
   MAIN mode -> MAIN, REBROADCAST mode -> PH (the one set the Sponsors tab edits in REBROADCAST, so rebroadcast overlays never show the
   main broadcast's sponsors). Anything unknown falls back to the default. The mode is read once on page load (synchronous, like theme-apply.js,
   so every later script already knows the set) — a mode switch applies on the next page load.
   Every sponsor fetch on a page must carry it:   fetch('/api/sponsors' + SponsorSet.qs())   /   fetch('/api/sponsors?ingame=1' + SponsorSet.qs(true))
   One browser source per country, e.g.  /html/postgame.html?set=MY  and  /html/ingame.html?set=MY
   (each set has its own logos in assets/sponsor/<SET>/ and its own categories/order edited in the dashboard's Sponsors tab). */
(function () {
  var SETS = ['MAIN', 'TR', 'MY', 'PH', 'TH'];
  var q = '';
  try { q = (new URLSearchParams(location.search).get('set') || '').toUpperCase(); } catch (e) {}
  if (q === 'ID') q = 'TR';   /* the TR set used to be called ID — old browser-source URLs keep working */
  var name = SETS.indexOf(q) !== -1 ? q : '';
  /* Rebroadcast-only pages (Fullscreen, Lower Thirds, Heatmap 1/2, Live Comments) ALWAYS use PH — whatever the server mode or ?set says. */
  if (/\/(Fullscreen|LowerThirds|heatmap2?|livecomments)\.html$/i.test(location.pathname)) name = 'PH';
  if (!name) {
    name = 'MAIN';
    try {
      var x = new XMLHttpRequest();
      x.open('GET', '/api/server-mode', false);
      x.send();
      if (x.status === 200 && String(JSON.parse(x.responseText).mode).toUpperCase() === 'REBROADCAST') name = 'PH';
    } catch (e) {}
  }
  window.SponsorSet = {
    sets: SETS,
    name: name,
    /* "?set=TR" for a URL with no query yet, "&set=TR" when appended (pass true) */
    qs: function (append) { return (append ? '&' : '?') + 'set=' + name; },
  };
})();
