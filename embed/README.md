---
nav_exclude: true
sitemap: false
search_exclude: true
---

# Awesome Long COVID & ME/CFS – Embeddable Widget (`embed/`)

A **standalone, reusable web module** that lets other websites, associations and initiatives publish the curated resource list from [`awesome-long-covid-mecfs/awesome-long-covid-mecfs`](https://github.com/awesome-long-covid-mecfs/awesome-long-covid-mecfs) on their own pages – with live links directly from the GitHub repo, custom texts, contact address and design.

- **No build, no framework, no external dependencies:** one script (`embed.js`), vanilla HTML/CSS/JS.
- **Always current:** data is fetched from the GitHub repo on page load (HTTP cache + `localStorage` / stale-while-revalidate).
- **Automatic module updates:** `embed.js` is served from one stable URL (GitHub Pages under `embed/`), so updates reach every embedding site without operators replacing their snippet.
- **No changes to the resource lists required.**

## Start here

- **[INTEGRATION.md](INTEGRATION.md)** – short 3-step guide for website owners (snippet, email, design)
- **`index.html` – Configurator with live preview and snippet generator:** set texts, colors and features and copy the finished snippet; when hosted publicly, the `embed.js` URL is detected automatically (locally it defaults to the GitHub Pages URL). Can be hosted or handed to site owners together with `embed.js`, `configurator.js` and `languages.json` (`embed.css` is only needed for strict CSP).
- `examples/minimal.html` – minimal standalone example
- `demo-provider/` – realistic example of a third-party site with a home page and `/links` subpage

## Quick start

```html
<div id="awesome-list"></div>
<script src="https://awesome-long-covid-mecfs.github.io/awesome-long-covid-mecfs/embed/embed.js"
        data-target="#awesome-list"
        data-lang="en"
        defer></script>
```

Without `data-target`, the script inserts a container directly before itself. Multiple widgets per page are supported (one container + `data-target` each).

## Configuration

All options are set as `data-*` attributes on the `<script>` tag (or on the target container). `window.AwesomeListConfig = { ... }` provides global defaults; script/container attributes override them.

| Attribute | Default | Meaning |
|---|---|---|
| `data-target` | – | CSS selector of the container; empty → insert before the script tag |
| `data-lang` | `de` | **Start language**: a code from `languages.json` or `data-languages` (e.g. `en`, `fr`) |
| `data-languages` | from [`languages.json`](languages.json) (fallback `de:🇩🇪 Deutsch\|en:🇬🇧 English`) | Override the available languages as `Code:Label`, separated by `\|` |
| `data-files-<code>` | from [`languages.json`](languages.json) (`links-<code>.md`) | Override the filename for a language, e.g. `data-files-fr="links-fr.md"` |
| `data-languages-url` | `<repo>/embed/languages.json` | Direct URL to the language manifest (for custom hosting) |
| `data-repo` | `awesome-long-covid-mecfs/awesome-long-covid-mecfs` | GitHub repository for the data source |
| `data-branch` | `main` | Branch |
| `data-source` | empty | Override the base URL, e.g. `https://cdn.jsdelivr.net/gh/awesome-long-covid-mecfs/awesome-long-covid-mecfs@main` |
| `data-title` | H1 from Markdown | Custom heading |
| `data-intro` | – | Custom intro text; supports `**bold**`, `` `code` `` and `[Text](URL)` |
| `data-email` | `pe44ngedskekdmdq[at]parse.scitor.io` | Contact address (default: project contact, please override on your site); `[at]` becomes `@` in the `mailto:` link |
| `data-footer` | – | Additional footer text (simple Markdown) |
| `data-heading-level` | `1` | Heading level of the widget title (1–3); use `2` when the host page already has an `<h1>` |
| `data-hide-title` | `false` | Hide the widget heading entirely when the host page provides one |
| `data-show-disclaimer` | `true` | Show the ⚠️ “not medical advice” notice in the header; `false` hides it (the host site should then provide its own notice) |
| `data-theme` | `light` | `light` (default, light surfaces), `dark`, `auto` (follows `prefers-color-scheme`), `superdark` (very dark for light-sensitive users) |
| `data-search` | `true` | Search field |
| `data-filter` | `true` | Dropdown filter by source type (with counts) |
| `data-toc` | `false` | Optional topic list with link counts (`true` to show) |
| `data-lang-switch` | `true` | Language switcher (the two lists contain **different** resources, not translations) |
| `data-expand-controls` | `true` | “Expand all / Collapse all” buttons |
| `data-default-open` | `false` | Initial state of categories: `false` = all collapsed, `true` = all expanded on load |
| `data-detail-mode` | `full` | `full` (default: always full descriptions), `auto` (short while searching/filtering or in narrow containers), `short` (first sentence only) |
| `data-kurz-url` / `data-kurz-format` | – / `json` | Optional CORS-enabled URL with hand-written short texts (JSON `{url: text}` or CSV `URL,Titel,Kurztext,Status` with `Status=von-hand`), applied by entry URL |
| `data-text-toggle` | `false` | Opt-in button to switch between full and short descriptions |
| `data-theme-toggle` | `false` | Opt-in button to cycle through `auto/light/dark/superdark` |
| `data-cache-ttl` | `300` | Cache duration in seconds in `localStorage` (`0` = no local cache and `cache: 'no-cache'` for immediate freshness) |
| `data-strict` | `false` | Log unsupported/unexpected Markdown lines via `console.warn` (early detection of format changes in the repo) |
| `data-timeout` | `15000` | Network timeout in ms |
| `data-inject-css` | `true` | Inject base CSS automatically; set `false` and load `embed.css` for strict CSP |
| `data-al-manual` | – | For manual initialization via `AwesomeList.create()` (disables auto-init) |

**Always included (cannot be disabled):** attribution to the GitHub project, the CC BY-SA 4.0 notice and the text markers next to the icons (accessibility, from `MARKERS.md`). The ⚠️ notice is on by default and can be turned off via `data-show-disclaimer="false"`.

**Language codes & manifest:** Filenames and attributes use lowercase two-letter **ISO 639-1 language codes** (`de`, `en`, `fr`), never country codes (`DE`, `AT`, `GB`). Regional variants belong only in `locale` front matter as BCP 47 with a hyphen (`de-DE`, `en-GB`). [`languages.json`](languages.json) in `embed/` is the single source of truth for the widget (`{ code, label, file, locale, flag }` per language) – fetched together with `MARKERS.md`, cached, with `data-languages` as fallback if unreachable. Adding a language therefore means: create `links-<lang>.md` + one entry in `languages.json` (and update the manual site pages listed in `AGENTS.md`); the widget's language switcher and file mapping follow automatically. `data-lang` sets the start language. If UI strings (search, filter, etc.) are not translated for a new language, German is used as fallback; override them via `window.AwesomeListConfig = { i18n: { fr: { search: 'Rechercher …' } } }` without editing `embed.js`.

## Design customization

The easiest way is the [configurator](index.html): try colors, radius and font with a live preview (including presets “Standard”, “Warm”, “Blue”, “Green”) and copy the generated `<style>` snippet. Custom preview colors are scoped to the chosen theme so `dark` and `auto` keep their dark tokens intact.

`embed.js` injects its base styles at the very beginning of `<head>`, so host-page rules on the container or `.al-root` win at equal specificity. In dark modes (`dark`, `superdark`, or `auto` with a dark system), `--al-bg` automatically becomes `--al-surface` so text stays readable even on a light host page; scope custom color overrides to the light theme or supply dark values:

```html
<style>
  #awesome-list[data-al-theme="light"] {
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

`embed.css` is **optional**: it contains the full base stylesheet (for `data-inject-css="false"` under strict CSP) plus two example presets (`data-al-preset="warm"` and `"vereinsblau"`). The default design is inspired by `mecfs-paivs-hilfe.de/links`.

## Features

- Categories and subcategories from `links-<lang>.md`, collapsed by default (`data-default-open="true"` to start expanded), with link counts
- Search in titles, descriptions and markers; filter by source type (from `MARKERS.md`, with German/English labels)
- Full descriptions by default, optional short-text mode; warning/info boxes under entries and category-level callouts; nested sub-links and cross-language notes
- **Manual short texts** via external JSON/CSV file (`data-kurz-url`): override automatically generated short descriptions with hand-written ones
- **Text mode toggle** (`data-text-toggle="true"`): button to switch between full and short descriptions
- **Display mode toggle** (`data-theme-toggle="true"`): button to switch between auto/light/dark/superdark
- **Superdark theme** (`data-theme="superdark"`): very dark mode for light-sensitive users
- Marker legend from `MARKERS.md` **below** the links
- Prominent contact box and short language hint (“Resources in other countries/languages”) with vertically stacked language choices
- Language switcher: loads only the requested language (no unnecessary double fetch); clicking a topic link or opening a hash URL expands the target category automatically; cross-language links inside notes (e.g. `links-en.md#open-source-projects--code`) switch to the embedded list of that language and open the target category instead of leaving the page for GitHub
- Accessible HTML, visible keyboard focus, `prefers-reduced-motion`, responsive layout (container queries), print styles

## Manual short texts (Kurzfassungen)

You can provide hand-written short descriptions for individual links via an external file. This is useful when you want more control over the short text than the automatic first-sentence extraction provides.

### JSON format

Create a JSON file mapping URLs to short texts:

```json
{
  "https://example.com/resource": "A short description of this resource.",
  "https://another-site.org/info": "Another short description."
}
```

### CSV format

Or use a CSV file with the format `URL,Titel,Kurztext,Status`:

```csv
URL,Titel,Kurztext,Status
https://example.com/resource,Example Resource,Ein kurzer Text dazu.,von-hand
https://another-site.org/info,Another Site,Eine andere kurze Beschreibung.,von-hand
```

Only entries with `Status` = `von-hand` (manual) are used.

### Usage

```html
<script src=".../embed.js"
        data-target="#awesome-list"
        data-lang="de"
        data-kurz-url="https://example.com/links-kurz.json"
        data-kurz-format="json"
        data-text-toggle="true"
        defer></script>
```

The short texts are loaded together with the resource list and applied to matching entries by URL.

### Ready-made files in this repo

Hand-written short texts in plain language are maintained for both lists and published here:

- `embed/kurz-de.json` (German, 146 entries)
- `embed/kurz-en.json` (English, 56 entries)

They are served by GitHub Pages with `Access-Control-Allow-Origin: *`, so any embedding site can use them directly, e.g.:

```html
<script src="https://awesome-long-covid-mecfs.github.io/awesome-long-covid-mecfs/embed/embed.js"
        data-target="#awesome-list"
        data-lang="de"
        data-kurz-url="https://awesome-long-covid-mecfs.github.io/awesome-long-covid-mecfs/embed/kurz-de.json"
        data-kurz-format="json"
        data-text-toggle="true"
        defer></script>
```

Use `kurz-en.json` with `data-lang="en"`. The files are generated from the source CSVs in the ME/CFS und PAIVS Hilfe e.V. repo (`links-kurz.csv` / `links-kurz-en.csv`, only `von-hand` rows) via `build_kurz_json.py --awesome-dir`. Entries without a manual short text fall back to the automatic first-sentence extraction.

## Loading performance & freshness

- Default source `raw.githubusercontent.com`: `Access-Control-Allow-Origin: *`, HTTP cache `max-age=300`, ETag and gzip (`links-de.md`: 71 KB → ~24 KB transferred).
- Only **three** small files are requested initially (`links-<lang>.md`, `MARKERS.md` ~3.5 KB, `embed/languages.json` ~200 B); the optional `data-kurz-url` file is added only when configured (must be CORS-enabled). The other language is loaded on demand when switched.
- `localStorage` cache (5 minutes by default) with **stale-while-revalidate**: cached content renders immediately, background refresh updates it if stale. On network failure the cached version stays visible.
- `data-source` can point to a CDN such as jsDelivr (`cache-control: public, max-age=604800, s-maxage=43200`).

## Extensibility & compatibility

- **Data-driven:** categories, entries, nested sub-links, callouts, markers and the legend are generated from the Markdown at runtime – no category-specific hardcoding.
- **Forward-compatible:** unknown `data-*` attributes are ignored; new CSS variables and options extend the defaults without breaking existing snippets. The module version is exposed as `data-al-version` on the container.
- **Hosting versions:** default is the unversioned auto-updating URL. Sites that want to avoid breaking changes can host a frozen copy under their own versioned path.
- **Early diagnostics:** `data-strict="true"` warns about unsupported Markdown constructs; a sanity guard keeps the cached list if a fetch yields drastically fewer entries than before.

## Hosting & automatic updates

The central URL after integration into the repository is:

```
https://awesome-long-covid-mecfs.github.io/awesome-long-covid-mecfs/embed/embed.js
```

GitHub Pages serves `Access-Control-Allow-Origin: *` and `cache-control: max-age=600`. Files without front matter in `embed/` are copied verbatim; `embed/tests` is excluded from the site build via `_config.yml`. When this one file is updated, every embedding site receives the update automatically; link content always comes live from `links-<lang>.md` / `MARKERS.md`.

## Privacy & Content-Security-Policy

- No cookies, no tracking, no external fonts or scripts; `localStorage` is used only for the data cache.
- Under a strict CSP allow:
  - `connect-src` for the data source (default `https://raw.githubusercontent.com`)
  - `style-src`: by default `embed.js` injects its CSS as a `<style>` element, requiring `'unsafe-inline'` (or a nonce/hash). With `style-src 'self'` and no inline styles, load `embed.css` via `<link>` and set `data-inject-css="false"` – the module then uses no inline styles at all.
- Relative links inside descriptions (e.g. `[Diagnosis](links-en.md#diagnosis)`) are resolved against the upstream GitHub files so they don't break on foreign domains.

## Tests

In `embed/` als Arbeitsverzeichnis:

```bash
node --check embed.js
node --check configurator.js
node tests/parser.test.js
node tests/parity.test.js
node tests/configurator.test.js
```

Unit tests cover the parser, URLs, config normalization, format diagnostics, MARKERS/CSS parity, CSV short-text parsing and theme-aware snippet sanitization with offline fixtures. The optional `tests/browser.test.js` checks cache refresh, search, filter reset, language switching, dark/superdark themes, manual short texts and XSS safety over Chrome DevTools Protocol (requires a local server rooted at `embed/` and Chrome with `--remote-debugging-port=9222`).

## Licence & notice

Content comes from [Awesome Long COVID & ME/CFS Resources](https://github.com/awesome-long-covid-mecfs/awesome-long-covid-mecfs) and is licensed under [CC BY-SA 4.0](https://github.com/awesome-long-covid-mecfs/awesome-long-covid-mecfs/blob/main/LICENSE.txt). The module only links to sources – not medical advice, no treatment recommendations, no rating of content.
