// lib/photoFallback.js — player-photo contingency. When a requested pose photo does not exist, serve the best available
// pose of the SAME player instead (FRONT first — the go-to backup — then the other poses). Mounted before express.static, so
// every page benefits with no client change: /assets/photo/<POSE>/<ign>_<POSE>_resized.webp and
// /assets/photo/hires/<POSE>_web/<ign>_<POSE>.webp. Not a redirect: the URL stays, the bytes are the fallback (no-store, so
// dropping the real photo in later is picked up immediately). A player with no photo at all still 404s -> the page's own
// placeholder logic runs as before.
const fs = require('fs');
const path = require('path');

const PHOTO_ROOT = path.join(__dirname, '..', 'assets', 'photo');
const ORDER = ['FRONT', 'RIGHT', 'LEFT', 'FUN', 'FUN2', 'VICTORY', 'DEFEAT', 'SIGNATURE'];   // after the requested pose
const RE_SMALL = /^\/assets\/photo\/([A-Z0-9]+)\/(.+)_\1_resized\.webp$/;
const RE_HIRES = /^\/assets\/photo\/hires\/([A-Z0-9]+)_web\/(.+)_\1\.webp$/;

const small = (pose, ign) => path.join(PHOTO_ROOT, pose, ign + '_' + pose + '_resized.webp');
const hires = (pose, ign) => path.join(PHOTO_ROOT, 'hires', pose + '_web', ign + '_' + pose + '.webp');

function middleware(req, res, next) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next();
  let p;
  try { p = decodeURIComponent(req.path); } catch (e) { return next(); }
  let m = RE_SMALL.exec(p), isSmall = true;
  if (!m) { m = RE_HIRES.exec(p); isSmall = false; }
  if (!m || /[\/\\]|\.\./.test(m[2])) return next();
  const pose = m[1], ign = m[2];
  const first = isSmall ? small : hires, second = isSmall ? hires : small;
  if (fs.existsSync(first(pose, ign))) return next();                     // the real photo exists -> normal static serving
  const poses = [pose, ...ORDER].filter((x, i, a) => a.indexOf(x) === i);
  // same size variant across the poses first, then the other variant (a small file stretched is better than nothing)
  for (const fn of [first, second]) {
    for (const ps of poses) {
      const f = fn(ps, ign);
      if (fs.existsSync(f)) {
        res.set('Cache-Control', 'no-store');
        return res.sendFile(f);
      }
    }
  }
  next();
}
module.exports = middleware;
