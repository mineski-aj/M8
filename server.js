// server.js — Express app entry point
const express = require('express');
const path    = require('path');

const { PORT } = require('./lib/config');

const app = express();
app.use('/ytchat/prefs', express.json({ limit: '100mb' }));  // filter-word lists can be 100k+ entries (default 100kb limit rejected them)
app.use(express.json());

// CORS
app.use((req, res, next) => {
  // Event-log traffic (overlay pages reporting, dashboard Logs tab polling)
  // is constant background chatter — keep it out of the console.
  if (!req.url.startsWith('/api/event-log')) console.log('[REQ]', req.method, req.url);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return; }
  next();
});

// Match state — inline so no router indirection
const fs         = require('fs');
const matchState = require('./lib/matchState');
const teamLineups = require('./lib/teamLineups');

function getMatchPassword() {
  try { return JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'config.json'), 'utf8')).dashboard_password || ''; }
  catch (e) { return ''; }
}

app.get('/match/state', function (req, res) {
  console.log('[match] GET /match/state');
  res.json(matchState.get());
});

app.get('/match/events', function (req, res) {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();
  matchState.addClient(res);
  req.on('close', function () { matchState.removeClient(res); });
});

app.post('/match/auth', function (req, res) {
  console.log('[match] POST /match/auth body:', req.body);
  var token = (req.body || {}).token;
  if (!token || token !== getMatchPassword()) return res.status(401).json({ ok: false });
  res.json({ ok: true });
});

app.post('/match/state', function (req, res) {
  var body  = req.body || {};
  var token = body.token;
  if (!token || token !== getMatchPassword()) return res.status(401).json({ error: 'Unauthorized' });
  delete body.token;
  matchState.set(body);
  res.json({ ok: true, state: matchState.get() });
});

// Waiting Screen TVC / Waiting Lobby countdown — server-authoritative so it
// keeps running (or stays paused) across overlay refreshes and reconnects.
app.post('/match/timer', function (req, res) {
  var body  = req.body || {};
  var token = body.token;
  if (!token || token !== getMatchPassword()) return res.status(401).json({ error: 'Unauthorized' });
  var which = body.which === 'bug' ? 'bug' : 'main';   // 'bug' = the Countdown Bug's own clock (state.bugTimer)
  if      (body.action === 'start') matchState.startTimer(which);
  else if (body.action === 'pause') matchState.pauseTimer(which);
  else if (body.action === 'set')   matchState.setTimerRemaining(body.seconds, which);
  else return res.status(400).json({ error: 'Unknown action' });
  res.json({ ok: true, state: matchState.get() });
});

// Map Selection state — read-only now (its dashboard tab was removed with the Map Selection tag); the Post scenes still
// read /mapselection/state and fall back to the Match Board map when it is empty.
const mapSelectionState = require('./lib/mapSelectionState');

app.get('/mapselection/state', function (req, res) {
  res.json(mapSelectionState.get());
});

// Team roster — one database per theme: MCT = data/mctroster.json; M8 (theme 'playoffs') = data/m8roster.json or data/m8wildcardroster.json (Settings → M8 Roster, lib/theme.js).
// GET /api/roster returns the current theme's file; POST writes to it (same dashboard password as match/standings state).
function rosterFile() {
  return path.join(__dirname, 'data', require('./lib/theme').rosterFileName());
}
// Talents (casters / panel hosts) live in their own file, data/talentroster.json: { talents: [ { name, handle } ] } (order = dropdown order,
// handle = @socials without the @). /api/roster adds them as `talents` (names) + `talentHandles` ({UPPERCASE NAME: handle}) so the pages are unchanged.
function readTalents() {
  try {
    var t = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'talentroster.json'), 'utf8')).talents || [], handles = {};
    t = t.filter(function (x) { return x && x.name; });
    t.forEach(function (x) { handles[String(x.name).toUpperCase()] = String(x.handle || '').replace(/^@+/, ''); });
    return { talents: t.map(function (x) { return String(x.name); }), talentHandles: handles };
  } catch (e) { return { talents: [], talentHandles: {} }; }
}
app.get('/api/roster', function (req, res) {
  try {
    res.set('Cache-Control', 'no-store').json(Object.assign(JSON.parse(fs.readFileSync(rosterFile(), 'utf8')), readTalents()));
  } catch (e) {
    res.status(500).json({ error: 'Could not read roster' });
  }
});
app.post('/api/roster', function (req, res) {
  var body  = req.body || {};
  var token = body.token;
  if (!token || token !== getMatchPassword()) return res.status(401).json({ error: 'Unauthorized' });
  var data = body.data;
  if (!data || typeof data !== 'object' || !data.teams || !data.players) {
    return res.status(400).json({ error: 'Payload must include teams and players' });
  }
  try {
    delete data.talents; delete data.talentHandles;   // talents are kept in data/talentroster.json, never in the team roster files
    fs.writeFileSync(rosterFile(), JSON.stringify(data, null, 2));
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: 'Could not write roster' });
  }
});

// Last-used per-team role assignment (bench swaps) — restored the next time
// that team is picked instead of resetting to mainroster.json's role-sorted
// default. Public read (the dashboard needs it right after picking a team),
// same dashboard password as match/standings state for the write.
app.get('/match/team-lineups', function (req, res) {
  res.json(teamLineups.getAll());
});

app.post('/match/team-lineups', function (req, res) {
  var body  = req.body || {};
  var token = body.token;
  if (!token || token !== getMatchPassword()) return res.status(401).json({ error: 'Unauthorized' });
  teamLineups.set(body.teamId, body.lineup);
  res.json({ ok: true });
});

// Short per-country links for browser sources: /ingame/TR -> the Ingame page for the TR sponsor set (same for /postgame/<SET>).
// Plain /ingame and /postgame mean the MAIN set. The page itself reads ?set= (html/js/sponsor-set.js).
['ingame', 'postgame', 'draft'].forEach(function (page) {
  const file = page === 'ingame' ? 'ingame.html' : page === 'draft' ? 'Draft.html' : 'postgame.html';
  app.get(['/' + page, '/' + page + '/:set'], function (req, res) {
    let set = String(req.params.set || 'MAIN').toUpperCase().replace(/[^A-Z]/g, '');
    if (set === 'ID') set = 'TR';   // old name of the TR set
    res.redirect('/html/' + file + '?set=' + (['MAIN', 'TR', 'MY', 'PH', 'TH'].includes(set) ? set : 'MAIN'));
  });
});

// Browsers ask for /favicon.ico on their own — serve the M8 logo (same file the pages link to).
app.get('/favicon.ico', function (req, res) {
  res.sendFile(path.join(__dirname, 'assets', 'common', 'favicon.ico'));
});

// Player photos: a missing pose falls back to the player's FRONT (then any other pose) — see lib/photoFallback.js
app.use(require('./lib/photoFallback'));

// Static assets — HTML files served fresh, other assets cached for 1 day
app.use(express.static(path.join(__dirname), {
  maxAge: '1d',
  index: false,
  setHeaders: function(res, filePath) {
    const p = filePath.split(path.sep).join('/'); // normalize Windows backslashes for the checks below
    if (p.endsWith('.html') || p.endsWith('.css') || p.includes('/html/js/') || /roster\.json$/.test(p) || p.includes('/assets/team/logos/') || p.includes('/assets/overlay/ingame/') || p.includes('/anniversary/')) {
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    }
  }
}));

// Routes
app.use(require('./routes/feed'));
// Before ./routes/overlay — its middleware timestamps /overlay/<key>/show|hide.
app.use(require('./routes/eventLog'));
app.use(require('./routes/overlay'));
app.use(require('./routes/fights'));
app.use(require('./routes/positions'));
app.use(require('./routes/postgame'));
app.use(require('./routes/dashboard'));
app.use(require('./routes/overlayStyles'));
app.use(require('./routes/devapi'));
app.use(require('./routes/dire'));
app.use(require('./routes/ytchat'));   // Live Comments (YouTube chat) at /ytchat/*   // built-in DiredudeAPI at /dire/api/* (DEBUG API mode)

// Debug: log unmatched routes
app.use(function (req, res, next) {
  console.log('[404]', req.method, req.url);
  next();
});

// Start pollers (kicks off setInterval loops + initial polls)
require('./lib/pollers');

app.listen(PORT, '0.0.0.0', () => {
  require('./lib/eventLog').add({ level: 'success', page: 'server', kind: 'server', msg: 'Overlay server started on :' + PORT });
  // Server restarted while API Mode is DEBUG -> bring the built-in DiredudeAPI (lib/dire.js) back up.
  require('./lib/dire').onModeChange(require('./lib/apiMode').getApiMode()).catch(function () {});
  console.log(`Overlay server running on :${PORT}`);
  console.log(`Dashboard  http://localhost:${PORT}/html/dashboard.html`);
  console.log(`API mode   ${require('./lib/apiMode').getApiMode().toUpperCase()} (built-in Dire API)`);
});
