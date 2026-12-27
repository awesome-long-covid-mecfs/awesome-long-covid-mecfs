'use strict';

/** Stellt sicher, dass Fallback-Marker und externes embed.css nicht vom Code divergieren. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const AL = require('../embed.js');

const dir = __dirname;
const code = fs.readFileSync(path.join(dir, '..', 'embed.js'), 'utf8');
const markersMd = fs.readFileSync(path.join(dir, '..', '..', 'MARKERS.md'), 'utf8');
const embedCss = fs.readFileSync(path.join(dir, '..', 'embed.css'), 'utf8');

// 1. FALLBACK_MARKERS <-> MARKERS.md
const fromMd = {};
markersMd.split(/\r?\n/).forEach(function (line) {
  const cells = line.split('|').map(function (s) { return s.trim(); });
  if (cells.length < 6) return;
  const key = cells[2].replace(/^`|`$/g, '');
  if (!/^\[.+\]$/.test(key)) return;
  // MARKERS.md hat eine zweisprachige Meaning-Spalte; verglichen werden Icon, Key, DE und Meaning
  fromMd[key.slice(1, -1)] = [cells[1], key.slice(1, -1), cells[3], cells[4]];
});
const fallback = {};
AL.FALLBACK_MARKERS.forEach(function (m) { fallback[m[1]] = [m[0], m[1], m[2], m[3]]; });
assert.deepEqual(Object.keys(fallback).sort(), Object.keys(fromMd).sort(), 'Fallback-Marker und MARKERS.md haben unterschiedliche Keys');
Object.keys(fromMd).forEach(function (key) {
  assert.deepEqual(fallback[key], fromMd[key], 'Fallback-Marker weicht von MARKERS.md ab: ' + key);
});

// 2. CSS-String in embed.js <-> embed.css
const m = code.match(/var CSS = \[\n([\s\S]*?)\n  \]\.join\(''\);/);
assert.ok(m, 'CSS-Block in embed.js nicht gefunden');
const baseCss = eval('[' + m[1] + ']').join('\n');
assert.ok(embedCss.includes(baseCss), 'embed.css ist nicht synchron mit dem Basis-CSS in embed.js');

console.log('Parity-Tests bestanden (' + Object.keys(fromMd).length + ' Marker, ' + baseCss.length + ' Zeichen CSS).');
