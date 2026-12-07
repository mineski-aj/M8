#!/usr/bin/env node
// MOV/MP4 -> WebM (VP9, keeps alpha).  Usage:
//   node Tools/convert-webm.js <file|folder> [more...] [--out <dir>] [--crf 28] [--audio] [--fps N] [--overwrite]
// Drag files/folders onto Tools/convert-webm.bat to use it without a terminal.
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const local = path.join(__dirname, 'ffmpeg');
const bin = n => fs.existsSync(path.join(local, n + '.exe')) ? path.join(local, n + '.exe') : n;
const FF = bin('ffmpeg'), FP = bin('ffprobe');

const args = process.argv.slice(2), inputs = [];
let out = null, crf = 28, audio = false, fps = null, overwrite = false;
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '--out') out = args[++i];
  else if (a === '--crf') crf = +args[++i];
  else if (a === '--fps') fps = +args[++i];
  else if (a === '--audio') audio = true;
  else if (a === '--overwrite') overwrite = true;
  else inputs.push(a);
}
if (!inputs.length) { console.log('Usage: node convert-webm.js <file|folder> [...] [--out dir] [--crf 28] [--audio] [--fps N] [--overwrite]'); process.exit(1); }

const files = [];
for (const p of inputs) {
  if (!fs.existsSync(p)) { console.log('Not found:', p); continue; }
  if (fs.statSync(p).isDirectory()) fs.readdirSync(p).filter(f => /\.(mov|mp4|m4v|mkv|avi)$/i.test(f)).sort().forEach(f => files.push(path.join(p, f)));
  else files.push(p);
}
let ok = 0, fail = 0;
for (const f of files) {
  const dest = path.join(out || path.dirname(f), path.basename(f, path.extname(f)) + '.webm');
  if (fs.existsSync(dest) && !overwrite) { console.log('skip (exists):', dest); continue; }
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  const pf = spawnSync(FP, ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=pix_fmt', '-of', 'csv=p=0', f], { encoding: 'utf8' }).stdout.trim();
  const alpha = /^(yuva|rgba|bgra|argb|abgr|gbra|ya)/.test(pf);
  const a = ['-y', '-v', 'error', '-stats', '-i', f];
  if (fps) a.push('-r', String(fps));
  a.push('-c:v', 'libvpx-vp9', '-pix_fmt', alpha ? 'yuva420p' : 'yuv420p', '-crf', String(crf), '-b:v', '0',
         '-row-mt', '1', '-deadline', 'good', '-cpu-used', '2', '-auto-alt-ref', '0');
  a.push(...(audio ? ['-c:a', 'libopus', '-b:a', '128k'] : ['-an']));
  a.push(dest);
  console.log(`\n${path.basename(f)}  [${pf}${alpha ? ', alpha kept' : ''}]`);
  const r = spawnSync(FF, a, { stdio: 'inherit' });
  if (r.status === 0) { ok++; console.log('  ->', dest, (fs.statSync(dest).size / 1048576).toFixed(2) + ' MB'); }
  else { fail++; console.log('  FAILED'); }
}
console.log(`\nDone: ${ok} converted, ${fail} failed.`);
