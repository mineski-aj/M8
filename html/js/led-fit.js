/* LED pages (LEDLineup.html, HomeLineup.html, AwayLineup.html) opened in a normal browser window: the whole scene shrinks to fit and is centred.
   Never enlarged; at the scene's own size (the vMix source / the LED) it is untouched: scale 1 at 0,0. */
function ledFit(el, w, h) {
  function fit() {
    var W = window.innerWidth, H = window.innerHeight; if (!W || !H) return;
    var z = Math.min(1, W / w, H / h);
    el.style.left = Math.max(0, Math.floor((W - w * z) / 2)) + 'px'; el.style.top = Math.max(0, Math.floor((H - h * z) / 2)) + 'px';
    el.style.transformOrigin = '0 0'; el.style.transform = z < 1 ? 'scale(' + z + ')' : 'none';
  }
  fit(); window.addEventListener('resize', fit);
}
