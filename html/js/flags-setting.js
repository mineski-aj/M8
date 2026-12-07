/* "Disable flags" (Dashboard -> Settings -> API Mode, GET /api/disable-flags). When on, every country-flag image on the
   REBROADCAST pages is hidden: Waiting TVC (.wm-flag), Waiting Lobby (.lb-flag), Countdown Bug (.cb-flag), Talent Predict (.tp-flag).
   Re-checked every 5 s, so no reload is needed. Hidden with CSS only — flag animations/data keep running untouched. */
(function () {
  var st = document.createElement('style');
  st.textContent = 'html.no-flags .wm-flag, html.no-flags .lb-flag, html.no-flags .cb-flag, html.no-flags .tp-flag { display: none !important; }' +
    /* Countdown Bug: with no flag above them, centre the logos vertically in the main plate (y 83–175, centre 129; logo box 50 px tall) */
    ' html.no-flags #cb-logo1, html.no-flags #cb-logo2 { top: 104px !important; }';
  document.head.appendChild(st);
  function check() {
    fetch('/api/disable-flags', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) {
      document.documentElement.classList.toggle('no-flags', !!(d && d.disabled));
    }).catch(function () {});
  }
  check(); setInterval(check, 5000);
})();
