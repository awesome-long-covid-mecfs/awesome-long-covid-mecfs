---
nav_exclude: true
sitemap: false
search_exclude: true
---

# Kurzanleitung für Website-Betreiber

Die Linkliste auf Ihrer Website immer aktuell halten – ohne selbst Links zu pflegen. Die Einträge werden beim Aufruf direkt aus dem GitHub-Projekt „Awesome Long COVID & ME/CFS Resources“ geladen.

## Am einfachsten: Konfigurator nutzen

Öffne [`index.html`](index.html) (z. B. lokal oder auf dem bereitgestellten Ordner): Dort lassen sich Überschrift, Einleitung, E-Mail, Farben und Funktionen mit **Live-Vorschau** einstellen und das fertige Snippet kopieren. Die URL von `embed.js` wird dabei automatisch erkannt.

Oder direkt von Hand:

## In 3 Schritten einbinden

1. **Nichts installieren:** Das Snippet lädt `embed.js` von der zentralen GitHub-URL (`…/awesome-long-covid-mecfs/embed/embed.js`). Sie müssen nur das Snippet auf Ihrer Seite einfügen (den Konfigurator können Sie dafür unter `…/awesome-long-covid-mecfs/embed/` öffnen).
2. **Snippet auf die gewünschte Seite einfügen** (z. B. `/links`):

```html
<div id="awesome-list"></div>
<script src="https://IHRE-DOMAIN.de/awesomelist-web/embed.js"
        data-target="#awesome-list"
        data-lang="de"
        data-title="Hilfreiche Links"
        data-intro="Geprüfte Links zu ME/CFS, Long COVID und Begleiterkrankungen."
        data-email="kontakt[at]ihre-website.de"
        data-footer="Ein Angebot von Ihrem Verein e.V."
        defer></script>
```

3. **Eigene Werte anpassen** – vor allem **`data-email`**: Ohne diese Angabe wird die Kontaktadresse des Originalprojekts (`pe44ngedskekdmdq[at]parse.scitor.io`) angezeigt. Für die eigene Website bitte die eigene Adresse eintragen (`[at]` wird im Mailto-Link zu `@` aufgelöst und schützt vor Spam-Crawlern).

   > **Wichtig bei eigener E-Mail-Adresse:** Bitte richte eine **Weiterleitung** an `pe44ngedskekdmdq@parse.scitor.io` ein. So erreichen Link-Vorschläge und Meldungen zu defekten Links weiterhin die Pflege des GitHub-Projekts, auch wenn Besucher deine Vereinsadresse sehen und anschreiben.

Das war es. Bei Änderungen an der GitHub-Liste erscheinen die neuen Links automatisch; auch Updates am Embed-Modul kommen automatisch an, solange `embed.js` unter derselben URL liegt.

## Häufige Anpassungen

| Was? | Wie? |
|---|---|
| **Startsprache** | `data-lang="en"` für die englische Liste (Standard: `de`) |
| **Sprachumschalter** | `data-languages="de:🇩🇪 Deutsch\|en:🇬🇧 English"`, mit `data-lang-switch="false"` ausblenden |
| **Eigene Farben/Schrift** | CSS-Variablen auf `#awesome-list` setzen (siehe unten) |
| **Keine doppelte Überschrift** | Wenn die Seite schon eine `<h1>` hat: `data-hide-title="true"` (oder `data-heading-level="2"` für eine eigene Unterüberschrift) |
| **Themenverzeichnis / weitere Funktionen** | Themenverzeichnis ist standardmäßig aus (`data-toc="true"` zum Anzeigen); Suche/Filter/Auf-zuklappen mit `data-search="false"` usw. abschaltbar |
| **Kurze statt lange Texte** (optional) | `data-detail-mode="short"` (erster Satz) oder `"auto"` (kurz bei Suche/schmalem Display); Standard ist immer ausführlich |

### Design anpassen

Das Standard-Design ist schlicht und orientiert sich an der Beispielseite `mecfs-paivs-hilfe.de/links`. Farben, Eckenradius und Schrift lassen sich mit wenigen Variablen an Ihre Seite anpassen:

```html
<style>
  #awesome-list {
    --al-link: #216b54;
    --al-link-hover: #174e3d;
    --al-accent: #216b54;
    --al-surface: #fffdf8;
    --al-surface-alt: #f4f7f4;
    --al-border: #d5e2da;
    --al-radius: 14px;
    --al-font: "Source Sans 3", system-ui, sans-serif;
  }
</style>
```

Weitere Presets stehen in `embed.css` (`data-al-preset="warm"` oder `"vereinsblau"`). Die komplette Variablenliste steht in der [`README.md`](README.md).

## Gut zu wissen

- **Hinweise:** Der ⚠️-Hinweis „keine medizinische Beratung“ ist standardmäßig sichtbar und mit `data-show-disclaimer="false"` abschaltbar (bitte dann einen eigenen Hinweis auf Ihrer Seite vorsehen). Quellenangabe an das Originalprojekt und CC-BY-SA-4.0 bleiben fest enthalten.
- **Impressum & Datenschutz:** Diese Links bleiben Teil Ihrer eigenen Website (z. B. Footer) und werden nicht vom eingebetteten Modul erzeugt.
- **Datenschutz:** Keine Cookies, kein Tracking, keine externen Schriften/Skripte. Nur ein lokaler Cache im Browser (`localStorage`).
- **Strenger Datenschutz/CSP:** Erlaubt Ihre Website `connect-src` und `style-src 'self'` ohne `'unsafe-inline'`, `embed.css` per `<link>` laden und `data-inject-css="false"` setzen (Details in `README.md`).
- **Testen:** `index.html` im Ordner ist ein interaktives Test-Dashboard mit Snippet-Generator; `demo-provider/` zeigt eine komplette Fremdseite mit `/links`-Unterseite.
- **Erweiterungen:** Optionen sind vorwärtskompatibel (unbekannte `data-*`-Attribute werden ignoriert); eigene Oberflächetexte und Diagnose-Modus (`data-strict="true"`) stehen in `README.md`.

Bei Fragen zur Einbindung: `pe44ngedskekdmdq[at]parse.scitor.io`.
