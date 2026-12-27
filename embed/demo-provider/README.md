---
nav_exclude: true
sitemap: false
search_exclude: true
---

# Demo: Fremdseite mit `/links`-Unterseite

Eine fiktive Vereinswebsite (`ME/CFS Selbsthilfe Nord e.V.`), die zeigt, wie ein anderer Anbieter die Awesome-Liste auf einer eigenen Unterseite bereitstellt:

- `index.html` – Startseite des Demo-Vereins mit Navigation und eigenem Design
- `links/index.html` – die Unterseite `/links` mit eingebetteter Linkliste

## Lokal starten

Im Ordner `/home/max/Coding/awesomelist-web`:

```bash
python3 -m http.server 8000
```

Dann im Browser öffnen:

- `http://127.0.0.1:8000/demo-provider/` → Startseite, auf „Link-Sammlung“ klicken
- oder direkt `http://127.0.0.1:8000/demo-provider/links/`

> Ein lokaler HTTP-Server ist nötig (nicht `file://`), weil Browser `fetch()` von `file://` aus aus Sicherheitsgründen blockieren.

## Was hier demonstriert wird

- **Startsprache vorgeben:** `data-lang="de"` (z. B. auf `en` ändern, um mit der englischen Liste zu starten)
- **Sprachen konfigurieren:** `data-languages="de:🇩🇪 Deutsch|en:🇬🇧 English"` – weitere Sprachen einfach ergänzen, z. B. `|fr:🇫🇷 Français` (Datei `links-fr.md` im GitHub-Repo erforderlich; Dateinamen ggf. mit `data-files-fr="..."` überschreiben)
- **Eigene Inhalte:** Überschrift und Einleitung (`data-title` / `data-intro`), `data-email` (Standard wäre die Projektadresse), `data-footer` – alle über das Script-Tag anpassbar
- **Keine doppelte Überschrift:** die Hostseite hat keinen eigenen Seitenkopf mehr; `Hilfreiche Links` und der Einleitungstext kommen direkt aus dem Embed
- **Eigenes Design:** CSS-Variablen `--al-*` auf `#links` (Farben passen sich dem Vereinsauftritt an)
- **Funktionen:** Suche, Marker-Filter, Sprachumschalter, Auf-/Zuklappen; alle Kategorien standardmäßig eingeklappt, kein Themenblock (Beschreibungen immer ausführlich)

Wenn die Seite später live geht, `src="../../embed.js"` durch die dauerhaft erreichbare URL der bereitgestellten `embed.js` ersetzen (siehe `../README.md`). Bei eigener `data-email` bitte eine Weiterleitung an `pe44ngedskekdmdq@parse.scitor.io` einrichten.

Für die eigene Konfiguration (Texte, Farben, Snippet) steht der portable [Konfigurator](../index.html) mit Live-Vorschau bereit.
