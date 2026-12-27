'use strict';

/** Absichern der Snippet-Generierung gegen CSS-/HTML-Injection (Review S2). */
const assert = require('node:assert/strict');
const C = require('../configurator.js');

const baseCfg = { lang: 'en', title: 'Helpful Links' };

// Ungültige / gefährliche CSS-Werte werden verworfen
const attacks = [
  '</style><script>alert(1)</' + 'script>',
  '#2563eb; background: url(evil)',
  'red} body {display:none',
  'expression(alert(1))',
  'url(javascript:alert(1))'
];
attacks.forEach(function (bad) {
  assert.equal(C.sanitizeValue('link', bad), '', 'Link-Farbe nicht abgesichert: ' + bad);
  assert.equal(C.sanitizeValue('font', bad), '', 'Schrift nicht abgesichert: ' + bad);
  assert.equal(C.sanitizeValue('radius', bad), '', 'Radius nicht abgesichert: ' + bad);
  const snippet = C.buildSnippet(baseCfg, { link: bad, font: bad, radius: bad }, 'https://example.org/embed.js', '');
  assert.ok(!snippet.includes('<script>alert'), 'Snippet enthält aktives Script');
  assert.ok(!snippet.includes('</style><'), 'Snippet durchbricht style-Tag');
});

// Gültige Werte und abgeleitete Farben
assert.equal(C.sanitizeValue('link', '#216b54'), '#216b54');
assert.equal(C.sanitizeValue('radius', '14px'), '14px');
assert.equal(C.sanitizeValue('font', '"Source Sans 3", system-ui'), '"Source Sans 3", system-ui');
const derived = C.derivedColors({ link: '#216b54' });
assert.equal(derived['link-hover'], '#1a5643');
assert.equal(derived['accent'], '#216b54');
assert.equal(derived['accent-soft'], '#e4edea');

const snippet = C.buildSnippet(baseCfg, { link: '#216b54' }, 'https://example.org/embed.js', '');
assert.ok(snippet.includes('--al-link: #216b54;'));
assert.ok(snippet.includes('--al-link-hover: #1a5643;'));
assert.ok(snippet.includes('--al-accent: #216b54;'));
assert.ok(snippet.includes('--al-accent-soft: #e4edea;'));
assert.ok(snippet.includes('data-title="Helpful Links"'));
assert.ok(snippet.includes('src="https://example.org/embed.js"'));

// Attribut-Escaping
const escaped = C.buildSnippet({ title: 'A "quote" & <tag>' }, {}, 'https://example.org/embed.js', '');
assert.ok(escaped.includes('data-title="A &quot;quote&quot; &amp; &lt;tag&gt;"'));
assert.ok(!escaped.includes('<tag>'));

// Manifest-Standardwert wird nicht ins Snippet geschrieben
const withManifest = C.buildSnippet({ lang: 'en', languages: 'de:🇩🇪 Deutsch|en:🇬🇧 English' }, {}, 'https://example.org/embed.js', 'de:🇩🇪 Deutsch|en:🇬🇧 English');
assert.ok(!withManifest.includes('data-languages='));

// Review #1/#2: Snippet und Derived-Colors sind themengescoped
assert.ok(snippet.includes('#awesome-list[data-al-theme="light"]'), 'Snippet nicht auf light gescoped');
const darkDerived = C.derivedColors({ link: '#216b54' }, 'dark');
assert.equal(darkDerived['link-hover'], C.tint(darkDerived.link, 0.2));
assert.equal(darkDerived['accent-soft'], C.shade(darkDerived.link, 0.3));
const darkSnippet = C.buildSnippet({ theme: 'dark', title: 'Helpful Links' }, { link: '#216b54', surface: '#fffdf8' }, 'https://example.org/embed.js', '');
assert.ok(darkSnippet.includes('#awesome-list[data-al-theme="dark"]'));
assert.ok(!darkSnippet.includes('--al-surface: #fffdf8'), 'Helle Fläche überschreibt Dark');
assert.ok(darkSnippet.includes('--al-link-hover: ' + darkDerived['link-hover']));
const autoSnippet = C.buildSnippet({ theme: 'auto' }, { link: '#216b54' }, 'https://example.org/embed.js', '');
assert.ok(autoSnippet.includes('prefers-color-scheme: light'));
assert.ok(autoSnippet.includes('prefers-color-scheme: dark'));

// Warm-Preset + Superdark: Linkfarbe wird für Kontrast aufgehellt
const warmDark = C.derivedColors({ link: '#8a4b20' }, 'superdark');
assert.ok(C.contrast(warmDark.link, '#0a0a0a') >= 4.5, 'Linkkontrast im Superdark zu niedrig: ' + C.contrast(warmDark.link, '#0a0a0a'));
assert.equal(warmDark['link-hover'], C.tint(warmDark.link, 0.2));

console.log('Konfigurator-Tests bestanden.');
