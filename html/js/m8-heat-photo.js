/* M8 heatmap player photo, shared by postgame.html (Post Heatmap) and heatmap.html (Rebroadcast). */
/* head of a FUN-pose photo from its outline: top of the hair, head width and centre (shares of the picture width). A raised hand that touches the
   head is ignored by letting each row grow only as fast as a head does. */
function m8FunHead(img, from) {
  const c = document.createElement('canvas'), W = c.width = 250, H = c.height = Math.round(250 * img.naturalHeight / img.naturalWidth), g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(img, 0, 0, W, H);
  const d = g.getImageData(0, 0, W, H).data, on = (x, y) => d[(y * W + x) * 4 + 3] > 60;
  let top = -1, l = 0, r = 0;
  for (let y = from || 0; y < H && top < 0; y++) for (let x = 0; x < W; x++) if (on(x, y)) { let e = x; while (e < W - 1 && on(e + 1, y)) e++; if (e - x >= 5) { top = y; l = x; r = e; break; } x = e; }
  if (top < 0) return null;
  let max = r - l + 1, L = l, R = r, cx = (l + r) / 2;
  for (let y = top + 1; y < H && y - top < .72 * max; y++) {
    const m = Math.round((l + r) / 2); let a = m, b = m;
    if (!on(m, y)) break;
    while (a > 0 && on(a - 1, y)) a--; while (b < W - 1 && on(b + 1, y)) b++;
    if (b - a + 1 > max + 9) { b = Math.min(b, r + 3); a = Math.max(a, l - 3); }      /* a hand touching the head: grow only as fast as a head does */
    l = a; r = b; if (r - l + 1 > max) { max = r - l + 1; L = l; R = r; cx = (l + r) / 2; }
  }
  if (max < .12 * W && top < H * .3) return m8FunHead(img, top + 1);      /* only a loose wisp of hair above the head: look further down */
  return { top: top / W, w: max / W, cx: cx / W };
}
/* Draws the first picture of `urls` that loads into a transparent 860x1020 picture, so that every player's head has the PSD's size and place (hair top y 25,
   centre x 405, 337 wide), with the PSD's soft drop shadow; raised arms fade out at the map's left edge. `key` = the player: the same player again is a no-op. */
async function m8HeatPhoto(ph, key, urls) {
  if (ph.dataset.key === key && ph.dataset.blob) return;
  ph.dataset.key = key; ph.onerror = null;
  const load = u => new Promise(r => { if (!u) return r(null); const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = u; });
  let img = null;
  for (const u of urls) if ((img = await load(u))) break;
  if (ph.dataset.key !== key) return;
  const drop = () => { if (ph.dataset.blob) URL.revokeObjectURL(ph.dataset.blob); delete ph.dataset.blob; };
  const h = img && m8FunHead(img);
  if (!h) { drop(); ph.removeAttribute('src'); return; }
  const cv = document.createElement('canvas'), g = cv.getContext('2d'), w = 337 / Math.max(.18, Math.min(.25, h.w));
  cv.width = 860; cv.height = 1020; g.imageSmoothingQuality = 'high';
  g.shadowColor = 'rgba(24,23,24,.45)'; g.shadowBlur = 81; g.shadowOffsetY = 53;
  g.drawImage(img, 405 - h.cx * w, 25 - h.top * w, w, w * img.naturalHeight / img.naturalWidth);
  const f = g.createLinearGradient(715, 0, 785, 0); f.addColorStop(0, 'rgba(0,0,0,0)'); f.addColorStop(1, '#000');
  g.shadowColor = 'transparent'; g.globalCompositeOperation = 'destination-out'; g.fillStyle = f; g.fillRect(715, 0, 145, 1020);
  const url = await new Promise(r => cv.toBlob(b => r(b && URL.createObjectURL(b))));
  if (ph.dataset.key !== key || !url) return;
  drop();
  ph.dataset.blob = url; ph.style.visibility = ''; ph.src = url;
}
