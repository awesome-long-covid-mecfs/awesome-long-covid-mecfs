---
nav_exclude: true
sitemap: false
search_exclude: true
---

# Awesome Long COVID & ME/CFS – Web-Erweiterung (Embed)

Ein **eigenständiges, wiederverwendbares Web-Modul**, mit dem andere Websites, Vereine oder Initiativen die kuratierte Linkliste aus
[`awesome-long-covid-mecfs/awesome-long-covid-mecfs`](https://github.com/awesome-long-covid-mecfs/awesome-long-covid-mecfs)
auf der eigenen Seite bereitstellen können – mit aktuellen Links direkt aus dem GitHub-Repo, eigenen Texten, Kontaktdaten und eigenem Design.

- **Kein Build, kein Framework, keine externen Abhängigkeiten:** eine Datei (`embed.js`), reines Vanilla-JS/CSS.
- **Immer aktuell:** die Daten werden beim Aufruf aus dem GitHub-Repo geladen (mit HTTP-Cache + localStorage/Stale-while-revalidate).
- **Automatische Updates des Moduls:** wird `embed.js` an einer stabilen URL bereitgestellt (z. B. GitHub Pages oder Unterordner der eigenen Website), erhalten alle Einbettungen Änderungen am Modul, ohne dass Seitenbetreiber eine neue Version einspielen müssen.
- **Keine Änderungen am `awesome-long-covid-mecfs`-Repo nötig.**

## Schnellstart

```html
<div id="awesome-list"></div>
<script src="https://DEINE-DOMAIN/awesomelist-web/embed.js"
        data-target="#awesome-list"
        data-lang="de"
        defer></script>
```

Ohne `data-target` fügt das Skript den Container direkt vor sich selbst ein. Mehrere Listen auf einer Seite sind möglich (je eigener Container + `data-target`).

- **[INTEGRATION.md](INTEGRATION.md)** – kurze 3-Schritte-Anleitung für Website-Betreiber (Snippet, E-Mail, Design)
- **`index.html` – Konfigurator mit Live-Vorschau und Snippet-Generator:** Texte, Farben, Funktionen einstellen und fertiges Snippet kopieren; die URL von `embed.js` wird automatisch erkannt. Kann zusammen mit `embed.js`/`embed.css` an Betreiber weitergegeben oder mitgehostet werden.
- `examples/minimal.html` – minimale Integration in einer Zeile
- `demo-provider/` – realistische Fremdseite (fiktiver Verein) mit Startseite und `/links`-Unterseite zum lokalen Ausprobieren (siehe `demo-provider/README.md`)

## Konfiguration

Alle Optionen werden als `data-*`Attribute am `<script>`-Tag (oder am Ziel-Container) gesetzt. Alternativ kann `window.AwesomeListConfig = { ... }` globale Defaults setzen; Script-Attribute überschreiben diese.

| Attribut | Default | Bedeutung |
|---|---|---|
| `data-target` | – | CSS-Selector des Containers; leer → automatisch vor dem Script-Tag |
| `data-lang` | `de` | **Startsprache** der Liste (muss in `data-languages` enthalten sein, z. B. `en`) |
| `data-languages` | `de:🇩🇪 Deutsch\|en:🇬🇧 English` | Verfügbare Sprachen als `Code:Label`, getrennt mit `\|`; bestimmt den Sprachumschalter. Neue Sprache: `\|fr:🇫🇷 Français` ergänzen (Datei `links-fr.md` im Repo) |
| `data-files-<code>` | `links-<code>.md` | Dateiname einer Sprache überschreiben, z. B. `data-files-fr="links-fr.md"` |
| `data-repo` | `awesome-long-covid-mecfs/awesome-long-covid-mecfs` | GitHub-Repo für die Datenquelle |
| `data-branch` | `main` | Branch |
| `data-source` | leer | Überschreibt die Basis-URL, z. B. `https://cdn.jsdelivr.net/gh/awesome-long-covid-mecfs/awesome-long-covid-mecfs@main` |
| `data-title` | H1 aus Markdown | Eigene Überschrift |
| `data-intro` | – | Eigener Einleitungstext; erlaubt `**fett**`, `` `code` `` und `[Text](URL)` |
| `data-email` | `pe44ngedskekdmdq[at]parse.scitor.io` | Kontaktadresse (Standard: Projektkontakt, bitte für die eigene Website überschreiben); `[at]` wird im `mailto:`-Link zu `@` (Spamschutz) |
| `data-heading-level` | `1` | Überschriften-Ebene des Widget-Titels (1–3); auf Seiten mit eigener `<h1>` auf `2` setzen |
| `data-hide-title` | `false` | Widget-Überschrift ganz ausblenden, wenn die Hostseite schon eine Überschrift hat |
| `data-show-disclaimer` | `true` | ⚠️-Hinweis „keine medizinische Beratung“ im Kopf anzeigen; `false` blendet ihn aus (die Hostseite sollte dann einen eigenen Hinweis haben) |
| `data-footer` | – | Zusätzlicher Footer-Text (Simple Markdown) |
| `data-theme` | `light` | `light` (Standard, helle Flächen), `dark`, `auto` (folgt `prefers-color-scheme`) |
| `data-search` | `true` | Suchfeld |
| `data-filter` | `true` | Dropdown-Filter nach Quellenart (mit Anzahl) |
| `data-toc` | `false` | Optionales Themenverzeichnis mit Themen und Linkzahlen (`true` zum Anzeigen) |
| `data-lang-switch` | `true` | Umschalter Deutsch/Englisch (lädt die andere Sprache bei Bedarf nach) |
| `data-expand-controls` | `true` | „Alle auf-/zuklappen“ |
| `data-detail-mode` | `full` | `full` (Standard: immer vollständige Beschreibung), `auto` (kurz bei Suche/Filter oder schmalem Container), `short` (nur erster Satz) |
| `data-cache-ttl` | `300` | Cache-Dauer in Sekunden im `localStorage` (`0` = kein lokaler Cache und `cache: 'no-cache'` für sofortige Aktualität) |
| `data-strict` | `false` | Gibt ungestützte/unerwartete Markdown-Zeilen als `console.warn` aus (Früherkennung bei Formatänderungen im Repo) |
| `data-timeout` | `15000` | Netzwerk-Timeout in ms |
| `data-inject-css` | `true` | Basis-CSS automatisch injizieren; bei strenger CSP `false` setzen und `embed.css` per `<link>` einbinden |
| `data-al-manual` | – | Nur für manuelle Initialisierung über `AwesomeList.create()` (verhindert Auto-Init) |

**Hinweis zu `data-email`:** Wird eine eigene Kontaktadresse eingetragen, sollte eine E-Mail-Weiterleitung an `pe44ngedskekdmdq@parse.scitor.io` eingerichtet werden, damit Link-Vorschläge und Meldungen bei der Projektpflege ankommen.

**Fest integriert (nicht abschaltbar):** die Quellenangabe an das GitHub-Projekt, der CC-BY-SA-4.0-Hinweis und die Marker-Textbezeichnungen (Barrierefreiheit, aus `MARKERS.md`). Der ⚠️-Hinweis ist standardmäßig an und über `data-show-disclaimer="false"` abschaltbar.

**Weitere Sprachen:** Die Sprachliste wird über `data-languages` gesteuert; die Startsprache über `data-lang`. Fehlt für eine neue Sprache noch eine Übersetzung der Oberflächentexte (Suche, Filter etc.), wird automatisch auf Deutsch zurückgefallen – die Übersetzungen stehen in `I18N` in `embed.js` und können bei Bedarf ergänzt werden.

## Design anpassen

Am einfachsten über [`index.html`](index.html): dort Farben, Radius und Schrift per Vorschau ausprobieren (inkl. Presets „Standard“, „Warm“, „Vereinsblau“, „Grün“) und das fertige `<style>`-Snippet kopieren.

Manuell stehen diese Variablen zur Verfügung:

`embed.js` injiziert die Basis-Styles ganz an den Anfang von `<head>`. Eigene Regeln auf dem Container oder `.al-root` überschreiben sie daher direkt. Alle Farben, Abstände und Schriften hängen an CSS-Variablen:

```html
<style>
  #awesome-list {
    --al-accent: #2b6cb0;
    --al-link: #2b6cb0;
    --al-link-hover: #1d4e82;
    --al-surface: #fffdf8;
    --al-surface-alt: #f7f3eb;
    --al-text: #2d2a26;
    --al-muted: #665f56;
    --al-border: #e3dacb;
    --al-radius: 14px;
    --al-font: "Source Sans 3", system-ui, sans-serif;
    --al-font-size: 15px;
    --al-max-width: 1180px;
  }
</style>
```

`embed.css` ist **optional**: es enthält das vollständige Basis-Stylesheet (für `data-inject-css="false"` bei strenger CSP) sowie zwei Beispiel-Presets (`data-al-preset="warm"` und `"vereinsblau"`). Das Standard-Design ist an `mecfs-paivs-hilfe.de/links` angelehnt.

## Funktionsumfang

- Kategorien und Unterkategorien aus `links-<lang>.md`, standardmäßig alle eingeklappt, mit Anzahl der Links
- Suche in Titel, Beschreibung und Markern; Filter nach Quellenart (aus `MARKERS.md`, mit deutschen/englischen Bezeichnungen)
- Marker-Legende aus `MARKERS.md` unter den Links (Icon + englischer Marker + deutsche Bezeichnung + Bedeutung); im Kopf stehen ⚠️-Hinweis, eine hervorgehobene Kontakt-/Mitmach-Box und die senkrecht angeordnete Sprachauswahl mit dem Hinweis „Ressourcen in anderen Ländern/Sprachen“
- Vollständige Beschreibungen standardmäßig, optional Kurztext-Modus; Warn- und Hinweisboxen unter Einträgen sowie kategoriespezifische Hinweise
- Sprachumschalter: lädt nur die angeforderte Sprache (kein unnötiges Laden beider Dateien)
- Barrierefreies HTML, Tastaturfokus-Sichtbarkeit, `prefers-reduced-motion`, responsives Layout (Container Queries)

## Ladezeit & Aktualität

- Default-Quelle ist `raw.githubusercontent.com`: `Access-Control-Allow-Origin: *`, HTTP-Cache `max-age=300`, ETag und gzip (z. B. `links-de.md`: 71 KB → ~24 KB übertragen).
- Beim ersten Aufruf werden nur **zwei** kleine Dateien geladen (`links-<lang>.md` + `MARKERS.md`, ~2,6 KB). Die zweite Sprache wird erst beim Umschalten abgerufen.
- `localStorage`-Cache (5 Minuten default) mit **Stale-while-revalidate**: vorhandene Inhalte erscheinen sofort, im Hintergrund wird bei Bedarf aktualisiert. Bei Netzwerkfehler bleibt die gecachte Version sichtbar.
- Über `data-source` kann ein CDN wie jsDelivr als Basis-URL gewählt werden (`cache-control: public, max-age=604800, s-maxage=43200`).

## Erweiterbarkeit & Kompatibilität

- **Datengetrieben:** Kategorien, Einträge, Unterlinks, Warnboxen, Marker und Legende werden zur Laufzeit aus den Markdown-Dateien erzeugt – ohne kategoriebezogene Sonderfälle im Code.
- **Vorwärtskompatibel:** Unbekannte `data-*`-Attribute werden ignoriert; neue CSS-Variablen `--al-*` und Optionen ergänzen die Defaults, ohne alte Snippets zu brechen. Die aktuelle Modulversion steht am Container in `data-al-version`.
- **Eigene Oberflächetexte:** `window.AwesomeListConfig = { i18n: { de: { search: 'Eigene Suche' }, en: { ... } } }` überschreibt einzelne Texte (auch für neue Sprachen, deren UI sonst auf Deutsch zurückfällt).
- **Hosting-Versionen:** Standard ist die unversionierte URL mit automatischen Updates. Wer Breaking Changes vermeiden will, kann eine eingefrorene Kopie unter einem eigenen Versionspfad bereitstellen und gezielt umstellen.

## Bereitstellung & automatische Updates

**Geplante Standard-URL nach Übernahme in das Awesome-Repo:** Unterordner `embed/` im Repo `awesome-long-covid-mecfs/awesome-long-covid-mecfs`, veröffentlicht über GitHub Pages:

```
https://awesome-long-covid-mecfs.github.io/awesome-long-covid-mecfs/embed/embed.js
```

GitHub Pages liefert `Access-Control-Allow-Origin: *` und `cache-control: max-age=600`, die Dateien werden ohne Jekyll-Verarbeitung übernommen (keine Frontmatter nötig, keine Änderung an `_config.yml`). Der [Konfigurator](index.html) verwendet diese URL bereits als Standard, wenn er lokal geöffnet wird; wird er selbst unter dieser GitHub-Pages-URL gehostet, erkennt er sie automatisch.

**Workflow für Website-Betreiber:** Konfigurator öffnen → Texte/Farben/Funktionen einstellen → Snippet kopieren → auf der eigenen Seite einfügen. Mehr nicht.

Wird das Modul an dieser einen stabilen URL aktualisiert, erhalten **alle eingebundenen Seiten das Update automatisch**, ohne ein neues Snippet zu kopieren. Die Linkinhalte kommen ohnehin immer live aus `links-<lang>.md` / `MARKERS.md` des GitHub-Repos. Wer eine eigene, eingefrorene Version hosten möchte, kann `embed.js` in einen eigenen Versionsordner kopieren und die URL im Snippet ändern.

Für absolute Sicherheit gegen unerwartete Änderungen kann man eine Version im Pfad festlegen (z. B. `/awesomelist-web/v1/embed.js`); dann muss bei einem Update manuell umgestellt werden. Standard ist die unversionierte URL mit automatischen Updates.

## Datenschutz & Content-Security-Policy

- Keine Cookies, kein Tracking, keine externen Schriften oder Skripte; localStorage wird nur für den Daten-Cache genutzt.
- Bei einer strengen CSP müssen **zwei** Direktiven erlaubt sein:
  - `connect-src` für die Datenquelle (Standard: `https://raw.githubusercontent.com`; bei `data-source` entsprechend anpassen)
  - `style-src`: Standardmäßig injiziert `embed.js` sein CSS als `<style>`-Element, benötigt also `'unsafe-inline'` (oder eine Nonce/Hash). Mit `style-src 'self'` ohne Inline-Statements stattdessen `embed.css` per `<link>` laden und `data-inject-css="false"` setzen – das Modul kommt dann komplett ohne Inline-Styles aus.
- Relative Links innerhalb der Beschreibungen (z. B. `[Diagnosis](links-en.md#diagnosis)`) werden automatisch auf die GitHub-Dateien des Upstream-Projekts aufgelöst, damit sie auf fremden Domains nicht ins Leere laufen.

## Tests

```bash
node --check embed.js
node tests/parser.test.js
```

 Die Tests prüfen den Parser offline mit mitgelieferten Fixtures (Marker, Einträge, Kategorien, Warnhinweise, Kurztexte, URL-Sicherheit).

## Lizenz & Hinweis

Die Linkinhalte stammen aus dem Projekt [Awesome Long COVID & ME/CFS Resources](https://github.com/awesome-long-covid-mecfs/awesome-long-covid-mecfs) und stehen unter [CC BY-SA 4.0](https://github.com/awesome-long-covid-mecfs/awesome-long-covid-mecfs/blob/main/LICENSE.txt). Dieses Modul verlinkt nur auf Quellen – keine medizinische Beratung, keine Behandlungsempfehlung, keine Bewertung von Inhalten.
