'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const AL = require('../embed.js');

const dir = path.join(__dirname, 'fixtures');
const markerData = AL.parseMarkers(fs.readFileSync(path.join(dir, 'MARKERS.txt'), 'utf8'));
const parsed = AL.parseMarkdown(fs.readFileSync(path.join(dir, 'links-de.txt'), 'utf8'), markerData);

// MARKERS.md
assert.equal(markerData.order.length, 4);
assert.equal(markerData.byKey.Study.icon, '📄');
assert.equal(markerData.byKey.Study.de, 'Studie');
assert.equal(markerData.byKey.Authority.meaningEn, 'Official body');

// Kategorien & Zählung
assert.equal(parsed.title, 'Awesome Long COVID & ME/CFS Resources – Deutsch');
assert.equal(parsed.categories.length, 2);
assert.equal(parsed.categories[0].title, 'Erste Schritte');
assert.equal(parsed.categories[0].count, 2);
assert.equal(parsed.categories[1].title, 'Diagnostik');
assert.equal(parsed.categories[1].count, 2);
assert.equal(parsed.categories[1].children.length, 2);
assert.equal(parsed.categories[1].children[0].callouts.length, 1);
assert.equal(parsed.categories[1].children[1].paragraphs.length, 1);
assert.equal(parsed.categories[1].children[0].callouts[0].type, 'info');
assert.ok(parsed.categories[0].id.startsWith('kat-'));
assert.notEqual(parsed.categories[0].id, parsed.categories[1].id);

// Einträge
assert.equal(parsed.totalEntries, 4);
const e0 = parsed.entries[0];
assert.equal(e0.title, 'Long-COVID-Informationsflyer');
assert.equal(e0.url, 'https://www.bmg-longcovid.de/service/downloads/informationsflyer');
assert.deepEqual(e0.markers, ['Authority']);
assert.equal(e0.warning, '');

const e1 = parsed.entries[1];
assert.deepEqual(e1.markers, ['Collection', 'Outdated']);
assert.equal(e1.description, 'Erster Satz mit [Verweis](https://example.org/b) und Details. Zweiter Satz.');
assert.match(e1.warning, /veraltet/);
assert.equal(e1.short, 'Erster Satz mit Verweis und Details.');

assert.deepEqual(parsed.entries[3].sublinks, [{ title: 'Deutsche Übersetzung (PDF)', url: 'https://example.org/funcap.pdf' }]);

assert.equal(parsed.entries[2].markers.length, 1);
assert.equal(parsed.entries[2].markers[0], 'Study');

// Hilfsfunktionen
assert.equal(AL.slugify('Recht & Anträge'), 'recht-und-antrage');
assert.equal(AL.slugify('hEDS / Hypermobilität'), 'heds-hypermobilitat');
assert.equal(AL.makeShort('Kurzer Satz mit [Link](https://example.org/very/long/url.de). Danach mehr.', 150), 'Kurzer Satz mit Link. Danach mehr.');

// data-default-open="first": nur erste Top-Level-Kategorie offen
const fakeScript = { attributes: [{ name: 'data-default-open', value: 'first' }, { name: 'data-lang', value: 'de' }] };
assert.equal(AL.readConfig(fakeScript, null).defaultOpen, 'first');
assert.equal(AL.readConfig({ attributes: [{ name: 'data-default-open', value: 'true' }] }, null).defaultOpen, true);
assert.equal(AL.readConfig({ attributes: [] }, null).defaultOpen, false);

// Mitgelieferte Kurzfassungen: valide JSON, alle URLs existieren in den Listen
for (const [lang, file] of [['de', 'kurz-de.json'], ['en', 'kurz-en.json']]) {
  const kurz = JSON.parse(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'));
  const md = fs.readFileSync(path.join(__dirname, '..', '..', `links-${lang}.md`), 'utf8');
  const urls = new Set([...md.matchAll(/^- \*\*\[[^\]]*\]\((https?:\/\/[^)]+)\)/gm)].map(m => m[1]));
  assert.ok(Object.keys(kurz).length > 0, `${file} ist leer`);
  for (const [url, text] of Object.entries(kurz)) {
    assert.ok(urls.has(url), `${file}: unbekannte URL ${url}`);
    assert.ok(typeof text === 'string' && text.trim().length > 0, `${file}: leerer Kurztext für ${url}`);
  }
}

// Fallback-Marker ohne MARKERS.md
const fallback = AL.parseMarkers('');
assert.ok(fallback.order.length >= 19);
assert.equal(fallback.byKey.Guideline.de, 'Leitlinie');

// Leere/fehlerhafte Eingaben
const empty = AL.parseMarkdown('', markerData);
assert.equal(empty.totalEntries, 0);
assert.deepEqual(empty.categories, []);

// Mehrsprach-Konfiguration
const langs = AL.parseLanguages('de:🇩🇪 Deutsch|en:🇬🇧 English|fr:🇫🇷 Français|de:Duplikat|??:Ungültig');
assert.deepEqual(langs.map(l => l.code), ['de', 'en', 'fr']);
assert.equal(langs[2].label, '🇫🇷 Français');
assert.equal(AL.parseLanguages('').length, 2);

// URL-Sicherheit & relative Markdown-Links
const base = 'https://github.com/awesome-long-covid-mecfs/awesome-long-covid-mecfs/blob/main/';
assert.equal(AL.safeUrl('https://example.org/a', base), 'https://example.org/a');
assert.equal(AL.safeUrl('mailto:info@example.org', base), 'mailto:info@example.org');
assert.equal(AL.safeUrl('javascript:alert(1)', base), null);
assert.equal(AL.safeUrl('data:text/html,x', base), null);
assert.equal(AL.safeUrl('links-en.md#diagnosis', base), base + 'links-en.md#diagnosis');
assert.equal(AL.safeUrl('CONTRIBUTING-de.md', base), base + 'CONTRIBUTING-de.md');
assert.equal(AL.safeUrl('/impressum', 'http://127.0.0.1:8000/demo-provider/links/index.html'), 'http://127.0.0.1:8000/impressum');
assert.equal(AL.safeUrl('../index.html#kontakt', 'http://127.0.0.1:8000/demo-provider/links/index.html'), 'http://127.0.0.1:8000/demo-provider/index.html#kontakt');
assert.equal(AL.safeUrl('//evil.com/path', 'https://example.org/'), null);

// Konfiguration: Startsprache, Sprachliste, Datei-Overrides
const cfg = AL.normalizeConfig({ lang: 'fr', languages: 'de:DE|en:EN|fr:FR', files: { fr: 'links-fr.md' } });
assert.equal(cfg.lang, 'fr');
assert.equal(cfg.languageList.length, 3);
assert.equal(cfg.files.fr, 'links-fr.md');
const cfgFallback = AL.normalizeConfig({ lang: 'INVALID', languages: 'en:EN|de:DE' });
assert.equal(cfgFallback.lang, 'en');
const cfgBad = AL.normalizeConfig({ lang: 'INVALID', languages: 'invalid' });
assert.equal(cfgBad.lang, 'de');
assert.equal(cfgBad.languageList.length, 2);
// Sprachcode aus languages.json (z. B. fr) darf den Fallback-String verlassen
assert.equal(AL.normalizeConfig({ lang: 'fr', languages: 'de:DE|en:EN' }).lang, 'fr');
assert.deepEqual(AL.DEFAULTS.files, { markers: 'MARKERS.md' });
// N3: normalizeConfig ergänzt Defaults
assert.equal(AL.normalizeConfig({ lang: 'de' }).theme, 'light');
assert.equal(AL.normalizeConfig({ lang: 'de' }).langSwitch, true);

// URL mit Klammern im Titel-Link
const paren = AL.parseMarkdown('## Test\n\n- **[Beispiel (2025)](https://en.wikipedia.org/wiki/Foo_(bar))** — Beschreibung. 📄 [Study]\n', markerData);
assert.equal(paren.totalEntries, 1);
assert.equal(paren.entries[0].url, 'https://en.wikipedia.org/wiki/Foo_(bar)');

// Format-Diagnose (data-strict)
assert.equal(parsed.issues.length, 0);
const bad = AL.parseMarkdown('## Test\n\n##### Zu tief\n\n- **[Kaputter Eintrag](https://example.org)** ohne Trennzeichen\n', markerData);
assert.equal(bad.issues.length, 2);
assert.equal(bad.issues[0].reason, 'Heading deeper than ####');
assert.equal(bad.issues[1].reason, 'Entry format not recognized');

// Sprach-Manifest (languages.json)
const manifest = AL.parseManifest(JSON.stringify([
  { code: 'de', label: 'Deutsch', file: 'links-de.md', locale: 'de-DE', flag: '🇩🇪' },
  { code: 'en', label: 'English', file: 'links-en.md', locale: 'en-GB', flag: '🇬🇧' },
  { code: 'de', label: 'Duplikat' },
  { code: 'INVALID', label: 'Ungültig' }
]));
assert.equal(manifest.length, 2);
assert.equal(manifest[0].file, 'links-de.md');
assert.equal(manifest[1].locale, 'en-GB');
assert.equal(AL.parseManifest('not json'), null);
assert.equal(AL.parseManifest('[]'), null);

// S1: Übersprungene Überschriftenebene darf keine Einträge verlieren
const gap = AL.parseMarkdown('## A\n\n#### Unter ohne ###\n\n- **[X](https://example.org)** — Beschreibung. 📄 [Study]\n', markerData, true);
assert.equal(gap.totalEntries, 1);
assert.equal(gap.categories.length, 1);
assert.equal(gap.categories[0].children.length, 1);
assert.equal(gap.categories[0].children[0].entries.length, 1);
assert.equal(gap.issues.length, 1);

// PR #19: Manuelle Kurzfassungen (CSV mit Anführungszeichen/Kommas, Status-Filter)
const kurz = AL.parseKurzCsv('URL,Titel,Kurztext,Status\n' +
  'https://example.org/a,A,"Ein Text mit Komma, und Anführungszeichen ""X""",von-hand\n' +
  'https://example.org/b,B,Nicht manuell,automatisch\n');
assert.deepEqual(kurz, { 'https://example.org/a': 'Ein Text mit Komma, und Anführungszeichen "X"' });

// Review #5: deutsche Marker-Bedeutungen aus Fallback verfügbar
const parsedMarkers = AL.parseMarkers('| Icon | Marker (EN) | Deutsch | Meaning (EN) | Bedeutung (DE) |\n| --- | --- | --- | --- | --- |\n| 🏛️ | `[Authority]` | Behörde | Official body | Offizielle Stelle (z. B. RKI, WHO, NIH) |');
assert.equal(parsedMarkers.byKey.Authority.meaningDe, 'Offizielle Stelle (z. B. RKI, WHO, NIH)');

// Review #4: ungültige Locale im Manifest fällt auf Sprachcode zurück
const locales = AL.parseManifest(JSON.stringify([
  { code: 'de', label: 'Deutsch', locale: 'de_DE' },
  { code: 'en', label: 'English', locale: 'NOT_A_LOCALE!!!' },
  { code: 'fr', label: 'Français', locale: 'fr-CH' }
]));
assert.equal(locales[0].locale, 'de-DE');
assert.equal(locales[1].locale, 'en');
assert.equal(locales[2].locale, 'fr-CH');

console.log('Alle Parser-Tests bestanden (' + parsed.totalEntries + ' Einträge, ' + markerData.order.length + ' Marker).');
