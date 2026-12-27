---
nav_exclude: true
sitemap: false
search_exclude: true
---

# Demo: third-party site with a `/links` subpage

A fictional association website (`ME/CFS Selbsthilfe Nord e.V.`) demonstrating how another organization can embed the resource list on its own site:

- `index.html` – the association's home page with navigation and its own design
- `links/index.html` – the `/links` subpage with the embedded widget, customized texts, contact address and colors

## Run locally

Im Ordner `embed/` dieses Repos:

```bash
cd embed && python3 -m http.server 8000
```

Then open:

- `http://127.0.0.1:8000/demo-provider/` → click “Link-Sammlung”
- or directly `http://127.0.0.1:8000/demo-provider/links/`

> A local HTTP server is required (not `file://`), because browsers block `fetch()` from `file://` for security reasons.

## What this demonstrates

- **Start language:** `data-lang="de"` (change to `en` to start with the English list)
- **Languages:** `data-languages="de:🇩🇪 Deutsch|en:🇬🇧 English"` – add further languages e.g. `|fr:🇫🇷 Français` (requires `links-fr.md` in the repo; filenames can be overridden with `data-files-fr="..."`)
- **Own content:** heading and intro (`data-title` / `data-intro`), `data-email` (default would be the project address), `data-footer` – all configurable through the script tag
- **No duplicate heading:** the widget supplies its own heading (`Hilfreiche Links`) and intro; no separate page header block
- **Own design:** CSS variables `--al-*` on `#links` (colors follow the association's styling)
- **Features:** search, marker filter, language switcher, expand/collapse; categories collapsed by default, no topic block (descriptions always full)

For use on a live site, replace `src="../../embed.js"` with the permanent URL of the provided `embed.js` (see `../README.md`). If you display your own `data-email`, please set up forwarding to `pe44ngedskekdmdq@parse.scitor.io`.

For your own configuration (texts, colors, snippet), use the portable [configurator](../index.html) with live preview.
