// lib/theme.js — shared accessor for the global broadcast theme
// (M8 = 'playoffs' / MCT). Backs routes/devapi.js's
// GET/POST /api/theme AND routes/overlayStyles.js's theme-scoped
// overrides — both must agree on what "the current theme" is.
const fs   = require('fs');
const path = require('path');

const THEME_FILE    = path.join(__dirname, '..', 'data', 'theme.json');
const THEME_DEFAULT = 'playoffs';
/* 'playoffs' is the M8 theme (internal key kept so saved layouts / the playoffs asset folders keep working); 'mct' starts as a clone of it. */
const THEME_VALID   = ['playoffs', 'mct'];

function getTheme() {
  try {
    const raw = JSON.parse(fs.readFileSync(THEME_FILE, 'utf8'));
    return THEME_VALID.includes(raw.theme) ? raw.theme : THEME_DEFAULT;
  } catch (e) {
    return THEME_DEFAULT;
  }
}

function setTheme(theme) {
  const t = THEME_VALID.includes(theme) ? theme : THEME_DEFAULT;
  fs.writeFileSync(THEME_FILE, JSON.stringify({ theme: t }));
  return t;
}

/* Which team/player roster file the pages use (GET/POST /api/roster):
   MCT theme -> data/mctroster.json; M8 theme -> data/m8roster.json ('main') or data/m8wildcardroster.json ('wildcard'), chosen in Settings (data/m8_roster.json). */
const M8_ROSTER_FILE = path.join(__dirname, '..', 'data', 'm8_roster.json');
function getM8Roster() {
  try { return JSON.parse(fs.readFileSync(M8_ROSTER_FILE, 'utf8')).which === 'wildcard' ? 'wildcard' : 'main'; } catch (e) { return 'main'; }
}
function setM8Roster(which) {
  const w = which === 'wildcard' ? 'wildcard' : 'main';
  fs.writeFileSync(M8_ROSTER_FILE, JSON.stringify({ which: w }));
  return w;
}
function rosterFileName() {
  if (getTheme() === 'mct') return 'mctroster.json';
  return getM8Roster() === 'wildcard' ? 'm8wildcardroster.json' : 'm8roster.json';
}

module.exports = { getTheme, setTheme, getM8Roster, setM8Roster, rosterFileName, THEME_DEFAULT, THEME_VALID };
