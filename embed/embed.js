/*!
 * Awesome Long COVID & ME/CFS Resources – Embed Widget
 * Version 1.1.0
 *
 * Einbindung (eine Zeile, kein Build, keine externen Abhängigkeiten):
 *   <div id="awesome-list"></div>
 *   <script src="https://<host>/embed.js" data-target="#awesome-list" data-lang="de" defer></script>
 *
 * Datenquelle: Markdown-Dateien im GitHub-Repo awesome-long-covid-mecfs (main).
 * Lizenziert unter CC BY-SA 4.0 – Quellenangabe und Hinweis sind fest integriert.
 */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    root.AwesomeList = api;
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () { api.autoInit(); });
    } else {
      api.autoInit();
    }
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var VERSION = '1.1.0';
  var CACHE_VERSION = 'v1';
  var SOURCE_REPO = 'awesome-long-covid-mecfs/awesome-long-covid-mecfs';
  var SOURCE_BRANCH = 'main';
  var UPSTREAM_SITE = 'https://awesome-long-covid-mecfs.github.io/awesome-long-covid-mecfs/';
  var LICENSE_URL = 'https://github.com/awesome-long-covid-mecfs/awesome-long-covid-mecfs/blob/main/LICENSE.txt';

  var DEFAULTS = {
    lang: 'de',                 // Startsprache (in languages enthalten)
    languages: 'de:🇩🇪 Deutsch|en:🇬🇧 English', // Fallback, falls kein Manifest erreichbar ist
    languagesFile: 'languages.json',     // Manifest im Repo unter embed/
    languagesUrl: '',                    // optionaler direkter URL-Override für das Manifest
    repo: SOURCE_REPO,
    branch: SOURCE_BRANCH,
    source: '',                 // Basis-URL; leer => raw.githubusercontent.com/<repo>/<branch>
    files: { markers: 'MARKERS.md' }, // Sprachdateien: Manifest languages.json, Override via data-files-<code>
    target: '',                 // CSS-Selector; leer => direkt nach dem <script>-Tag einfügen
    title: '',                  // eigene Überschrift; leer => H1 aus der Markdown-Datei
    intro: '',                  // eigener Einleitungstext (Simple Markdown: **fett**, [Text](URL))
    email: 'pe44ngedskekdmdq[at]parse.scitor.io', // Standard: Projektkontakt; '[at]' wird für mailto aufgelöst
    headingLevel: 1,            // Überschriften-Ebene des Widget-Titels (1–3)
    hideTitle: false,           // Widget-Überschrift ausblenden (wenn die Hostseite schon eine hat)
    showDisclaimer: true,       // ⚠️-Hinweis im Kopf anzeigen (abschaltbar)
    footer: '',                 // zusätzlicher Footer-Text (Simple Markdown)
    theme: 'light',             // light (Standard) | dark | auto | superdark
    search: true,
    filter: true,
    toc: false,                 // Themenverzeichnis standardmäßig aus
    langSwitch: true,
    expandControls: true,
    detailMode: 'full',         // full | auto | short (Standard: immer ausführlich)
    defaultOpen: false,         // Kategorien standardmäßig ausgeklappt (true) oder eingeklappt (false)
    // NEU: Manuelle Kurzfassungs-Daten (JSON oder CSV)
    kurzUrl: '',                // URL zu Kurzfassungs-Datei (JSON: {url: kurztext} oder CSV)
    kurzFormat: 'json',         // 'json' | 'csv'
    // NEU: Textmodus-Umschalter
    textToggle: false,          // Button "Ausführlich"/"Kurz" anzeigen
    // NEU: Theme-Umschalter
    themeToggle: false,         // Theme-Button anzeigen (auto/light/dark/superdark)
    cacheTtl: 300,              // Sekunden im localStorage (0 = aus)
    injectCss: true,
    strict: false,              // Warnung bei unbekannten/ungestützten Markdown-Konstrukten
    timeout: 15000
  };

  var I18N = {
    de: {
      disclaimer: 'Wichtig: Keine medizinische Beratung und keine Behandlungsempfehlung. Wir verlinken nur auf Quellen – die Herausgeber verantworten deren Inhalt.',
      legendTitle: 'Was bedeuten die Kennzeichnungen an den Links?',
      legendHint: 'Die Kennzeichnungen nennen die Art der Quelle – eine Bewertung ist das nicht.',
      search: 'Suchen …',
      searchLabel: 'Linkliste durchsuchen',
      allTypes: 'Alle Arten',
      expandAll: 'Alle aufklappen',
      collapseAll: 'Alle zuklappen',
      links: 'Links',
      link: 'Link',
      topics: 'Themen',
      topic: 'Thema',
      results: '{n} {links} in {t} {topics}',
      noResults: 'Keine passenden Links gefunden.',
      noResultsHint: 'Versuche ein anderes Stichwort oder setze den Filter zurück.',
      resetFilter: 'Filter zurücksetzen',
      tocTitle: 'Themen',
      sourceIntro: 'Gepflegt wird die Liste im Projekt',
      license: 'Inhalt unter CC BY-SA 4.0',
      source: 'Quelle auf GitHub',
      upstreamSite: 'Zur Website der Liste',
      contact: 'Du kennst eine gute Quelle?',
      contactAction: 'Tipp per E-Mail senden',
      langHint: 'Ressourcen in anderen Ländern/Sprachen',
      loading: 'Linkliste wird geladen …',
      errorTitle: 'Die Linkliste konnte nicht geladen werden.',
      errorHint: 'Bitte prüfe die Verbindung oder versuche es erneut. Die aktuell gepflegte Liste findest du auch direkt auf der Projektwebsite.',
      retry: 'Erneut laden',
      legendIcon: 'Icon',
      legendMarker: 'Kennzeichnung',
      legendMeaning: 'Bedeutung',
      contentLang: 'Deutsch',
      contentLangShort: 'DE',
      close: 'Schließen',
      updated: 'Stand der Daten',
      backToTop: 'Zurück nach oben',
      // NEU: Textmodus-Umschalter
      textFull: 'Ausführlich',
      textShort: 'Kurz & einfach',
      textToggleLabel: 'Textlänge umschalten',
      // NEU: Theme-Umschalter
      themeAuto: 'Automatisch',
      themeLight: 'Hell',
      themeDark: 'Dunkel',
      themeSuperdark: 'Sehr dunkel',
      themeToggleLabel: 'Anzeigemodus umschalten'
    },
    en: {
      disclaimer: 'Important: Not medical advice or a treatment recommendation. We only link to sources – their publishers are responsible for the content.',
      legendTitle: 'What do the markers on the links mean?',
      legendHint: 'Markers name the type of source – they are not a rating.',
      search: 'Search …',
      searchLabel: 'Search the resource list',
      allTypes: 'All types',
      expandAll: 'Expand all',
      collapseAll: 'Collapse all',
      links: 'links',
      link: 'link',
      topics: 'topics',
      topic: 'topic',
      results: '{n} {links} in {t} {topics}',
      noResults: 'No matching links found.',
      noResultsHint: 'Try another keyword or reset the filter.',
      resetFilter: 'Reset filter',
      tocTitle: 'Topics',
      sourceIntro: 'Curated in the project',
      license: 'Content licensed under CC BY-SA 4.0',
      source: 'Source on GitHub',
      upstreamSite: 'Open upstream website',
      contact: 'Know a good source?',
      contactAction: 'Send a tip by email',
      langHint: 'Resources in other countries/languages',
      loading: 'Loading resource list …',
      errorTitle: 'The resource list could not be loaded.',
      errorHint: 'Please check your connection and try again. The current list is also available on the project website.',
      retry: 'Try again',
      legendIcon: 'Icon',
      legendMarker: 'Marker',
      legendMeaning: 'Meaning',
      contentLang: 'English',
      contentLangShort: 'EN',
      close: 'Close',
      updated: 'Data as of',
      backToTop: 'Back to top',
      // NEU: Textmodus-Umschalter
      textFull: 'Full text',
      textShort: 'Short & simple',
      textToggleLabel: 'Toggle text length',
      // NEU: Theme-Umschalter
      themeAuto: 'Automatic',
      themeLight: 'Light',
      themeDark: 'Dark',
      themeSuperdark: 'Very dark',
      themeToggleLabel: 'Toggle display mode'
    }
  };

  // Fallback-Marker, falls MARKERS.md nicht geladen werden kann (aus MARKERS.md).
  var FALLBACK_MARKERS = [
    ['🏛️', 'Authority', 'Behörde', 'Official body (e.g. RKI, WHO, NIH)', 'Offizielle Stelle (z. B. RKI, WHO, NIH)'],
    ['📊', 'Systematic review', 'Systematische Übersicht', 'Meta-analysis or review', 'Meta-Analyse oder Übersicht'],
    ['📄', 'Study', 'Studie', 'Single scientific publication', 'Einzelne wissenschaftliche Veröffentlichung'],
    ['📋', 'Guideline', 'Leitlinie', 'Recommendation by a professional body', 'Empfehlung einer Fachgesellschaft'],
    ['🤝', 'Self-help', 'Selbsthilfe', 'Patient organisation or community', 'Patientenorganisation oder Community'],
    ['💬', 'Patient story', 'Erfahrungsbericht', 'Personal experience – not scientific evidence', 'Persönliche Erfahrung – keine wissenschaftliche Evidenz'],
    ['📖', 'Professional literature', 'Fachliteratur', 'Textbook or professional literature', 'Lehrbuch oder Fachliteratur'],
    ['📌', 'Preprint', 'Preprint', 'Not peer-reviewed yet', 'Noch nicht begutachtet'],
    ['💰', 'Commercial', 'Kommerziell', 'Commercial offer, mentioned neutrally', 'Kommerzielles Angebot, neutral erwähnt'],
    ['🆓', 'Partly free', 'Teilweise kostenlos', 'Some parts are free; other parts require payment', 'Teile frei, andere kostenpflichtig'],
    ['💳', 'Membership required', 'Mitgliedschaft erforderlich', 'Full use requires paid membership', 'Volle Nutzung erfordert kostenpflichtige Mitgliedschaft'],
    ['⚠️', 'Outdated', 'Veraltet', 'Historically interesting, no longer current', 'Historisch interessant, nicht mehr aktuell'],
    ['🗂️', 'Collection', 'Sammlung', 'Curated collection of links or studies', 'Kuratierte Sammlung von Links oder Studien'],
    ['💾', 'Dataset', 'Datensatz', 'Structured research dataset or collection of research data or samples', 'Strukturierter Datensatz oder Sammlung von Forschungsdaten oder -proben'],
    ['🧰', 'Tool', 'Werkzeug', 'Web tool or software without a dedicated smartphone app', 'Web-Werkzeug oder Software ohne eigene App'],
    ['📱', 'App', 'App', 'Smartphone or tablet application', 'Smartphone- oder Tablet-App'],
    ['📣', 'Advocacy', 'Advocacy', 'Political or advocacy work', 'Politische oder Interessenvertretungsarbeit'],
    ['🎬', 'Video', 'Video', 'Video recording such as a documentary, interview or lecture', 'Videoaufzeichnung, z. B. Dokumentation oder Vortrag'],
    ['🎧', 'Podcast', 'Podcast', 'Audio programme or podcast episode', 'Audio-Sendung oder Podcast-Folge']
  ];

  var CSS = [
    /* Standard-Template: angelehnt an mecfs-paivs-hilfe.de/links (helle/dunkle Tokens) */
    '.al-root{',
    '  --al-bg:transparent;--al-surface:#fff;--al-surface-alt:#f9fafb;--al-text:#111827;',
    '  --al-muted:#6b7280;--al-link:#2563eb;--al-link-hover:#1d4ed8;--al-border:#e5e7eb;',
    '  --al-border-strong:#d1d5db;--al-accent:#2563eb;--al-accent-soft:#eff6ff;',
    '  --al-warn-bg:#fdf6e3;--al-warn-border:#ecd9a8;--al-warn-ink:#6b4a00;',
    '  --al-info-bg:#eff6ff;--al-info-border:#bfdbfe;--al-radius:12px;',
    '  --al-font:Inter,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;',
    '  --al-font-size:15px;--al-max-width:1180px;--al-shadow:0 1px 3px rgba(0,0,0,.06);',
    '  box-sizing:border-box;color:var(--al-text);background:var(--al-bg);font-family:var(--al-font);',
    '  font-size:var(--al-font-size);line-height:1.6;max-width:var(--al-max-width);margin:0 auto;padding:.5rem 1rem 2rem;',
    '  container-type:inline-size;scroll-margin-top:1rem',
    '}',
    '.al-root *, .al-root *::before, .al-root *::after{box-sizing:border-box}',
    '.al-root[data-al-theme="dark"]{',
    '  --al-bg:var(--al-surface);',
    '  --al-surface:#171e2b;--al-surface-alt:#161d2b;--al-text:#e2e6ea;--al-muted:#9aa5b1;',
    '  --al-link:#6fa8ea;--al-link-hover:#93c5fd;--al-border:#263043;--al-border-strong:#33405a;',
    '  --al-accent:#6fa8ea;--al-accent-soft:#16233a;--al-warn-bg:#211a0c;--al-warn-border:#4a3a17;',
    '  --al-warn-ink:#e8c37a;--al-info-bg:#16233a;--al-info-border:#2c3f5e;',
    '  --al-shadow:0 1px 3px rgba(0,0,0,.25)',
    '}',
    '@media (prefers-color-scheme:dark){.al-root[data-al-theme="auto"]{',
    '  --al-bg:var(--al-surface);',
    '  --al-surface:#171e2b;--al-surface-alt:#161d2b;--al-text:#e2e6ea;--al-muted:#9aa5b1;',
    '  --al-link:#6fa8ea;--al-link-hover:#93c5fd;--al-border:#263043;--al-border-strong:#33405a;',
    '  --al-accent:#6fa8ea;--al-accent-soft:#16233a;--al-warn-bg:#211a0c;--al-warn-border:#4a3a17;',
    '  --al-warn-ink:#e8c37a;--al-info-bg:#16233a;--al-info-border:#2c3f5e;',
    '  --al-shadow:0 1px 3px rgba(0,0,0,.25)',
    '}}',
    /* NEU: "Sehr dunkel"-Theme für lichtempfindliche Menschen */
    '.al-root[data-al-theme="superdark"]{',
    '  --al-bg:var(--al-surface);',
    '  --al-surface:#0a0a0a;--al-surface-alt:#111;--al-text:#e0e0e0;',
    '  --al-muted:#888;--al-link:#6fa8ea;--al-link-hover:#93c5fd;',
    '  --al-border:#222;--al-border-strong:#333;',
    '  --al-accent:#6fa8ea;--al-accent-soft:#111;',
    '  --al-warn-bg:#1a1a0a;--al-warn-border:#333;--al-warn-ink:#ccaa66;',
    '  --al-info-bg:#0a1a2a;--al-info-border:#1a2a3a;',
    '  --al-shadow:none',
    '}',
    '.al-root a{color:var(--al-link);text-decoration:none}',
    '.al-root a:hover{color:var(--al-link-hover);text-decoration:underline;text-underline-offset:3px}',
    '.al-root a:focus-visible,.al-root button:focus-visible,.al-root input:focus-visible,.al-root select:focus-visible,.al-root summary:focus-visible{',
    '  outline:2px solid var(--al-link);outline-offset:2px;border-radius:4px',
    '}',
    '.al-root .al-title{font-size:1.8rem;font-size:clamp(1.55rem,3.5cqi,2.1rem);line-height:1.25;margin:0 0 .6rem;color:var(--al-text)}',
    '.al-root h2{font-size:1.35rem;line-height:1.3;margin:0}',
    '.al-root h3{font-size:1.08rem;line-height:1.35;margin:0}',
    '.al-root h4{font-size:.98rem;line-height:1.35;margin:0}',
    '.al-root p{margin:.45rem 0}',
    '.al-root .al-intro{color:var(--al-muted);max-width:78ch;font-size:.96rem}',
    '.al-root .al-contact-box{display:flex;flex-wrap:wrap;align-items:center;gap:.4rem .7rem;margin:.55rem 0 .8rem;padding:.55rem .8rem;',
    '  background:var(--al-accent-soft);border:1px solid var(--al-border);border-radius:var(--al-radius);font-size:.94rem}',
    '.al-root .al-contact-text{font-weight:600;color:var(--al-text)}',
    '.al-root .al-contact-link{display:inline-flex;align-items:center;background:var(--al-surface);border:1px solid var(--al-link);',
    '  border-radius:8px;padding:.25rem .65rem;font-weight:650;color:var(--al-link);text-decoration:none;max-width:100%;overflow-wrap:anywhere}',
    '.al-root .al-contact-link:hover{background:var(--al-link);color:var(--al-surface);text-decoration:none}',
    '.al-root .al-callout{padding:.55rem .8rem;border:1px solid var(--al-border);border-left:4px solid var(--al-muted);',
    '  border-radius:8px;background:var(--al-surface);margin:.6rem 0;font-size:.89rem;line-height:1.5;color:var(--al-muted)}',
    '.al-root .al-callout--warn{background:var(--al-warn-bg);border-color:var(--al-warn-border);border-left-color:var(--al-warn-ink);color:var(--al-text)}',
    '.al-root .al-callout--warn strong{color:var(--al-warn-ink)}',
    '.al-root .al-callout--info{background:var(--al-info-bg);border-color:var(--al-info-border);border-left-color:var(--al-link);color:var(--al-text)}',
    '.al-root .al-callout strong{font-weight:650}',
    '.al-root .al-lang-switch{margin:.7rem 0 .9rem;font-size:.93rem}',
    '.al-root .al-lang-hint{color:var(--al-text);font-size:.95rem;font-weight:700;letter-spacing:.01em;margin:0 0 .35rem}',
    '.al-root .al-langbar{display:flex;flex-direction:column;align-items:flex-start;gap:.15rem}',
    '.al-root .al-langbar button{background:none;border:0;color:var(--al-link);cursor:pointer;padding:.15rem .2rem;font:inherit;font-size:.94rem;text-decoration:underline;text-underline-offset:3px;text-align:left}',
    '.al-root .al-langbar button:hover{color:var(--al-link-hover)}',
    '.al-root .al-langbar .al-lang-current{font-weight:700;color:var(--al-text);padding:.15rem .2rem}',
    '.al-root .al-legend-wrap{margin-top:1rem}',
    '.al-root details.al-panel{background:var(--al-surface);border:1px solid var(--al-border);border-radius:var(--al-radius);',
    '  margin:.9rem 0;overflow:hidden}',
    '.al-root details.al-panel>summary{cursor:pointer;list-style:none;padding:.75rem 1rem;font-weight:650;color:var(--al-text)}',
    '.al-root details.al-panel>summary::-webkit-details-marker{display:none}',
    '.al-root details.al-panel>summary::before{content:"+";display:inline-block;width:1.3em;color:var(--al-muted);font-weight:400}',
    '.al-root details.al-panel[open]>summary::before{content:"–"}',
    '.al-root details.al-panel>summary:hover{background:var(--al-surface-alt)}',
    '.al-root .al-panel-body{padding:.3rem 1rem 1rem;border-top:1px solid var(--al-border)}',
    '.al-root .al-legend-list{list-style:none;margin:0;padding:.5rem 0;columns:340px;column-gap:28px;font-size:.9rem}',
    '.al-root .al-legend-list li{break-inside:avoid;padding:.2rem 0;color:var(--al-muted)}',
    '.al-root .al-legend-list .al-marker{margin-right:.55rem}',
    '.al-root .al-toolbar{display:flex;flex-wrap:wrap;gap:.55rem .8rem;align-items:center;margin:.9rem 0;padding:.75rem 1rem;',
    '  background:var(--al-surface-alt);border:1px solid var(--al-border);border-radius:var(--al-radius)}',
    '.al-root .al-search{flex:1 1 230px;min-width:150px;padding:.5rem .7rem;border:1px solid var(--al-border-strong);',
    '  border-radius:8px;background:var(--al-surface);color:var(--al-text);font:inherit;font-size:.94rem}',
    '.al-root .al-select,.al-root .al-btn{padding:.5rem .75rem;border:1px solid var(--al-border-strong);border-radius:8px;',
    '  background:var(--al-surface);color:var(--al-text);font:inherit;font-size:.9rem;cursor:pointer}',
    '.al-root .al-select{min-width:0;max-width:100%;flex:0 1 auto}',
    '.al-root .al-select:disabled{opacity:.7;cursor:default}',
    '.al-root .al-btn:hover{color:var(--al-link);border-color:var(--al-link)}',
    '.al-root .al-btn[aria-pressed="true"]{background:var(--al-accent-soft);border-color:var(--al-link);color:var(--al-text);font-weight:600}',
    /* NEU: Styles für Textmodus- und Theme-Umschalter */
    '.al-root .al-text-toggle,.al-root .al-theme-toggle{display:inline-flex;align-items:center;gap:.4rem}',
    '.al-root .al-text-toggle .tt-icon,.al-root .al-theme-toggle .tt-icon{font-size:1.1em}',
    '.al-root .al-text-toggle .tt-label,.al-root .al-theme-toggle .tt-label{font-size:.9em}',
    '.al-root .al-count{color:var(--al-muted);font-size:.85rem;margin-left:auto;white-space:nowrap;font-variant-numeric:tabular-nums}',
    '.al-root .al-controls{display:flex;flex-wrap:wrap;gap:.6rem;margin:0 0 1.1rem}',
    '.al-root .al-controls--bottom{margin:1.2rem 0 .4rem}',
    '.al-root .al-toc{background:var(--al-surface);border:1px solid var(--al-border);border-radius:var(--al-radius);',
    '  padding:1rem 1.2rem;margin:0 0 1.2rem;font-size:.92rem}',
    '.al-root .al-toc-title{font-weight:700;margin:0 0 .6rem;font-size:.88rem;text-transform:uppercase;letter-spacing:.04em;color:var(--al-muted)}',
    '.al-root .al-toc-cols{columns:260px;column-gap:30px}',
    '.al-root .al-toc ul{list-style:none;margin:0;padding:0}',
    '.al-root .al-toc li{margin:.12rem 0;break-inside:avoid}',
    '.al-root .al-toc li ul{margin:.1rem 0 .4rem .7rem;padding-left:.7rem;border-left:1px solid var(--al-border);font-size:.92rem}',
    '.al-root .al-toc a{display:flex;justify-content:space-between;gap:.6rem;align-items:baseline;padding:.16rem 0;color:var(--al-link)}',
    '.al-root .al-toc a:hover{text-decoration:underline}',
    '.al-root .al-toc .al-toc-num{color:var(--al-muted);font-size:.8rem;font-variant-numeric:tabular-nums;flex:none}',
    '.al-root .al-sections{min-width:0}',
    '.al-root details.al-cat{background:var(--al-surface);border:1px solid var(--al-border);border-radius:var(--al-radius);',
    '  margin:0 0 .75rem;scroll-margin-top:1.5rem}',
    '.al-root details.al-cat>summary{cursor:pointer;list-style:none;padding:.8rem 1rem;display:flex;flex-wrap:wrap;align-items:baseline;gap:.3rem .55rem;',
    '  font-weight:700;color:var(--al-text);border-radius:var(--al-radius)}',
    '.al-root details.al-cat>summary::-webkit-details-marker{display:none}',
    '.al-root details.al-cat>summary::before{content:"▸";color:var(--al-muted);font-size:.9rem;flex:none}',
    '.al-root details.al-cat[open]>summary::before{content:"▾"}',
    '.al-root details.al-cat>summary:hover{background:var(--al-surface-alt)}',
    '.al-root details.al-cat>summary .al-cat-name{flex:1 1 0;min-width:0;overflow-wrap:anywhere;font-size:1.06rem}',
    '.al-root details.al-cat>summary .al-cat-crumb{font-size:.82rem;font-weight:400;color:var(--al-muted)}',
    '.al-root details.al-cat>summary .al-cat-crumb::before{content:"·";margin-right:.5rem;color:var(--al-border-strong)}',
    '.al-root details.al-cat>summary .al-cat-count{color:var(--al-muted);font-size:.82rem;font-weight:400;white-space:nowrap;font-variant-numeric:tabular-nums}',
    '.al-root .al-cat-body{border-top:1px solid var(--al-border);padding:.3rem 1rem .8rem}',
    '.al-root details.al-subcat{margin:.6rem 0 .6rem 1rem}',
    '.al-root details.al-subcat>summary{font-weight:650;padding:.35rem .2rem;cursor:pointer;list-style:none;display:flex;flex-wrap:wrap;gap:.2rem .5rem;align-items:baseline}',
    '.al-root details.al-subcat>summary::-webkit-details-marker{display:none}',
    '.al-root details.al-subcat>summary::before{content:"▸";color:var(--al-muted);font-size:.85rem;flex:none}',
    '.al-root details.al-subcat[open]>summary::before{content:"▾"}',
    '.al-root details.al-subcat>summary:hover{color:var(--al-link)}',
    '.al-root details.al-subcat>summary .al-cat-name{flex:1 1 0;min-width:0;overflow-wrap:anywhere}',
    '.al-root details.al-subcat>summary .al-cat-crumb{font-size:.8rem;font-weight:400;color:var(--al-muted)}',
    '.al-root details.al-subcat>summary .al-cat-count{color:var(--al-muted);font-size:.8rem;font-weight:400}',
    '.al-root .al-subcat-body{padding:.1rem 0 .2rem .6rem;border-left:1px solid var(--al-border)}',
    '.al-root ul.al-entries{list-style:none;margin:.35rem 0;padding:0}',
    '.al-root li.al-entry{padding:.8rem 0;border-top:1px solid var(--al-border);min-width:0}',
    '.al-root li.al-entry:first-child{border-top:0}',
    '.al-root .al-entry-title{font-weight:650;font-size:.98rem;overflow-wrap:anywhere}',
    '.al-root .al-entry-desc{color:var(--al-muted);margin:.35rem 0;font-size:.93rem;max-width:78ch;overflow-wrap:anywhere}',
    '.al-root .al-markers{display:flex;flex-wrap:wrap;gap:.35rem;margin-top:.4rem}',
    '.al-root .al-marker{display:inline-flex;align-items:center;gap:.25rem;background:var(--al-surface-alt);',
    '  border:1px solid var(--al-border);border-radius:999px;padding:.1rem .55rem;font-size:.78rem;line-height:1.4;color:var(--al-muted);white-space:nowrap}',
    '.al-root .al-marker--warn{background:var(--al-warn-bg);border-color:var(--al-warn-border);color:var(--al-warn-ink)}',
    '.al-root ul.al-sub{list-style:disc;margin:.45rem 0 0 1.25rem;padding:0;font-size:.9rem;color:var(--al-muted)}',
    '.al-root ul.al-sub li{margin:.15rem 0}',
    '.al-root .al-entry-note{font-size:.88rem;margin:.4rem 0 0;padding:.4rem .65rem;border-radius:6px;',
    '  border-left:3px solid var(--al-info-border);background:var(--al-info-bg)}',
    '.al-root .al-back{text-align:right;margin:.7rem 0 0;font-size:.85rem}',
    '.al-root .al-back a{color:var(--al-muted)}',
    '.al-root .al-empty{text-align:center;padding:2rem 1rem;color:var(--al-muted)}',
    '.al-root .al-footer{margin-top:1.25rem;padding-top:.9rem;border-top:1px solid var(--al-border);color:var(--al-muted);font-size:.82rem;opacity:.9}',
    '.al-root .al-footer p{margin:.3rem 0}',
    '.al-root .al-status{padding:2rem 1rem;text-align:center;color:var(--al-muted)}',
    '.al-root .al-status .al-btn{margin-top:.6rem}',
    '.al-root .al-strong{font-weight:600}',
    '.al-root .al-error-link{display:inline-block;margin:.35rem 0}',
    '.al-root .al-empty-title{font-weight:600}',
    '.al-root .al-notice{font-size:.85rem;color:var(--al-muted);margin:.4rem 0}',
    '.al-root .al-notice button{background:none;border:0;padding:0;color:var(--al-link);text-decoration:underline;cursor:pointer;font:inherit}',
    '.al-root [hidden]{display:none!important}',
    '.al-root .al-sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}',
    '@media screen and (max-width:640px){',
    '  .al-root{padding:.5rem .6rem 1.5rem}',
    '  .al-root .al-toc-cols{columns:1}',
    '  .al-root .al-search{flex:1 1 100%}',
    '  .al-root .al-count{margin-left:0;width:100%;text-align:left}',
    '  .al-root .al-cat-body,.al-root .al-panel-body{padding-left:.7rem;padding-right:.7rem}',
    '  .al-root details.al-subcat{margin-left:.4rem}',
    '  .al-root details.al-cat>summary .al-cat-crumb,.al-root details.al-subcat>summary .al-cat-crumb{display:none}',
    '  .al-root details.al-cat>summary .al-cat-count,.al-root details.al-subcat>summary .al-cat-count{white-space:normal}',
    '}',
    '@media (prefers-reduced-motion:reduce){.al-root *{transition:none!important}}',
    '@media print{.al-root .al-toolbar,.al-root .al-controls,.al-root .al-langbar,.al-root .al-back{display:none!important}}'
  ].join('');

  /* ------------------------------- Hilfsfunktionen ------------------------------- */

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v === null || v === undefined || v === false) return;
        if (k === 'class') node.className = v;
        else if (k === 'text') node.textContent = v;
        else if (k === 'open') { if (v) node.open = true; }
        else if (k === 'disabled') { if (v) node.disabled = true; }
        else if (/^on[A-Z]/.test(k) && typeof v === 'function') {
          node.addEventListener(k.slice(2).toLowerCase(), v);
        }
        else {
          var attr = k.replace(/^(data|aria)([A-Z])/, function (_, p, c) { return p + '-' + c.toLowerCase(); });
          node.setAttribute(attr, v === true ? '' : String(v));
        }
      });
    }
    append(node, children);
    return node;
  }

  function append(parent, children) {
    if (children === null || children === undefined || children === false) return parent;
    if (Array.isArray(children)) {
      children.forEach(function (c) { append(parent, c); });
      return parent;
    }
    if (typeof children === 'string' || typeof children === 'number') {
      parent.appendChild(document.createTextNode(String(children)));
    } else if (children.nodeType) {
      parent.appendChild(children);
    }
    return parent;
  }

  function safeUrl(url, baseHref) {
    if (typeof url !== 'string') return null;
    var trimmed = url.trim();
    if (!trimmed || /^(javascript|data|vbscript):/i.test(trimmed)) return null;
    if (/^\/\//.test(trimmed)) return null; // protocol-relative URLs nicht zulassen
    if (/^(https?:|mailto:)/i.test(trimmed)) return trimmed;
    // Relative Links sicher auflösen (Basis je nach Kontext: Host-Seite oder GitHub-Blob)
    if (baseHref && /^[\w./#-]+$/.test(trimmed)) {
      try {
        var resolved = new URL(trimmed, baseHref);
        if (/^https?:$/.test(resolved.protocol)) return resolved.href;
      } catch (e) { return null; }
    }
    if (/^[^:?#/]+$/.test(trimmed)) return 'https://' + trimmed;
    return null;
  }

  /** Einfaches Inline-Markdown: **fett**, `code`, [Text](URL). Immer als Textknoten. */
  function renderInline(text, container, baseHref, onLink) {
    container.textContent = '';
    if (!text) return container;
    var re = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\(((?:[^()]|\([^()]*\))+)\))/g;
    var last = 0, m;
    function pushPlain(s) { if (s) container.appendChild(document.createTextNode(s)); }
    while ((m = re.exec(text)) !== null) {
      pushPlain(text.slice(last, m.index));
      var token = m[0];
      if (token.startsWith('**') && token.endsWith('**')) {
        append(container, renderInline(token.slice(2, -2), el('strong'), baseHref, onLink));
      } else if (token.startsWith('`') && token.endsWith('`')) {
        append(container, el('code', { text: token.slice(1, -1) }));
      } else {
        var lm = /^\[([^\]]+)\]\(((?:[^()]|\([^()]*\))+)\)$/.exec(token);
        // Seiten-relative Links (/..., ../...) gegen die Host-Seite, Markdown-Dateiverweise gegen GitHub auflösen
        var linkBase = /^(\/|\.\.?\/)/.test(lm[2]) ? document.baseURI : (baseHref || document.baseURI);
        var href = lm && safeUrl(lm[2], linkBase);
        if (href) {
          var anchor = el('a', { href: href, rel: 'noopener noreferrer', target: '_blank' });
          if (onLink) onLink(anchor, lm[2], href);
          append(container, renderInline(lm[1], anchor, baseHref, onLink));
        } else {
          pushPlain(token);
        }
      }
      last = re.lastIndex;
    }
    pushPlain(text.slice(last));
    return container;
  }

  function slugify(str) {
    return String(str || '')
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/&/g, '-und-')
      .replace(/[^a-z0-9äöüß]+/gi, '-')
      .replace(/^-+|-+$/g, '');
  }

  function uniqueId(base, used) {
    var id = 'kat-' + base, n = 2;
    while (used[id]) { id = 'kat-' + base + '-' + n++; }
    used[id] = true;
    return id;
  }

  function stripFrontmatter(text) {
    return text.replace(/^\uFEFF?---\r?\n[\s\S]*?\r?\n---\r?\n/, '');
  }

  /** MARKERS.md-Tabelle -> { order:[key], byKey:{key:{icon,en,de,meaningEn,meaningDe}} } */
  function parseMarkers(md) {
    var order = [], byKey = {};
    if (md) {
      String(md).split(/\r?\n/).forEach(function (line) {
        var cells = line.split('|').map(function (s) { return s.trim(); });
        if (cells.length < 6) return;
        var icon = cells[1], en = cells[2].replace(/^`|`$/g, ''), de = cells[3];
        if (!/^\[.+\]$/.test(en)) return;
        var key = en.slice(1, -1);
        byKey[key] = { key: key, icon: icon, en: en, de: de, meaningEn: cells[4], meaningDe: cells[5] || '' };
        order.push(key);
      });
    }
    if (!order.length) {
      FALLBACK_MARKERS.forEach(function (m) {
        byKey[m[1]] = { key: m[1], icon: m[0], en: '[' + m[1] + ']', de: m[2], meaningEn: m[3], meaningDe: m[4] };
        order.push(m[1]);
      });
    }
    return { order: order, byKey: byKey };
  }

  function plainDescription(text) {
    return String(text || '')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/`([^`]+)`/g, '$1')
      .trim();
  }

  function makeShort(text, maxLen) {
    maxLen = maxLen || 150;
    var plain = plainDescription(text);
    var m = /[.!?](?=\s|$)/.exec(plain);
    var shortText = m && m.index >= 35 ? plain.slice(0, m.index + 1) : plain;
    if (shortText.length > maxLen) {
      var cut = shortText.slice(0, maxLen);
      var sp = cut.lastIndexOf(' ');
      shortText = (sp > 60 ? cut.slice(0, sp) : cut).replace(/[;,:\s]+$/, '') + '…';
    }
    return shortText;
  }

  var ENTRY_RE = /^- \*\*\[([^\]]+)\]\((.+?)\)\*\*\s*(?:—|–|-)\s*(.*)$/;
  var SUBLINK_RE = /^\s{2,4}-\s+\[([^\]]+)\]\((.+?)\)\s*$/;
  var MARKER_SUFFIX_RE = /(?:^|\s)(\S+)\s+\[([A-Za-z][A-Za-z \-]+)\]\s*$/;

  /** Parst links-<lang>.md in einen Kategorienbaum + flache Eintragsliste. */
  function parseMarkdown(md, markerData, strict) {
    markerData = markerData || parseMarkers('');
    var known = markerData.byKey;
    var lines = stripFrontmatter(String(md || '')).split(/\r?\n/);
    var h1 = '', i, line;

    for (i = 0; i < lines.length; i++) {
      if (/^# /.test(lines[i])) { h1 = lines[i].slice(2).trim(); break; }
    }
    // Erste echte Inhaltsüberschrift („## Contents“ überspringen)
    var start = -1;
    for (i = 0; i < lines.length; i++) {
      if (/^## /.test(lines[i]) && !/^##\s+(Contents|Inhalt)\s*$/i.test(lines[i])) { start = i; break; }
    }
    var issues = [];
    if (start < 0) return { title: h1, categories: [], entries: [], totalEntries: 0, issues: issues };

    var root = { id: 'kat-root', title: '', level: 1, count: 0, entries: [], children: [], callouts: [], paragraphs: [] };
    var stack = [root];
    var flat = [];
    var lastEntry = null;
    var usedIds = { 'kat-root': true };
    var prevHeadingLevel = 0;

    function parseEntry(text) {
      var markers = [], desc = text;
      // Marker am Ende der Beschreibung erkennen (Icon + [MarkerName])
      for (var guard = 0; guard < 12; guard++) {
        var mm = MARKER_SUFFIX_RE.exec(desc);
        if (!mm || !known[mm[2]]) break;
        markers.unshift(mm[2]);
        desc = desc.slice(0, mm.index).trim();
      }
      return { description: desc, markers: markers };
    }

    for (i = start; i < lines.length; i++) {
      line = lines[i];
      if (/^#{5,}\s/.test(line)) issues.push({ line: i + 1, reason: 'Heading deeper than ####', text: line.slice(0, 100) });
      if (/^\s*\|.*\|\s*$/.test(line) || /^`{3}/.test(line)) issues.push({ line: i + 1, reason: 'Table or code block not supported', text: line.slice(0, 100) });
      if (/^- \*\*\[/.test(line) && !ENTRY_RE.test(line)) issues.push({ line: i + 1, reason: 'Entry format not recognized', text: line.slice(0, 100) });
      if (/^\s{2,4}-\s+\*\*\[/.test(line)) issues.push({ line: i + 1, reason: 'Nested entry with description not supported', text: line.slice(0, 100) });
      var h = /^(#{2,4})\s+(.+)$/.exec(line);
      if (h) {
        var level = h[1].length - 1; // ## => 1, ### => 2, #### => 3
        // Übersprungene Ebene im Markdown (z. B. ## -> ####) melden, aber keine Platzhalter erzeugen
        if (strict && prevHeadingLevel && level > prevHeadingLevel + 1) {
          issues.push({ line: i + 1, reason: 'Skipped heading level', text: line.slice(0, 100) });
        }
        prevHeadingLevel = level;
        level = Math.min(level, stack.length + 1);
        while (stack.length > level) stack.pop();
        var node = {
          id: uniqueId(slugify(h[2].trim()), usedIds),
          title: h[2].trim(),
          level: level,
          count: 0,
          entries: [],
          children: [],
          callouts: [],
          paragraphs: []
        };
        stack[stack.length - 1].children.push(node);
        stack.push(node);
        lastEntry = null;
        continue;
      }
      if (/^>\s?/.test(line)) {
        var quote = [];
        while (i < lines.length && /^>\s?/.test(lines[i])) {
          quote.push(lines[i].replace(/^>\s?/, ''));
          i++;
        }
        i--;
        var qtext = quote.join(' ').trim();
        var type = /^⚠️/.test(qtext) ? 'warn' : (/^ℹ️/.test(qtext) ? 'info' : '');
        var clean = qtext.replace(/^(⚠️|ℹ️)\s*/, '').trim();
        if (lastEntry) {
          if (type === 'warn') lastEntry.warning = clean;
          else if (type === 'info') lastEntry.note = clean;
        } else if (type) {
          var current = stack[stack.length - 1];
          if (current && current !== root) current.callouts.push({ type: type, text: clean });
        }
        continue;
      }
      var em = ENTRY_RE.exec(line);
      if (em) {
        var p = parseEntry(em[3]);
        var entry = {
          id: flat.length,
          title: em[1].trim(),
          url: em[2].trim(),
          description: p.description,
          short: makeShort(p.description),
          markers: p.markers,
          warning: '',
          note: '',
          sublinks: []
        };
        // Eintrag in den aktuellsten Knoten einhängen (auch wenn eine Zwischenebene fehlt)
        var target = stack[stack.length - 1];
        if (target === root && root.children.length) target = root.children[root.children.length - 1];
        target.entries.push(entry);
        flat.push(entry);
        lastEntry = entry;
      } else {
        var sm = SUBLINK_RE.exec(line);
        if (sm && lastEntry) lastEntry.sublinks.push({ title: sm[1].trim(), url: sm[2].trim() });
        else if (line.trim() !== '') {
          var current = stack[stack.length - 1];
          if (current && current !== root) current.paragraphs.push(line.trim());
          lastEntry = null;
        }
      }
    }

    function countTree(node) {
      node.count = node.entries.length;
      node.children.forEach(function (c) { node.count += countTree(c); });
      return node.count;
    }
    root.children.forEach(countTree);

    return { title: h1, categories: root.children, entries: flat, totalEntries: flat.length, issues: issues };
  }

  /* ------------------------------- Datenladen & Cache ------------------------------- */

  var MEM = {};          // geladene Daten pro Quelle/Sprache/Dateien
  var INFLIGHT = {};     // laufende Netzwerkrequests zum Deduplizieren
  var MANIFEST_MEM = {}; // Sprach-Manifest pro Quelle
  var INSTANCE_COUNTER = 0;

  /** 'de:🇩🇪 Deutsch|en:🇬🇧 English' -> [{code:'de',label:'🇩🇪 Deutsch'}, ...] */
  function parseLanguages(spec) {
    var out = [], seen = {};
    String(spec || '').split('|').forEach(function (item) {
      var idx = item.indexOf(':');
      if (idx < 1) return;
      var code = item.slice(0, idx).trim().toLowerCase();
      var label = item.slice(idx + 1).trim();
      if (!/^[a-z]{2,3}(-[a-z]{2,4})?$/i.test(code) || seen[code]) return;
      seen[code] = true;
      out.push({ code: code, label: label || code.toUpperCase() });
    });
    if (!out.length) out = parseLanguages(DEFAULTS.languages);
    return out;
  }

  function i18n(lang) {
    var dict = I18N[lang] || I18N[String(lang || '').split('-')[0].toLowerCase()] || I18N.de;
    var globals = typeof globalThis !== 'undefined' ? globalThis : window;
    var custom = globals.AwesomeListConfig && globals.AwesomeListConfig.i18n;
    if (custom && typeof custom === 'object') {
      var langBase = String(lang || '').split('-')[0].toLowerCase();
      var override = custom[lang] || custom[langBase] || custom['*'];
      if (override && typeof override === 'object') return Object.assign({}, dict, override);
    }
    return dict;
  }

  function sourceBase(cfg) {
    if (cfg.source) return String(cfg.source).replace(/\/+$/, '');
    return 'https://raw.githubusercontent.com/' + cfg.repo + '/' + cfg.branch;
  }

  function sourceKey(cfg) {
    var files = Object.keys(cfg.files || {}).sort().map(function (k) { return k + '=' + cfg.files[k]; }).join(',');
    return sourceBase(cfg) + '|' + files + '|manifest=' + (cfg.languagesUrl || cfg.languagesFile) + '|kurz=' + (cfg.kurzUrl || '') + ':' + (cfg.kurzFormat || '');
  }

  function manifestUrl(cfg) {
    return cfg.languagesUrl || (sourceBase(cfg) + '/embed/' + String(cfg.languagesFile || 'languages.json').replace(/^\/+/, ''));
  }

  function normalizeLocale(value, fallback) {
    try {
      var list = Intl.getCanonicalLocales(String(value || '').trim().replace(/_/g, '-'));
      if (list.length) return list[0];
    } catch (e) { /* ungültige Locale -> Fallback */ }
    return fallback;
  }

  /** languages.json -> [{code,label,file,locale,flag}] (ungültige Einträge werden ignoriert) */
  function parseManifest(text) {
    try {
      var arr = JSON.parse(text);
      if (!Array.isArray(arr)) return null;
      var out = [], seen = {};
      arr.forEach(function (item) {
        if (!item || typeof item !== 'object') return;
        var code = String(item.code || '').trim().toLowerCase();
        if (!/^[a-z]{2,3}$/.test(code) || seen[code]) return;
        seen[code] = true;
        out.push({
          code: code,
          label: String(item.label || code.toUpperCase()),
          file: String(item.file || ('links-' + code + '.md')),
          locale: normalizeLocale(item.locale, code),
          flag: item.flag ? String(item.flag) : ''
        });
      });
      return out.length ? out : null;
    } catch (e) { return null; }
  }

  function loadManifest(cfg, force) {
    var key = sourceKey(cfg);
    if (!force && MANIFEST_MEM[key]) return Promise.resolve(MANIFEST_MEM[key]);
    return fetchText(manifestUrl(cfg), cfg.timeout, cfg.cacheTtl === 0)
      .then(function (text) {
        var parsed = parseManifest(text);
        if (parsed) MANIFEST_MEM[key] = parsed;
        else if (!MANIFEST_MEM[key]) MANIFEST_MEM[key] = null;
        return MANIFEST_MEM[key] || null;
      })
      .catch(function () {
        return MANIFEST_MEM[key] || null;
      });
  }

  function memKey(lang, cfg) { return sourceKey(cfg) + ':' + lang; }

  function cacheKey(lang, cfg) { return 'awesome-list:' + CACHE_VERSION + ':' + lang + ':' + sourceKey(cfg); }

  function cacheRead(key) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  function cacheWrite(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* privater Modus */ }
  }

  function fetchText(url, timeout, noCache) {
    return new Promise(function (resolve, reject) {
      var done = false;
      var timer = setTimeout(function () {
        if (!done) { done = true; reject(new Error('Timeout: ' + url)); }
      }, timeout || 15000);
      fetch(url, { credentials: 'omit', cache: noCache ? 'no-cache' : 'default' })
        .then(function (res) {
          if (!res.ok) throw new Error('HTTP ' + res.status + ': ' + url);
          return res.text();
        })
        .then(function (text) {
          if (!done) { done = true; clearTimeout(timer); resolve(text); }
        })
        .catch(function (err) {
          if (!done) { done = true; clearTimeout(timer); reject(err); }
        });
    });
  }

  function loadLanguage(lang, cfg, force) {
    var base = sourceBase(cfg);
    var key = memKey(lang, cfg);
    if (!force && MEM[key]) return Promise.resolve(MEM[key]);
    if (INFLIGHT[key]) return INFLIGHT[key];

    var markersUrl = base + '/' + cfg.files.markers.replace(/^\/+/, '');
    var previous = getCached(lang, cfg);

    // Manifest laden (tiny, cached) -> Dateiname und Sprachliste aus einer Quelle
    var promise = Promise.all([
      fetchText(markersUrl, cfg.timeout, cfg.cacheTtl === 0).catch(function () { return ''; }),
      loadManifest(cfg, force),
      // NEU: Kurzfassungs-Daten laden (optional)
      cfg.kurzUrl ? loadKurzData(cfg.kurzUrl, cfg.kurzFormat, cfg.timeout, cfg.cacheTtl === 0).catch(function () { return {}; }) : Promise.resolve({})
    ]).then(function (pre) {
      var manifest = pre[1];
      var kurzData = pre[2] || {};
      var baseCodes = manifest ? manifest.map(function (m) { return m.code; }) : cfg.languageList.map(function (l) { return l.code; });
      var availableCodes = cfg.languagesExplicit ? cfg.languageList.map(function (l) { return l.code; }) : baseCodes;
      var baseCode = String(lang || '').split('-')[0].toLowerCase();
      var effectiveLang = availableCodes.indexOf(lang) >= 0 ? lang : (availableCodes.indexOf(baseCode) >= 0 ? baseCode : availableCodes[0]);
      var entry = manifest && manifest.find(function (m) { return m.code === effectiveLang && availableCodes.indexOf(m.code) >= 0; });
      var file = (cfg.files && cfg.files[effectiveLang]) || (entry && entry.file) || ('links-' + effectiveLang + '.md');
      var baseUrl = base + '/' + file.replace(/^\/+/, '');
      return fetchText(baseUrl, cfg.timeout, cfg.cacheTtl === 0).then(function (listText) {
        return { listText: listText, markerText: pre[0], manifest: manifest, entry: entry, kurzData: kurzData, lang: effectiveLang };
      });
    }).then(function (r) {
      var markerData = parseMarkers(r.markerText);
      var list = parseMarkdown(r.listText, markerData, cfg.strict);
      // Sicherheitsnetz: bei Formatänderung im Repo keine leere oder drastisch kleinere Liste ausliefern
      if (!list.totalEntries) throw new Error('Keine Einträge in ' + baseUrl);
      if (previous && previous.list && list.totalEntries < previous.list.totalEntries * 0.4) {
        throw new Error('Ungewöhnlich wenige Einträge in ' + baseUrl + ' – gecachte Version bleibt aktiv');
      }
      // NEU: Kurzfassungen aus externer Datei auf Einträge anwenden
      if (r.kurzData && Object.keys(r.kurzData).length) {
        list.entries.forEach(function (e) {
          if (Object.prototype.hasOwnProperty.call(r.kurzData, e.url) && typeof r.kurzData[e.url] === 'string') {
            e.short = r.kurzData[e.url];
          }
        });
      }
      var data = {
        lang: r.lang,
        requestedLang: lang,
        fetchedAt: Date.now(),
        repoUrl: 'https://github.com/' + cfg.repo,
        blobBase: 'https://github.com/' + cfg.repo + '/blob/' + cfg.branch + '/',
        markers: markerData,
        manifest: r.manifest,
        manifestEntry: r.entry,
        list: list
      };
      MEM[key] = data;
      if (cfg.cacheTtl > 0) cacheWrite(cacheKey(lang, cfg), data);
      return data;
    }).then(function (data) {
      delete INFLIGHT[key];
      return data;
    }, function (err) {
      delete INFLIGHT[key];
      throw err;
    });
    INFLIGHT[key] = promise;
    return promise;
  }

  // NEU: Kurzfassungs-Daten laden (JSON oder CSV)
  function loadKurzData(url, format, timeout, noCache) {
    return fetchText(url, timeout, noCache).then(function (text) {
      if (format === 'csv') {
        return parseKurzCsv(text);
      }
      try {
        return JSON.parse(text);
      } catch (e) {
        return {};
      }
    });
  }

  // NEU: CSV-Parser für Kurzfassungs-Daten
  // Format: URL,Titel,Kurztext,Status (Status: "von-hand" für manuelle Einträge)
  function parseCsvLine(line) {
    var out = [], cur = '', quoted = false;
    for (var i = 0; i < line.length; i++) {
      var ch = line[i];
      if (quoted && ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') quoted = !quoted;
      else if (ch === ',' && !quoted) { out.push(cur.trim()); cur = ''; }
      else cur += ch;
    }
    out.push(cur.trim());
    return out;
  }
  function parseKurzCsv(text) {
    var result = {};
    var lines = String(text || '').replace(/^\uFEFF/, '').split(/\r?\n/);
    for (var i = 1; i < lines.length; i++) { // erste Zeile = Header
      var line = lines[i].trim();
      if (!line) continue;
      var parts = parseCsvLine(line);
      if (parts.length >= 4 && parts[3].toLowerCase() === 'von-hand') {
        if (parts[0] && parts[2]) result[parts[0]] = parts[2];
      }
    }
    return result;
  }

  function getCached(lang, cfg) {
    var key = memKey(lang, cfg);
    if (MEM[key]) return MEM[key];
    if (cfg.cacheTtl > 0) {
      var c = cacheRead(cacheKey(lang, cfg));
      if (c && c.list && Array.isArray(c.list.categories) && Array.isArray(c.list.entries) && c.markers && Array.isArray(c.markers.order) && c.markers.byKey) {
        MEM[key] = c; return c;
      }
    }
    return null;
  }

  function isFresh(cached, cfg) {
    return cached && cfg.cacheTtl > 0 && (Date.now() - cached.fetchedAt) < cfg.cacheTtl * 1000;
  }

  /* ------------------------------- Konfiguration ------------------------------- */

  function toBool(v, fallback) {
    if (v === undefined || v === null) return fallback;
    if (v === '' || v === true) return true; // kurzes HTML-Attribut data-x entspricht true
    return !/^(0|false|no|off)$/i.test(String(v));
  }

  function normalizeConfig(cfg) {
    cfg = Object.assign({}, DEFAULTS, cfg, { files: Object.assign({}, DEFAULTS.files, cfg.files || {}) });
    cfg.languageList = parseLanguages(cfg.languages);
    var available = cfg.languageList.map(function (l) { return l.code; });
    // Syntaktisch gültiger Sprachcode darf auch aus languages.json kommen (z. B. fr)
    if (available.indexOf(cfg.lang) < 0 && !/^[a-z]{2,3}(-[a-zA-Z]{2,4})?$/.test(String(cfg.lang || ''))) {
      cfg.lang = available[0];
    }
    return cfg;
  }

  function readConfig(script, container) {
    var cfg = {};
    Object.keys(DEFAULTS).forEach(function (k) { cfg[k] = DEFAULTS[k]; });
    var globals = typeof globalThis !== 'undefined' ? globalThis : window;
    if (globals.AwesomeListConfig && typeof globals.AwesomeListConfig === 'object') {
      Object.keys(globals.AwesomeListConfig).forEach(function (k) {
        if (cfg[k] !== undefined) cfg[k] = globals.AwesomeListConfig[k];
      });
    }
    var sources = [container, script].filter(Boolean);
    sources.forEach(function (node) {
      var attrs = node.attributes || [];
      for (var i = 0; i < attrs.length; i++) {
        var name = attrs[i].name;
        if (!name.startsWith('data-')) continue;
        var key = name.slice(5).replace(/-([a-z])/g, function (_, c) { return c.toUpperCase(); });
        if (key === 'files') continue;
        var val = attrs[i].value;
        if (/^files[A-Z]/.test(key)) {
          cfg.files[key.slice(5).toLowerCase()] = val;
        } else if (key === 'defaultOpen') {
          // 'first' = nur die erste Top-Level-Kategorie offen, sonst Boolean.
          cfg[key] = val === 'first' ? 'first' : toBool(val, cfg[key]);
        } else if (['search', 'filter', 'toc', 'langSwitch', 'expandControls', 'injectCss', 'hideTitle', 'showDisclaimer', 'strict', 'textToggle', 'themeToggle'].indexOf(key) >= 0) {
          cfg[key] = toBool(val, cfg[key]);
        } else if (key === 'cacheTtl' || key === 'timeout') {
          cfg[key] = parseInt(val, 10) || 0;
        } else if (key === 'headingLevel') {
          cfg[key] = Math.min(3, Math.max(1, parseInt(val, 10) || 1));
        } else if (key in cfg) {
          cfg[key] = val;
        }
      }
    });
    cfg.languagesExplicit = Boolean(cfg.languages) && cfg.languages !== DEFAULTS.languages;
    return normalizeConfig(cfg);
  }

  function ensureCss() {
    if (document.getElementById('awesome-list-base-css')) return;
    var style = el('style', { id: 'awesome-list-base-css', text: CSS });
    // Ganz nach vorn im <head>, damit gleich spezifische Styles der Einbetterseite gewinnen
    document.head.insertBefore(style, document.head.firstChild);
  }

  /* ------------------------------- Widget ------------------------------- */

  function create(container, cfg) {
    if (cfg.injectCss !== false) ensureCss();
    var prefix = 'al' + (++INSTANCE_COUNTER) + '-';
    function domId(id) { return prefix + id; }
    var state = {
      cfg: cfg,
      lang: cfg.lang,
      data: null,
      search: '',
      marker: '',
      detailMode: cfg.detailMode === 'full' || cfg.detailMode === 'short' ? cfg.detailMode : 'auto',
    };
    var ui = {};
    container.classList.add('al-root');
    container.setAttribute('data-al-theme', cfg.theme || 'auto');
    container.setAttribute('data-al-version', VERSION);
    container.id = container.id || ('awesome-list-' + INSTANCE_COUNTER);
    container.setAttribute('role', 'region');
    container.setAttribute('aria-label', cfg.title || 'Awesome Long COVID & ME/CFS Resources');
    container.setAttribute('lang', state.lang);
    container.textContent = '';
    buildShell();
    var resizeTimer;
    function onResize() {
      if (state.detailMode !== 'auto' || !state.data) return;
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(updateDescriptionMode, 150);
    }
    window.addEventListener('resize', onResize);
    window.addEventListener('hashchange', openFromHash);
    renderStatus('loading');
    startLoad(false);
    var instance = {
      reload: function () { startLoad(true); },
      destroy: function () {
        clearTimeout(resizeTimer);
        clearTimeout(state.searchDebounce);
        window.removeEventListener('resize', onResize);
        window.removeEventListener('hashchange', openFromHash);
        container.textContent = '';
        container.classList.remove('al-root');
        container.removeAttribute('data-al-theme');
        container.removeAttribute('data-al-version');
        container._awesomeList = null;
      },
      state: state
    };
    container._awesomeList = instance;
    return instance;

    function languageEntries() {
      if (state.cfg.languagesExplicit) return state.cfg.languageList;
      if (state.data && state.data.manifest) {
        return state.data.manifest.map(function (m) {
          return { code: m.code, label: (m.flag ? m.flag + ' ' : '') + m.label };
        });
      }
      return state.cfg.languageList;
    }

    function t(key) { return i18n(state.lang)[key] || I18N.de[key]; }
    function plural(n, one, many) { return n === 1 ? one : many; }
    function baseHref() { return state.data && state.data.blobBase ? state.data.blobBase : ''; }

    var pendingAnchor = '';

    function normalizeAnchor(s) {
      return String(s || '').toLowerCase().replace(/[^a-z0-9äöüß]+/g, '');
    }
    function knownLanguageFiles() {
      var map = {};
      languageEntries().forEach(function (e) {
        var file = (state.cfg.files && state.cfg.files[e.code]) ||
          (state.data && state.data.manifest && (state.data.manifest.find(function (m) { return m.code === e.code; }) || {}).file) ||
          ('links-' + e.code + '.md');
        map[file] = e.code;
      });
      return map;
    }
    /** Interne Sprach-Querverweise (z. B. links-en.md#sibo) wechseln die eingebettete Liste. */
    function decorateLanguageLink(a, rawHref) {
      var m = /^(?:.*\/)?(links-[a-z]{2,3}\.md)(?:#(.+))?$/.exec(String(rawHref || ''));
      if (!m || !state.cfg.langSwitch) return;
      var map = knownLanguageFiles();
      var code = map[m[1]];
      if (!code || code === state.lang) return;
      a.removeAttribute('target');
      a.dataset.alLangLink = code;
      a.dataset.alAnchor = m[2] || '';
      a.addEventListener('click', function (ev) {
        ev.preventDefault();
        pendingAnchor = m[2] || '';
        switchLanguage(code);
      });
    }
    function openCategoryByAnchor(anchor) {
      var target = normalizeAnchor(anchor);
      function walk(nodes) {
        for (var i = 0; i < nodes.length; i++) {
          var n = nodes[i];
          if (normalizeAnchor(n.id.slice(4)) === target || normalizeAnchor(n.title) === target) {
            return openAnchor(domId(n.id), true);
          }
          if (walk(n.children)) return true;
        }
        return false;
      }
      return walk(state.data.list.categories);
    }

    function upstreamUrl() {
      var code = state.lang.split('-')[0].toLowerCase();
      var known = languageEntries().map(function (e) { return e.code; });
      if (known.indexOf(code) < 0) return UPSTREAM_SITE;
      return code === 'en' ? UPSTREAM_SITE : (UPSTREAM_SITE + 'links-' + code + '.html');
    }

    function openAnchor(id, scroll) {
      var node = document.getElementById(id);
      if (!node || !container.contains(node)) return false;
      var cur = node;
      while (cur && cur !== container) {
        if (cur.tagName === 'DETAILS') cur.open = true;
        cur = cur.parentElement;
      }
      if (scroll && node.tagName === 'DETAILS') node.scrollIntoView({ block: 'start' });
      return true;
    }
    function openFromHash(scroll) {
      var raw = location.hash.slice(1);
      if (!raw) return;
      var id;
      try { id = decodeURIComponent(raw); } catch (e) { id = raw; }
      // Interne Widget-Anker (al1-kat-…) direkt öffnen.
      if (/^al\d+-kat-/.test(id)) { openAnchor(id, scroll); return; }
      // Legacy-Anker der generierten Vereinsseiten (#kat-…) über Titel/ID
      // auflösen, damit alte Lesezeichen und Verweise weiter funktionieren.
      if (/^kat-/.test(id)) { openCategoryByAnchor(id.slice(4)); }
    }

    function buildShell() {
      ui.header = el('header', { class: 'al-header' });
      ui.toolbar = el('div', { class: 'al-toolbar' });
      ui.status = el('div', { class: 'al-status', 'aria-live': 'polite', role: 'status' });
      ui.alert = el('div', { class: 'al-sr-only', role: 'alert', 'aria-live': 'assertive' });
      ui.layout = el('div', { class: 'al-layout' });
      ui.toc = el('nav', { class: 'al-toc', ariaLabel: t('tocTitle') });
      ui.sections = el('div', { class: 'al-sections' });
      ui.legend = el('div', { class: 'al-legend-wrap' });
      ui.footer = el('footer', { class: 'al-footer' });
      ui.layout.append(ui.toc, ui.sections);
      container.append(ui.header, ui.toolbar, ui.status, ui.alert, ui.layout, ui.legend, ui.footer);
    }

    function renderStatus(kind) {
      ui.status.textContent = '';
      ui.status.hidden = false;
      ui.status.setAttribute('role', 'status');
      ui.status.setAttribute('aria-live', 'polite');
      ui.alert.textContent = kind === 'error' ? (t('errorTitle') + ' ' + t('errorHint')) : '';
      ui.toolbar.hidden = true;
      ui.layout.hidden = true;
      ui.legend.hidden = true;
      ui.footer.hidden = true;
      if (kind === 'loading') {
        ui.status.append(el('p', { text: t('loading') }));
      } else if (kind === 'error') {
        ui.status.append(
          el('p', { class: 'al-strong', text: t('errorTitle') }),
          el('p', { text: t('errorHint') }),
          el('a', {
            href: upstreamUrl(),
            text: t('upstreamSite'), rel: 'noopener noreferrer', target: '_blank',
            class: 'al-error-link'
          }),
          el('br'),
          el('button', {
            class: 'al-btn', type: 'button', text: t('retry'),
            onClick: function () { startLoad(true); }
          })
        );
      }
    }

    function startLoad(force) {
      var cached = getCached(state.lang, state.cfg);
      if (cached) {
        applyData(cached);
        // Stale-while-revalidate: bei abgelaufenem Cache ( oder manuell ) im Hintergrund neu laden
        if (force || !isFresh(cached, state.cfg)) refresh(true);
      } else {
        renderStatus('loading');
        refresh(true);
      }
    }

    function refresh(force) {
      loadLanguage(state.lang, state.cfg, force)
        .then(function (data) {
          // Veralteten Request nach Sprachwechsel ignorieren; Manifest-Fallback in applyData übernehmen
          if (data.requestedLang !== state.lang) return;
          state.refreshError = false;
          applyData(data);
        })
        .catch(function (err) {
          if (typeof console !== 'undefined' && console.error) console.error('[AwesomeList]', err && err.stack ? err.stack : err);
          if (!state.data) renderStatus('error');
          else { state.refreshError = true; renderFooter(); }
        });
    }

    function captureUiState() {
      var active = document.activeElement;
      var focus = '';
      if (active === ui.searchInput) focus = 'search';
      else if (active && active.classList && active.classList.contains('al-select')) focus = 'filter';
      else if (active && active.tagName === 'BUTTON') focus = 'button:' + active.textContent;
      var open = {};
      var details = ui.legend.querySelectorAll('details'), i;
      for (i = 0; i < details.length; i++) open['legend:' + i] = details[i].open;
      details = container.querySelectorAll('details[data-category]');
      for (i = 0; i < details.length; i++) open[details[i].dataset.category] = details[i].open;
      return {
        focus: focus,
        selection: focus === 'search' && ui.searchInput ? [ui.searchInput.selectionStart, ui.searchInput.selectionEnd] : null,
        searchValue: ui.searchInput ? ui.searchInput.value : '',
        open: open
      };
    }

    function restoreUiState(saved) {
      if (!saved) return;
      clearTimeout(state.searchDebounce);
      state.search = saved.searchValue;
      if (ui.searchInput) {
        ui.searchInput.value = saved.searchValue;
        if (saved.focus === 'search') ui.searchInput.focus();
        if (saved.selection && document.activeElement === ui.searchInput) {
          try { ui.searchInput.setSelectionRange(saved.selection[0], saved.selection[1]); } catch (e) { /* input type=search */ }
        }
      }
      var details = ui.legend.querySelectorAll('details'), i;
      for (i = 0; i < details.length; i++) if (saved.open['legend:' + i]) details[i].open = true;
      details = container.querySelectorAll('details[data-category]');
      for (i = 0; i < details.length; i++) {
        if (Object.prototype.hasOwnProperty.call(saved.open, details[i].dataset.category)) {
          details[i].open = saved.open[details[i].dataset.category];
        }
      }
      if (saved.focus === 'search' && ui.searchInput) ui.searchInput.focus();
      else if (saved.focus === 'filter') {
        var sel = ui.toolbar.querySelector('.al-select');
        if (sel) sel.focus();
      } else if (saved.focus && saved.focus.startsWith('button:')) {
        var label = saved.focus.slice(7);
        var btns = ui.toolbar.querySelectorAll('button');
        for (i = 0; i < btns.length; i++) if (btns[i].textContent === label) { btns[i].focus(); break; }
      }
    }

    function applyData(data) {
      var saved = (state.data && !state.skipRestoreOnce) ? captureUiState() : null;
      state.skipRestoreOnce = false;
      state.data = data;
      if (data.lang !== state.lang) { state.lang = data.lang; container.setAttribute('lang', data.lang); }
      if (state.cfg.strict && data.list.issues && data.list.issues.length && typeof console !== 'undefined' && console.warn) {
        console.warn('[AwesomeList] Ungestützte Markdown-Zeilen (' + data.lang + '):', data.list.issues);
      }
      ui.status.textContent = '';
      ui.status.hidden = true;
      ui.toolbar.hidden = false;
      ui.layout.hidden = false;
      ui.legend.hidden = false;
      ui.footer.hidden = false;
      container.setAttribute('lang', data.lang);
      renderHeader();
      renderToolbar();
      renderToc();
      renderSections();
      renderLegend();
      renderFooter();
      applyFilters();
      restoreUiState(saved);
      if (pendingAnchor) {
        var a = pendingAnchor; pendingAnchor = '';
        openCategoryByAnchor(a);
      } else {
        openFromHash(!state.renderedOnce);
      }
      state.renderedOnce = true;
    }

    function renderHeader() {
      ui.header.textContent = '';
      var titleLevel = Math.min(3, Math.max(1, parseInt(state.cfg.headingLevel, 10) || 1));
      if (!state.cfg.hideTitle) {
        var titleText = state.cfg.title || state.data.list.title || 'Awesome Long COVID & ME/CFS Resources';
        ui.header.append(el('h' + titleLevel, { class: 'al-title', text: titleText }));
      }
      if (state.cfg.intro) {
        ui.header.append(el('p', { class: 'al-intro' }, renderInline(state.cfg.intro, el('span'), baseHref(), decorateLanguageLink)));
      }
      // Hinweis (standardmäßig an, über data-show-disclaimer abschaltbar)
      if (state.cfg.showDisclaimer) {
        ui.header.append(el('div', { class: 'al-callout al-callout--warn', role: 'note' }, [
          el('strong', { text: '⚠️ ' }), t('disclaimer')
        ]));
      }

      // Kontakt / Mitmachen deutlich hervorgehoben
      if (state.cfg.email) {
        var rawEmail = state.cfg.email.trim();
        var mail = rawEmail.replace(/\[at\]/gi, '@');
        var box = el('div', { class: 'al-contact-box' });
        box.append(el('span', { class: 'al-contact-text', text: '💡 ' + t('contact') }));
        box.append(el('a', {
          class: 'al-contact-link', href: 'mailto:' + mail,
          text: t('contactAction') + ' →  ' + rawEmail
        }));
        ui.header.append(box);
      }

      // Sprachwahl: Listen mit unterschiedlichen Inhalten, untereinander
      var entries = languageEntries();
      if (state.cfg.langSwitch && entries.length > 1) {
        var wrap = el('div', { class: 'al-lang-switch' });
        var hintLevel = Math.min(4, titleLevel + 1);
        wrap.append(el('h' + hintLevel, { class: 'al-lang-hint', text: t('langHint') }));
        var bar = el('div', { class: 'al-langbar', role: 'group', 'aria-label': t('langHint') });
        entries.forEach(function (entry) {
          if (entry.code === state.lang) {
            bar.append(el('span', { class: 'al-lang-current', 'ariaCurrent': 'true', text: entry.label }));
          } else {
            bar.append(el('button', {
              type: 'button', text: entry.label,
              onClick: function () { switchLanguage(entry.code); }
            }));
          }
        });
        wrap.append(bar);
        ui.header.append(wrap);
      }
    }

    // Marker-Legende unter den Links
    function renderLegend() {
      ui.legend.textContent = '';
      var legend = el('details', { class: 'al-panel' });
      legend.append(el('summary', { text: t('legendTitle') }));
      var body = el('div', { class: 'al-panel-body' });
      body.append(el('p', { class: 'al-intro', text: t('legendHint') }));
      var list = el('ul', { class: 'al-legend-list' });
      var md = state.data.markers;
      // Nach lokalisierter Bezeichnung sortieren (wie auf der Beispielseite)
      md.order.slice().sort(function (a, b) {
        var la = state.lang === 'de' ? (md.byKey[a].de || a) : a;
        var lb = state.lang === 'de' ? (md.byKey[b].de || b) : b;
        return la.localeCompare(lb, state.lang);
      }).forEach(function (key) {
        var m = md.byKey[key];
        var label = (state.lang === 'de' && m.de) ? m.de : key;
        list.append(el('li', {}, [
          el('span', { class: 'al-marker' + (key === 'Outdated' ? ' al-marker--warn' : ''), text: m.icon + ' ' + label }),
          (state.lang === 'de' ? m.meaningDe : m.meaningEn) || m.meaningEn || ''
        ]));
      });
      body.append(list);
      legend.append(body);
      ui.legend.append(legend);
    }

    function markerCounts() {
      var counts = {};
      state.data.list.entries.forEach(function (e) {
        e.markers.forEach(function (k) { counts[k] = (counts[k] || 0) + 1; });
      });
      return counts;
    }

    function renderToolbar() {
      ui.toolbar.textContent = '';
      var cfg = state.cfg;
      if (cfg.search) {
        var search = el('input', {
          type: 'search', class: 'al-search', placeholder: t('search'),
          'aria-label': t('searchLabel'), value: state.search
        });
        search.addEventListener('input', function () {
          clearTimeout(state.searchDebounce);
          var val = search.value;
          state.searchDebounce = setTimeout(function () { state.search = val.trim(); applyFilters(); }, 100);
        });
        ui.toolbar.append(search);
        ui.searchInput = search;
      }
      if (cfg.filter) {
        var select = el('select', { class: 'al-select', 'aria-label': t('allTypes') });
        select.append(el('option', { value: '', text: t('allTypes') }));
        var counts = markerCounts();
        var md = state.data.markers;
        md.order.forEach(function (key) {
          if (!counts[key]) return;
          var label = state.lang === 'de' ? md.byKey[key].de : key;
          select.append(el('option', { value: key, text: label + ' (' + counts[key] + ')' }));
        });
        select.value = state.marker;
        select.addEventListener('change', function () { state.marker = select.value; applyFilters(); });
        ui.toolbar.append(select);
      }
      // NEU: Textmodus-Umschalter
      if (cfg.textToggle) {
        var textBtn = el('button', {
          class: 'al-btn al-text-toggle',
          type: 'button',
          'aria-label': t('textToggleLabel'),
          'aria-pressed': useShortDescription() ? 'true' : 'false',
          onClick: function () {
            state.detailMode = useShortDescription() ? 'full' : 'short';
            updateDescriptionMode();
            textBtn.setAttribute('aria-pressed', state.detailMode === 'short' ? 'true' : 'false');
            textBtn.querySelector('.tt-label').textContent = state.detailMode === 'short' ? t('textFull') : t('textShort');
          }
        });
        textBtn.append(
          el('span', { class: 'tt-icon', text: '📖', 'aria-hidden': 'true' }),
          el('span', { class: 'tt-label', text: useShortDescription() ? t('textFull') : t('textShort') })
        );
        ui.toolbar.append(textBtn);
      }
      // NEU: Theme-Umschalter
      if (cfg.themeToggle) {
        var themeModes = ['auto', 'light', 'dark', 'superdark'];
        var themeLabels = {
          auto: t('themeAuto'),
          light: t('themeLight'),
          dark: t('themeDark'),
          superdark: t('themeSuperdark')
        };
        var themeIcons = { auto: '🌗', light: '☀️', dark: '🌙', superdark: '🌑' };
        var themeBtn = el('button', {
          class: 'al-btn al-theme-toggle',
          type: 'button',
          'aria-label': t('themeToggleLabel'),
          onClick: function () {
            var current = themeModes.indexOf(state.cfg.theme);
            state.cfg.theme = themeModes[(current + 1) % themeModes.length];
            container.setAttribute('data-al-theme', state.cfg.theme);
            themeBtn.querySelector('.tt-icon').textContent = themeIcons[state.cfg.theme];
            themeBtn.querySelector('.tt-label').textContent = themeLabels[state.cfg.theme];
          }
        });
        themeBtn.append(
          el('span', { class: 'tt-icon', text: themeIcons[state.cfg.theme] || '🌗', 'aria-hidden': 'true' }),
          el('span', { class: 'tt-label', text: themeLabels[state.cfg.theme] || t('themeAuto') })
        );
        ui.toolbar.append(themeBtn);
      }
      if (cfg.expandControls) {
        ui.toolbar.append(
          el('button', { class: 'al-btn', type: 'button', text: t('expandAll'), onClick: function () { setAllOpen(true); } }),
          el('button', { class: 'al-btn', type: 'button', text: t('collapseAll'), onClick: function () { setAllOpen(false); } })
        );
      }
      ui.countNode = el('span', { class: 'al-count', 'aria-live': 'polite' });
      ui.toolbar.append(ui.countNode);
    }

    function setAllOpen(open) {
      var details = ui.sections.querySelectorAll('details');
      for (var i = 0; i < details.length; i++) details[i].open = open;
    }

    function renderToc() {
      ui.toc.textContent = '';
      ui.toc.setAttribute('aria-label', t('tocTitle'));
      if (!state.cfg.toc) { ui.toc.hidden = true; return; }
      ui.toc.hidden = false;
      ui.toc.append(el('div', { class: 'al-toc-title', text: t('tocTitle') }));
      function build(nodes) {
        var ul = el('ul');
        nodes.forEach(function (node) {
          var li = el('li');
          li.append(el('a', { href: '#' + domId(node.id), onClick: function () { openAnchor(domId(node.id)); } }, [
            el('span', { text: node.title }),
            el('span', { class: 'al-toc-num', text: String(node.count) })
          ]));
          if (node.children.length) li.append(build(node.children));
          ul.append(li);
        });
        return ul;
      }
      ui.toc.append(el('div', { class: 'al-toc-cols' }, build(state.data.list.categories)));
    }

    function useShortDescription() {
      if (state.detailMode === 'short') return true;
      if (state.detailMode === 'full') return false;
      // 'auto': kurz bei Suche/Filter oder schmalem Viewport
      return Boolean(state.search || state.marker) || container.clientWidth > 0 && container.clientWidth < 640;
    }

    function buildEntry(entry) {
      var subTitles = (entry.sublinks || []).map(function (s) { return s.title; }).join(' ');
      var li = el('li', { class: 'al-entry', dataSearch: (entry.title + ' ' + plainDescription(entry.description) + ' ' + subTitles + ' ' + entry.markers.join(' ')).toLowerCase() });
      var link = safeUrl(entry.url);
      var titleEl = link
        ? el('a', { class: 'al-entry-title', href: link, text: entry.title, rel: 'noopener noreferrer', target: '_blank' })
        : el('span', { class: 'al-entry-title', text: entry.title });
      li.append(titleEl);

      var descShort = el('p', { class: 'al-entry-desc al-desc--short' });
      var descFull = el('p', { class: 'al-entry-desc al-desc--full' });
      // Nutze externe Kurzfassung wenn vorhanden, sonst automatisch generierte
      var shortText = entry.short || makeShort(entry.description);
      renderInline(shortText, descShort, baseHref(), decorateLanguageLink);
      renderInline(entry.description, descFull, baseHref(), decorateLanguageLink);
      li.append(descShort, descFull);

      if (entry.markers.length) {
        var markers = el('div', { class: 'al-markers' });
        var md = state.data.markers;
        entry.markers.forEach(function (key) {
          var m = md.byKey[key];
          var name = (state.lang === 'de' && m && m.de) ? m.de : key;
          markers.append(el('span', {
            class: 'al-marker' + (key === 'Outdated' ? ' al-marker--warn' : ''),
            title: (m && ((state.lang === 'de' ? m.meaningDe : m.meaningEn) || m.meaningEn)) || ''
          }, [(m ? m.icon + ' ' : '') + name]));
        });
        li.append(markers);
      }
      if (entry.sublinks && entry.sublinks.length) {
        var sub = el('ul', { class: 'al-sub' });
        entry.sublinks.forEach(function (s) {
          var href = safeUrl(s.url, baseHref());
          sub.append(el('li', {}, href
            ? el('a', { href: href, text: s.title, rel: 'noopener noreferrer', target: '_blank' })
            : el('span', { text: s.title })));
        });
        li.append(sub);
      }
      if (entry.warning) li.append(el('p', { class: 'al-callout al-callout--warn', text: '⚠️ ' + plainDescription(entry.warning) }));
      if (entry.note) li.append(el('p', { class: 'al-entry-note' }, renderInline('ℹ️ ' + entry.note, el('span'), baseHref(), decorateLanguageLink)));

      li.dataset.markers = entry.markers.join('|');
      return li;
    }

    function updateDescriptionMode() {
      var short = useShortDescription();
      var shorts = ui.sections.querySelectorAll('.al-desc--short');
      var fulls = ui.sections.querySelectorAll('.al-desc--full');
      for (var i = 0; i < shorts.length; i++) shorts[i].hidden = !short;
      for (var j = 0; j < fulls.length; j++) fulls[j].hidden = short;
    }

    function buildCategory(node, isTop, parentTitle, isFirstTop) {
      var details = el('details', {
        class: isTop ? 'al-cat' : 'al-subcat',
        id: domId(node.id),
        open: state.cfg.defaultOpen === true || (state.cfg.defaultOpen === 'first' && isFirstTop)
      });
      var summary = el('summary', {}, [
        el('span', { class: 'al-cat-name', text: node.title }),
        parentTitle ? el('span', { class: 'al-cat-crumb', text: parentTitle }) : null,
        el('span', { class: 'al-cat-count', text: node.count + ' ' + plural(node.count, t('link'), t('links')) })
      ]);
      details.append(summary);

      var body = el('div', { class: isTop ? 'al-cat-body' : 'al-subcat-body' });
      (node.callouts || []).forEach(function (c) {
        body.append(el('p', {
          class: c.type === 'warn' ? 'al-callout al-callout--warn' : 'al-callout al-callout--info',
          text: (c.type === 'warn' ? '⚠️ ' : 'ℹ️ ') + plainDescription(c.text)
        }));
      });
      (node.paragraphs || []).forEach(function (text) {
        body.append(el('p', { class: 'al-intro' }, renderInline(text, el('span'), baseHref(), decorateLanguageLink)));
      });
      node.children.forEach(function (child) { body.append(buildCategory(child, false, node.title)); });

      var entriesWrap = el('div', { class: 'al-entries-wrap' });
      if (node.entries.length) {
        var ul = el('ul', { class: 'al-entries' });
        node.entries.forEach(function (e) { ul.append(buildEntry(e)); });
        entriesWrap.append(ul);
      }
      body.append(entriesWrap);
      if (isTop) {
        body.append(el('p', { class: 'al-back' }, el('a', { href: '#' + container.id, text: '↑ ' + t('backToTop') })));
      }
      details.append(body);
      details.dataset.category = domId(node.id);
      return details;
    }

    function renderSections() {
      ui.sections.textContent = '';
      var cats = state.data.list.categories;
      if (!cats.length) {
        ui.sections.append(el('p', { class: 'al-empty', text: t('noResults') }));
        return;
      }
      cats.forEach(function (node, i) { ui.sections.append(buildCategory(node, true, '', i === 0)); });
      if (state.cfg.expandControls) {
        ui.sections.append(el('div', { class: 'al-controls al-controls--bottom' }, [
          el('button', { class: 'al-btn', type: 'button', text: t('expandAll'), onClick: function () { setAllOpen(true); } }),
          el('button', { class: 'al-btn', type: 'button', text: t('collapseAll'), onClick: function () { setAllOpen(false); } })
        ]));
      }
    }

    function applyFilters() {
      updateDescriptionMode();
      var q = state.search.toLowerCase();
      var marker = state.marker;
      var visible = 0;
      var visibleCats = 0;
      var details = ui.sections.querySelectorAll('details.al-cat, details.al-subcat');
      for (var i = 0; i < details.length; i++) details[i].hidden = false;

      var entries = ui.sections.querySelectorAll('li.al-entry');
      for (var j = 0; j < entries.length; j++) {
        var item = entries[j];
        var hay = item.dataset.search || '';
        var ms = (item.dataset.markers || '').split('|');
        var ok = (!q || hay.indexOf(q) >= 0) && (!marker || ms.indexOf(marker) >= 0);
        item.hidden = !ok;
        if (ok) visible++;
      }
      // Kategorien ohne sichtbare Inhalte ausblenden (Bottom-up), bei aktivem Filter öffnen
      function walk(nodes) {
        var any = 0;
        nodes.forEach(function (node) {
          var elNode = document.getElementById(domId(node.id));
          if (!elNode) return;
          var childVisible = walk(node.children);
          var ownVisible = 0;
          var ownItems = elNode.querySelectorAll(
            ':scope > .al-cat-body > .al-entries-wrap > ul > li.al-entry, ' +
            ':scope > .al-subcat-body > .al-entries-wrap > ul > li.al-entry'
          );
          for (var k = 0; k < ownItems.length; k++) if (!ownItems[k].hidden) ownVisible++;
          var show = ownVisible > 0 || childVisible > 0;
          elNode.hidden = !show;
          if (show) {
            any++;
            visibleCats++;
            if (q || marker) elNode.open = true;
          }
        });
        return any;
      }
      walk(state.data.list.categories);

      // Bei aktivem Filter: Themenverzeichnis ausblenden und zum ersten
      // Treffer springen, sonst bleibt der Nutzer oben stehen und sieht
      // das Ergebnis erst nach langem Scrollen.
      var filtering = !!(q || marker);
      if (ui.toc) ui.toc.hidden = filtering || !state.cfg.toc;
      if (filtering && visible > 0) {
        var firstHit = ui.sections.querySelector('li.al-entry:not([hidden])');
        if (firstHit) firstHit.scrollIntoView({ block: 'start' });
      }

      if (ui.countNode) {
        ui.countNode.textContent = t('results')
          .replace('{n}', String(visible))
          .replace('{links}', plural(visible, t('link'), t('links')))
          .replace('{t}', String(visibleCats))
          .replace('{topics}', plural(visibleCats, t('topic'), t('topics')));
      }
      var empty = ui.sections.querySelector('.al-empty');
      var showEmpty = visible === 0;
      if (showEmpty && !empty) {
        var box = el('div', { class: 'al-empty' }, [
          el('p', { class: 'al-empty-title', text: t('noResults') }),
          el('p', { text: t('noResultsHint') }),
          el('button', {
            class: 'al-btn', type: 'button', text: t('resetFilter'),
            onClick: function () {
              state.search = ''; state.marker = '';
              state.skipRestoreOnce = true;
              applyData(state.data);
              if (ui.searchInput) ui.searchInput.focus();
            }
          })
        ]);
        ui.sections.append(box);
      } else if (!showEmpty && empty) {
        empty.remove();
      }
    }

    function renderFooter() {
      ui.footer.textContent = '';
      if (state.data.fetchedAt) {
        var d = new Date(state.data.fetchedAt);
        var dateLocale = (state.data.manifestEntry && state.data.manifestEntry.locale) || (state.lang === 'en' ? 'en-GB' : 'de-DE');
        ui.footer.append(el('p', { text: t('updated') + ': ' + d.toLocaleDateString(dateLocale) }));
      }
      if (state.cfg.footer) {
        ui.footer.append(el('p', {}, renderInline(state.cfg.footer, el('span'), baseHref(), decorateLanguageLink)));
      }
      if (state.refreshError) {
        ui.footer.append(el('p', { class: 'al-notice' }, [
          t('errorTitle') + ' ',
          el('button', { type: 'button', text: t('retry'), onClick: function () { startLoad(true); } })
        ]));
      }
      // Pflicht-Quellenangabe: ganz unten, bewusst dezent (CC BY-SA 4.0)
      var credit = el('p', { class: 'al-credit' });
      credit.append(document.createTextNode(t('sourceIntro') + ' '));
      credit.append(el('a', { href: state.data.repoUrl, text: 'Awesome Long COVID & ME/CFS Resources', rel: 'noopener noreferrer', target: '_blank' }));
      credit.append(document.createTextNode(' · '));
      credit.append(el('a', { href: LICENSE_URL, text: t('license'), rel: 'noopener noreferrer', target: '_blank' }));
      ui.footer.append(credit);
    }

    function switchLanguage(lang) {
      if (lang === state.lang) return;
      if (languageEntries().map(function (l) { return l.code; }).indexOf(lang) < 0) return;
      state.lang = lang;
      state.search = '';
      state.marker = '';
      state.data = null;
      container.setAttribute('lang', lang);
      ui.status.hidden = false;
      ui.toolbar.hidden = true;
      ui.layout.hidden = true;
      ui.legend.hidden = true;
      ui.footer.hidden = true;
      ui.header.textContent = '';
      ui.header.append(el('p', { text: t('loading') }));
      startLoad(false);
    }
  }

  /* ------------------------------- Auto-Init ------------------------------- */

  function autoInit() {
    // Nur eigene Script-Tags: Dateiname embed.js oder explizite Markierung data-al-embed
    var scripts = document.querySelectorAll('script[src*="embed.js"], script[data-al-embed]');
    for (var i = 0; i < scripts.length; i++) {
      var script = scripts[i];
      if (script.dataset.alInitialized || script.hasAttribute('data-al-manual')) continue;
      if (script.src && !/(^|\/)embed\.js(?:[?#].*)?$/.test(script.src) && !script.hasAttribute('data-al-embed')) continue;
      script.dataset.alInitialized = '1';
      var cfg = readConfig(script, null);
      var container = null;
      if (cfg.target) {
        try { container = document.querySelector(cfg.target); } catch (e) { container = null; }
        if (!container && typeof console !== 'undefined' && console.warn) {
          console.warn('[AwesomeList] Ziel-Container nicht gefunden: ' + cfg.target);
        }
      }
      if (!container) {
        if (cfg.target) continue; // explizites Ziel fehlt -> nicht still an anderer Stelle einfügen
        container = el('div');
        script.parentNode.insertBefore(container, script);
      }
      create(container, readConfig(script, container));
    }
  }

  return {
    VERSION: VERSION,
    DEFAULTS: DEFAULTS,
    FALLBACK_MARKERS: FALLBACK_MARKERS,
    readConfig: readConfig,
    normalizeConfig: normalizeConfig,
    parseLanguages: parseLanguages,
    parseManifest: parseManifest,
    parseKurzCsv: parseKurzCsv,
    parseMarkers: parseMarkers,
    parseMarkdown: parseMarkdown,
    renderInline: renderInline,
    safeUrl: safeUrl,
    slugify: slugify,
    makeShort: makeShort,
    autoInit: autoInit,
    create: create
  };
});
