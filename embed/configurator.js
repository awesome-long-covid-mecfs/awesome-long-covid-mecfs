/*!
 * Awesome Long COVID & ME/CFS – Hilfsfunktionen des Konfigurators
 * Reine Funktionen, auch in Node testbar (kein DOM nötig).
 */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.AwesomeListConfigurator = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var DEFAULTS = {
    link:'#2563eb','surface':'#ffffff','surface-alt':'#f9fafb','text':'#111827','muted':'#6b7280','border':'#e5e7eb','radius':'12px','font':''
  };
  var SAFE_COLOR_KEYS = ['link','surface','surface-alt','text','muted','border'];
  var VAR_MAP = {
    link:'--al-link','link-hover':'--al-link-hover', surface:'--al-surface','surface-alt':'--al-surface-alt',
    text:'--al-text', muted:'--al-muted', border:'--al-border', radius:'--al-radius', font:'--al-font',
    accent:'--al-accent','accent-soft':'--al-accent-soft'
  };

  function esc(s) {
    return String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }
  function attrName(k) { return 'data-' + k.replace(/[A-Z]/g, function (c) { return '-' + c.toLowerCase(); }); }

  function sanitizeColor(k, v) {
    v = String(v || '').trim();
    if (/^#[0-9a-f]{3}$|^#[0-9a-f]{6}$/i.test(v)) return v;
    if (/^(rgb|hsl)a?\(\s*[\d.,%\s]+\)$/i.test(v)) return v;
    if (/^[a-z]{3,20}$/i.test(v)) return v.toLowerCase();
    return '';
  }
  function sanitizeValue(k, v) {
    v = String(v || '').trim();
    if (!v || /[<>{}\\;]/.test(v)) return '';
    if (SAFE_COLOR_KEYS.indexOf(k) >= 0) return sanitizeColor(k, v);
    if (k === 'radius') return /^\d+(\.\d+)?(px|em|rem|%)?$|^0$/.test(v) ? v : '';
    if (k === 'font') return /^[\w\s,"'\-]+$/.test(v) ? v : '';
    return '';
  }
  function shade(hex, factor) {
    var m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex || '');
    if (!m) return hex;
    var h = m[1].length === 3 ? m[1].split('').map(function (c) { return c + c; }).join('') : m[1];
    var out = '#';
    for (var i = 0; i < 6; i += 2) {
      var n = Math.round(parseInt(h.slice(i, i + 2), 16) * factor);
      out += ('0' + Math.max(0, Math.min(255, n)).toString(16)).slice(-2);
    }
    return out;
  }
  function tint(hex, ratio) {
    var m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex || '');
    if (!m) return '#eff6ff';
    var h = m[1].length === 3 ? m[1].split('').map(function (c) { return c + c; }).join('') : m[1];
    var out = '#';
    for (var i = 0; i < 6; i += 2) {
      var n = Math.round(parseInt(h.slice(i, i + 2), 16) * ratio + 255 * (1 - ratio));
      out += ('0' + Math.max(0, Math.min(255, n)).toString(16)).slice(-2);
    }
    return out;
  }
  function luminance(hex) {
    var m = /^#([0-9a-f]{6})$/i.exec(hex || '');
    if (!m) return 0;
    var ch = [0, 2, 4].map(function (i) {
      var v = parseInt(m[1].slice(i, i + 2), 16) / 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
  }
  function contrast(a, b) {
    var l1 = luminance(a), l2 = luminance(b);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }
  function ensureContrast(hex, bg, min) {
    if (!/^#[0-9a-f]{6}$/i.test(hex || '')) return hex;
    // tint(hex, keep): keep=1 -> Originalfarbe, keep=0 -> Weiß
    for (var keep = 1; keep >= 0.1; keep -= 0.1) {
      var candidate = tint(hex, keep);
      if (contrast(candidate, bg) >= min) return candidate;
    }
    return '#e6edf3';
  }
  /** Themenabhängige Abgeleitete: im Dunkeln Link, Hover und Akzent kontrastreich halten. */
  function derivedColors(colors, theme) {
    var out = {};
    if (colors.link && colors.link !== DEFAULTS.link) {
      var dark = theme === 'dark' || theme === 'superdark';
      var bg = theme === 'superdark' ? '#0a0a0a' : '#171e2b';
      var link = dark ? ensureContrast(colors.link, bg, 4.5) : colors.link;
      out['link'] = link;
      out['link-hover'] = dark ? tint(link, 0.2) : shade(link, 0.8);
      out['accent'] = link;
      out['accent-soft'] = dark ? shade(link, 0.3) : tint(link, 0.12);
    }
    return out;
  }
  function sanitizeColorMap(colors) {
    var out = {};
    Object.keys(colors || {}).forEach(function (k) { out[k] = sanitizeValue(k, colors[k]); });
    return out;
  }
  function declarations(colors, derived, theme) {
    var lines = [];
    Object.keys(VAR_MAP).forEach(function (k) {
      var v = Object.prototype.hasOwnProperty.call(derived, k) ? derived[k] : colors[k];
      if (!v || v === DEFAULTS[k]) return;
      if (theme === 'dark' || theme === 'superdark') {
        // Helle Vollflächen-/Text-Defaults dürfen dunkle Themes nicht überschreiben
        if (k === 'surface' || k === 'surface-alt' || k === 'text' || k === 'muted' || k === 'border') return;
      }
      lines.push('      ' + VAR_MAP[k] + ': ' + v + ';');
    });
    return lines;
  }
  /** Scope-Regeln für Vorschau (#preview) oder Snippet (#awesome-list) */
  function themeCss(scope, colors, theme) {
    colors = sanitizeColorMap(colors);
    theme = theme || 'light';
    function block(selector, decls) { return selector + ' {\n' + decls.join('\n') + '\n}\n'; }
    if (theme === 'light') {
      var light = declarations(colors, derivedColors(colors, 'light'), 'light');
      return light.length ? block(scope + '[data-al-theme="light"]', light) : '';
    }
    if (theme === 'dark' || theme === 'superdark') {
      var dark = declarations(colors, derivedColors(colors, theme), theme);
      return dark.length ? block(scope + '[data-al-theme="' + theme + '"]', dark) : '';
    }
    // auto: helle und dunkle Systemeinstellung getrennt
    var l = declarations(colors, derivedColors(colors, 'light'), 'light');
    var d = declarations(colors, derivedColors(colors, 'dark'), 'dark');
    var out = '';
    if (l.length) out += '@media (prefers-color-scheme: light) {\n' + block(scope + '[data-al-theme="auto"]', l) + '}\n';
    if (d.length) out += '@media (prefers-color-scheme: dark) {\n' + block(scope + '[data-al-theme="auto"]', d) + '}\n';
    return out;
  }
  function buildSnippet(cfg, colors, url, manifestLanguages) {
    colors = sanitizeColorMap(colors);
    var lines = [];
    var css = themeCss('#awesome-list', colors, cfg.theme);
    if (css) {
      lines.push('<style>');
      lines.push(css.replace(/\n$/, '').split('\n').map(function (l) { return '  ' + l; }).join('\n'));
      lines.push('</' + 'style>');
    }
    lines.push('<div id="awesome-list"></div>');
    lines.push('<script src="' + esc(url) + '"', '        data-target="#awesome-list"');
    Object.keys(cfg).forEach(function (k) {
      if (k === 'target') return;
      if (k === 'source' && !cfg.source) return;
      if (k === 'languages' && (!cfg.languages || cfg.languages === manifestLanguages)) return;
      if (k === 'languagesUrl' && !cfg.languagesUrl) return;
      if (k === 'lang' && !cfg.lang) return;
      if ((k === 'textToggle' || k === 'themeToggle' || k === 'defaultOpen') && (cfg[k] === 'false' || cfg[k] === false)) return;
      var v = cfg[k];
      if (v === '' || v === null || v === undefined) return;
      lines.push('        ' + attrName(k) + '="' + esc(v) + '"');
    });
    lines.push('        defer></' + 'script>');
    return lines.join('\n');
  }

  return {
    DEFAULTS: DEFAULTS, VAR_MAP: VAR_MAP, SAFE_COLOR_KEYS: SAFE_COLOR_KEYS,
    esc: esc, attrName: attrName, sanitizeColor: sanitizeColor, sanitizeValue: sanitizeValue,
    shade: shade, tint: tint, contrast: contrast, derivedColors: derivedColors, sanitizeColorMap: sanitizeColorMap,
    themeCss: themeCss, buildSnippet: buildSnippet
  };
});
