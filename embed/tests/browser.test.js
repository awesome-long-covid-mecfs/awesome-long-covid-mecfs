'use strict';

/**
 * Optionaler Browser-Integrationstest über Chrome DevTools Protocol.
 * Voraussetzung: lokaler HTTP-Server mit Root = embed/ dieses Repos und Chrome mit --remote-debugging-port.
 *
 *   python3 -m http.server 8766 &
 *   google-chrome --headless=new --no-sandbox --disable-gpu --remote-debugging-port=9222 about:blank &
 *   BASE_URL=http://127.0.0.1:8766 CHROME_PORT=9222 node tests/browser.test.js
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const AL = require('../embed.js');

// Erwartete Zahlen dynamisch aus den aktuellen Markdown-Dateien ableiten
const repoRoot = path.join(__dirname, '..', '..');
const markers = AL.parseMarkers(fs.readFileSync(path.join(repoRoot, 'MARKERS.md'), 'utf8'));
const deList = AL.parseMarkdown(fs.readFileSync(path.join(repoRoot, 'links-de.md'), 'utf8'), markers);
const enList = AL.parseMarkdown(fs.readFileSync(path.join(repoRoot, 'links-en.md'), 'utf8'), markers);
const studyCount = deList.entries.filter(e => e.markers.includes('Study')).length;

const BASE = process.env.BASE_URL || 'http://127.0.0.1:8766';
const PORT = process.env.CHROME_PORT || '9222';
const wait = ms => new Promise(r => setTimeout(r, ms));

async function main() {
  let list;
  try {
    list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
  } catch (e) {
    if (!process.env.CI) {
      console.log('Browser-Test übersprungen (kein Chrome unter Port ' + PORT + ' erreichbar).');
      return;
    }
    throw new Error('CI: Chrome CDP unter Port ' + PORT + ' nicht erreichbar: ' + e.message);
  }
  const page = list.find(t => t.type === 'page');
  if (!page) throw new Error('Kein Page-Target gefunden');

  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.addEventListener('open', res); ws.addEventListener('error', rej); });
  let id = 0;
  const pending = {};
  const errors = [];
  ws.addEventListener('message', e => {
    const m = JSON.parse(e.data);
    if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.text);
    if (m.id && pending[m.id]) { pending[m.id](m); delete pending[m.id]; }
  });
  const send = (method, params = {}) => new Promise(res => {
    const n = ++id; pending[n] = res; ws.send(JSON.stringify({ id: n, method, params }));
  });
  const evalJS = async expression => {
    const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (r.result && r.result.exceptionDetails) {
      throw new Error(r.result.exceptionDetails.exception?.description || r.result.exceptionDetails.text);
    }
    return r.result?.result?.value;
  };
  const navigate = async path => {
    await send('Page.enable');
    await send('Page.navigate', { url: BASE + path });
    await wait(2500);
  };

  try {
    await navigate('/demo-provider/links/index.html');
    const initial = await evalJS(`({
      entries: document.querySelectorAll('#links li.al-entry').length,
      lang: document.querySelector('#links').getAttribute('lang'),
      legalLinks: document.querySelectorAll('#links .al-footer a[href*="impressum"], #links .al-footer a[href*="datenschutz"]').length,
      styleHiddenRule: [...document.styleSheets].some(s => { try { return [...s.cssRules].some(r => r.cssText.includes('[hidden]') && r.cssText.includes('display: none')); } catch(e) { return false; } })
    })`);
    assert.equal(initial.entries, deList.totalEntries);
    assert.equal(initial.lang, 'de');
    assert.equal(initial.legalLinks, 0);
    assert.ok(initial.styleHiddenRule, '[hidden]-Regel fehlt');

    // Suche
    await evalJS(`(()=>{const i=document.querySelector('#links .al-search');i.value='Pacing';i.dispatchEvent(new Event('input',{bubbles:true}));})()`);
    await wait(300);
    const found = await evalJS(`document.querySelectorAll('#links li.al-entry:not([hidden])').length`);
    assert.ok(found > 0 && found < deList.totalEntries, 'Suche filtert nicht: ' + found);

    // Filter-Reset (Review #3): Suchfeld wird tatsächlich geleert
    await evalJS(`(()=>{const i=document.querySelector('#links .al-search');i.value='ZZZZ_NO_MATCH_123';i.dispatchEvent(new Event('input',{bubbles:true}));})()`);
    await wait(300);
    const reset = await evalJS(`(()=>{
      const btn=[...document.querySelectorAll('#links .al-empty button')].find(b=>b.textContent.includes('Filter zurücksetzen'));
      if (btn) btn.click();
      return {value:document.querySelector('#links .al-search').value, visible:document.querySelectorAll('#links li.al-entry:not([hidden])').length};
    })()`);
    assert.equal(reset.value, '');
    assert.equal(reset.visible, deList.totalEntries);

    // Marker-Filter
    await evalJS(`(()=>{const i=document.querySelector('#links .al-search');i.value='';i.dispatchEvent(new Event('input',{bubbles:true}));const s=document.querySelector('#links .al-select');s.value='Study';s.dispatchEvent(new Event('change',{bubbles:true}));})()`);
    await wait(300);
    assert.equal(await evalJS(`document.querySelectorAll('#links li.al-entry:not([hidden])').length`), studyCount);

    // Sprachumschalter
    await evalJS(`(()=>{[...document.querySelectorAll('#links .al-langbar button')].find(b=>b.textContent.includes('English')).click();})()`);
    await wait(2500);
    assert.equal(await evalJS(`document.querySelectorAll('#links li.al-entry').length`), enList.totalEntries);
    assert.equal(await evalJS(`document.querySelector('#links').getAttribute('lang')`), 'en');

    // Stale-while-revalidate: abgelaufenen DE-Cache setzen, neu laden, Hintergrund-Update prüfen
    await evalJS(`(()=>{const k=Object.keys(localStorage).find(k=>k.startsWith('awesome-list:')&&k.includes(':de:'));const d=JSON.parse(localStorage.getItem(k));d.fetchedAt=1;localStorage.setItem(k,JSON.stringify(d));})()`);
    await navigate('/demo-provider/links/index.html');
    let refreshed = 0;
    for (let t = 0; t < 12; t++) {
      refreshed = await evalJS(`(()=>{const k=Object.keys(localStorage).find(k=>k.startsWith('awesome-list:')&&k.includes(':de:'));return JSON.parse(localStorage.getItem(k)).fetchedAt;})()`);
      if (refreshed > 1000000000000) break;
      await wait(500);
    }
    assert.ok(refreshed > 1000000000000, 'SWR hat den Cache nicht aktualisiert');

    // XSS-Schutz bei data-intro
    await navigate('/index.html');
    const xss = await evalJS(`(()=>{
      const span=document.createElement('span');
      AwesomeList.renderInline('<img src=x onerror=alert(1)> **fett** [klick](javascript:alert(1))', span, 'https://example.org/');
      const nested=document.createElement('span');
      AwesomeList.renderInline('**[SIBO (EN)](links-en.md#sibo)**', nested, 'https://github.com/awesome-long-covid-mecfs/awesome-long-covid-mecfs/blob/main/');
      return {imgs:span.querySelectorAll('img').length, links:span.querySelectorAll('a').length, text:span.textContent,
        nestedHref:nested.querySelector('strong a')?.getAttribute('href')};
    })()`);
    assert.equal(xss.imgs, 0);
    assert.equal(xss.links, 0);
    assert.ok(xss.text.includes('<img src=x onerror=alert(1)>'));
    assert.equal(xss.nestedHref, 'https://github.com/awesome-long-covid-mecfs/awesome-long-covid-mecfs/blob/main/links-en.md#sibo');

    // N7: Inline-Links mit Klammern in der URL
    const parenLink = await evalJS(`(()=>{
      const s=document.createElement('span');
      AwesomeList.renderInline('[PDF](https://example.org/Foo_(bar).pdf)', s, 'https://example.org/');
      return s.querySelector('a')?.getAttribute('href');
    })()`);
    assert.equal(parenLink, 'https://example.org/Foo_(bar).pdf');

    // Sprach-Querverweis wechselt intern zur eingebetteten englischen Liste
    await navigate('/demo-provider/links/index.html');
    const crossLink = await evalJS(`(()=>{
      const a=[...document.querySelectorAll('#links .al-cat-body p.al-intro a')].find(x=>x.textContent.includes('Open Source Projects / Code'));
      return a ? {lang:a.dataset.alLangLink, anchor:a.dataset.alAnchor, target:a.target, href:a.getAttribute('href')} : null;
    })()`);
    assert.equal(crossLink.lang, 'en');
    assert.equal(crossLink.anchor, 'open-source-projects--code');
    assert.notEqual(crossLink.target, '_blank');
    await evalJS(`(()=>{[...document.querySelectorAll('#links .al-cat-body p.al-intro a[data-al-lang-link="en"]')].find(x=>x.textContent.includes('Open Source Projects / Code')).click();})()`);
    await wait(2500);
    const afterSwitch = await evalJS(`(()=>{
      const r=document.getElementById('links');
      const open=[...r.querySelectorAll('details[open] > summary .al-cat-name')].map(e=>e.textContent);
      return {lang:r.getAttribute('lang'), entries:r.querySelectorAll('li.al-entry').length, open};
    })()`);
    assert.equal(afterSwitch.lang, 'en');
    assert.equal(afterSwitch.entries, enList.totalEntries);
    assert.ok(afterSwitch.open.some(t => /Open Source Projects/i.test(t)), 'Zielkategorie nicht geoeffnet: ' + afterSwitch.open.join(', '));

    // Dark/Auto im Konfigurator (Review: gemischte Theme-Variablen)
    await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'dark' }] });
    await navigate('/index.html');
    for (const theme of ['dark', 'auto']) {
      await evalJS(`(()=>{const s=document.getElementById('cfg-theme');s.value='${theme}';s.dispatchEvent(new Event('change',{bubbles:true}));})()`);
      await wait(600);
      const th = await evalJS(`(()=>{
        const r=document.getElementById('al-config-preview'), cs=getComputedStyle(r);
        return {theme:r.dataset.alTheme, surface:cs.getPropertyValue('--al-surface').trim(), text:cs.getPropertyValue('--al-text').trim(),
          warn:getComputedStyle(r.querySelector('.al-callout--warn')).backgroundColor, accentSoft:cs.getPropertyValue('--al-accent-soft').trim()};
      })()`);
      assert.equal(th.theme, theme);
      const previewBg = await evalJS(`getComputedStyle(document.getElementById('al-config-preview')).backgroundColor`);
      assert.equal(previewBg, 'rgb(23, 30, 43)', '#al-config-preview-Hintergrund nicht dunkel bei ' + theme);
      assert.equal(th.surface, '#171e2b', 'Dark-Surface fehlt bei ' + theme);
      assert.equal(th.text, '#e2e6ea', 'Dark-Text fehlt bei ' + theme);
      assert.equal(th.warn, 'rgb(33, 26, 12)', 'Dark-Warnbox fehlt bei ' + theme);
      assert.notEqual(th.accentSoft, 'undefined');
    }
    // Standardbeispiel mit data-theme=dark/auto auf heller Hostseite (Review: lesbarer Hintergrund)
    for (const theme of ['dark', 'auto']) {
      await navigate('/examples/minimal.html');
      await evalJS(`document.querySelector('.al-root').setAttribute('data-al-theme','${theme}');`);
      const ex = await evalJS(`(()=>{
        const r=document.querySelector('.al-root'), cs=getComputedStyle(r);
        return {theme:r.dataset.alTheme, bg:cs.getPropertyValue('--al-bg').trim(), rootBg:cs.backgroundColor,
          link:cs.getPropertyValue('--al-link').trim(), text:cs.getPropertyValue('--al-text').trim()};
      })()`);
      assert.equal(ex.bg, '#171e2b', 'Dark-Hintergrund fehlt im Beispiel bei ' + theme);
      assert.equal(ex.rootBg, 'rgb(23, 30, 43)', 'Root-Hintergrund nicht dunkel bei ' + theme);
      assert.equal(ex.link, '#6fa8ea', 'Helle Beispiel-Linkfarbe überschreibt Dark bei ' + theme);
      assert.equal(ex.text, '#e2e6ea');
    }
    // PR #19: Superdark bleibt auf heller Hostseite lesbar
    await navigate('/examples/minimal.html');
    await evalJS(`document.querySelector('.al-root').setAttribute('data-al-theme','superdark');`);
    const sd = await evalJS(`(()=>{
      const r=document.querySelector('.al-root'), cs=getComputedStyle(r);
      return {bg:cs.getPropertyValue('--al-bg').trim(), rootBg:cs.backgroundColor, surface:cs.getPropertyValue('--al-surface').trim()};
    })()`);
    assert.equal(sd.bg, '#0a0a0a');
    assert.equal(sd.rootBg, 'rgb(10, 10, 10)');
    assert.equal(sd.surface, '#0a0a0a');

    // PR #19: Manuelle Kurzfassungen aus JSON werden angewendet
    await navigate('/index.html');
    await evalJS(`(()=>{
      const host=document.createElement('div'); host.id='kurz-test'; document.body.append(host);
      host._awesomeList=AwesomeList.create(host, AwesomeList.normalizeConfig({
        lang:'de', cacheTtl:0, repo:AwesomeList.DEFAULTS.repo, branch:AwesomeList.DEFAULTS.branch,
        kurzUrl:'${BASE}/tests/fixtures/kurz.json', kurzFormat:'json'
      }));
    })()`);
    let kurzText = '';
    for (let t = 0; t < 12; t++) {
      kurzText = await evalJS(`(()=>{
        const li=[...document.querySelectorAll('#kurz-test li.al-entry')].find(x=>x.querySelector('a')?.getAttribute('href')?.includes('bmg-longcovid.de'));
        return li?.querySelector('.al-desc--short')?.textContent || '';
      })()`);
      if (kurzText.includes('Handgepflegte Kurzfassung')) break;
      await wait(500);
    }
    assert.ok(kurzText.includes('Handgepflegte Kurzfassung'), 'Manuelle Kurzfassung nicht angewendet: ' + kurzText);
    await evalJS(`document.getElementById('kurz-test')._awesomeList.destroy(); document.getElementById('kurz-test').remove();`);

    // Review #6: ungültiges data-lang fällt auf die erste Manifest-Sprache zurück
    await navigate('/index.html');
    await evalJS(`(()=>{
      const s=document.createElement('script');
      s.setAttribute('data-lang','zz'); s.setAttribute('data-cache-ttl','0');
      const h=document.createElement('div'); h.id='zz-test'; document.body.append(h);
      h._inst=AwesomeList.create(h, AwesomeList.readConfig(s, null));
    })()`);
    let zz = null;
    for (let t = 0; t < 12; t++) {
      zz = await evalJS(`(()=>{
        const h=document.getElementById('zz-test');
        return {lang:h.getAttribute('lang'), entries:h.querySelectorAll('li.al-entry').length,
          disclaimer:!!h.querySelector('.al-callout--warn'), langbar:h.querySelectorAll('.al-langbar > *').length};
      })()`);
      if (zz.entries === deList.totalEntries) break;
      await wait(500);
    }
    assert.equal(zz.lang, 'de');
    assert.equal(zz.entries, deList.totalEntries);
    assert.ok(zz.disclaimer, 'Hinweis fehlt nach Sprach-Fallback');
    assert.equal(zz.langbar, 2);
    await evalJS(`document.getElementById('zz-test')._inst.destroy(); document.getElementById('zz-test').remove();`);

    // Review #1: Fehler-Fallback-Link (en -> links-en.html, de-DE -> links-de.html)
    for (const [lang, expected] of [['en', 'https://awesome-long-covid-mecfs.github.io/awesome-long-covid-mecfs/links-en.html'], ['de-DE', 'https://awesome-long-covid-mecfs.github.io/awesome-long-covid-mecfs/links-de.html']]) {
      await evalJS(`(()=>{
        const s=document.createElement('script');
        s.setAttribute('data-lang','${lang}'); s.setAttribute('data-source','http://127.0.0.1:1/nope');
        s.setAttribute('data-cache-ttl','0'); s.setAttribute('data-timeout','1500');
        const h=document.createElement('div'); h.id='err-test'; document.body.append(h);
        h._inst=AwesomeList.create(h, AwesomeList.readConfig(s, null));
      })()`);
      let href = '';
      for (let t = 0; t < 12; t++) {
        href = await evalJS(`document.querySelector('#err-test .al-error-link')?.getAttribute('href') || ''`);
        if (href) break;
        await wait(400);
      }
      assert.equal(href, expected, 'Falscher Fehler-Link für ' + lang);
      await evalJS(`document.getElementById('err-test')._inst.destroy(); document.getElementById('err-test').remove();`);
    }

    // Review #2: data-languages-Override bestimmt die geladene Datei
    await evalJS(`(()=>{
      const s=document.createElement('script');
      s.setAttribute('data-lang','fr'); s.setAttribute('data-languages','fr:Français');
      s.setAttribute('data-files-fr','links-de.md'); s.setAttribute('data-cache-ttl','0');
      const h=document.createElement('div'); h.id='override-test'; document.body.append(h);
      h._inst=AwesomeList.create(h, AwesomeList.readConfig(s, null));
    })()`);
    let ov = null;
    for (let t = 0; t < 12; t++) {
      ov = await evalJS(`(()=>{const h=document.getElementById('override-test');return {
        lang:h.getAttribute('lang'), entries:h.querySelectorAll('li.al-entry').length,
        bar:[...h.querySelectorAll('.al-langbar > *')].map(x=>x.textContent)};})()`);
      if (ov.entries === deList.totalEntries) break;
      await wait(500);
    }
    assert.equal(ov.entries, deList.totalEntries);
    assert.equal(ov.lang, 'fr');
    assert.equal(ov.bar.length, 0, 'Einzelne Sprache benötigt keinen Umschalter');
    await evalJS(`document.getElementById('override-test')._inst.destroy(); document.getElementById('override-test').remove();`);

    // S1: regionale Sprachcodes auf Basiscode abbilden
    await evalJS(`(()=>{
      const s=document.createElement('script');
      s.setAttribute('data-lang','en-GB'); s.setAttribute('data-languages','de:DE|en:EN'); s.setAttribute('data-cache-ttl','0');
      const h=document.createElement('div'); h.id='reg-test'; document.body.append(h);
      h._inst=AwesomeList.create(h, AwesomeList.readConfig(s, null));
    })()`);
    let reg = null;
    for (let t = 0; t < 12; t++) {
      reg = await evalJS(`(()=>{const h=document.getElementById('reg-test');return {
        lang:h.getAttribute('lang'), entries:h.querySelectorAll('li.al-entry').length,
        search:h.querySelector('.al-search')?.getAttribute('placeholder')};})()`);
      if (reg.entries === enList.totalEntries) break;
      await wait(500);
    }
    assert.equal(reg.lang, 'en');
    assert.equal(reg.entries, enList.totalEntries);
    assert.equal(reg.search, 'Search …');
    await evalJS(`document.getElementById('reg-test')._inst.destroy(); document.getElementById('reg-test').remove();`);

    // S2: Fehlerstatus mit assertivem aria-live
    const live = await evalJS(`(()=>{
      const s=document.createElement('script');
      s.setAttribute('data-lang','en'); s.setAttribute('data-source','http://127.0.0.1:1/nope');
      s.setAttribute('data-timeout','1200');
      const h=document.createElement('div'); h.id='live-test'; document.body.append(h);
      h._inst=AwesomeList.create(h, AwesomeList.readConfig(s, null));
      return true;
    })()`);
    let alertState = null;
    for (let t = 0; t < 12; t++) {
      alertState = await evalJS(`(()=>{const st=document.querySelector('#live-test .al-status'), al=document.querySelector('#live-test .al-sr-only[role=alert]');return {
        role:st?.getAttribute('role'), live:st?.getAttribute('aria-live'),
        alertLive:al?.getAttribute('aria-live'), alertText:al?.textContent||''};})()`);
      if (alertState.alertText) break;
      await wait(400);
    }
    assert.equal(alertState.role, 'status');
    assert.equal(alertState.live, 'polite');
    assert.equal(alertState.alertLive, 'assertive');
    assert.ok(alertState.alertText.length > 10);
    await evalJS(`document.getElementById('live-test')._inst.destroy(); document.getElementById('live-test').remove();`);

    // S4: Kontakt-Link mit langer Standardadresse bei 320 px ohne Ueberlauf
    await send('Emulation.setDeviceMetricsOverride', { width: 320, height: 800, deviceScaleFactor: 1, mobile: false });
    await navigate('/index.html');
    const narrow = await evalJS(`({inner:innerWidth, scroll:document.documentElement.scrollWidth,
      linkW:Math.round(document.querySelector('#al-config-preview .al-contact-link')?.getBoundingClientRect().width||0)})`);
    assert.ok(narrow.scroll <= narrow.inner, 'Ueberlauf bei 320 px: ' + JSON.stringify(narrow));
    const padL = parseFloat(await evalJS(`getComputedStyle(document.getElementById('al-config-preview')).paddingLeft`));
    assert.ok(padL >= 12, 'Preview-Innenabstand auf Mobil zu klein: ' + padL + 'px');

    // Mobiler Kategorie-Titel neben dem Aufklapp-Pfeil (nicht in einer neuen Zeile)
    await evalJS('scrollTo(0,0)');
    await navigate('/demo-provider/links/index.html');
    const arrow = await evalJS(`(()=>{
      const d=[...document.querySelectorAll('#links details')].find(x=>x.querySelector(':scope > summary .al-cat-name')?.textContent.includes('Material für Praxis'));
      const p=d.closest('details.al-cat'); if(p) p.open=true;
      const s=d.querySelector(':scope > summary'), n=s.querySelector('.al-cat-name');
      return {sy:s.getBoundingClientRect().y, ny:n.getBoundingClientRect().y, nx:n.getBoundingClientRect().x, sx:s.getBoundingClientRect().x};
    })()`);
    assert.ok(Math.abs(arrow.ny - arrow.sy) < 18, 'Kategorietitel beginnt nicht in der Pfeilzeile: ' + JSON.stringify(arrow));
    assert.ok(arrow.nx > arrow.sx + 8, 'Kategorietitel überlappt den Pfeil');
    await send('Emulation.clearDeviceMetricsOverride', {});

    // Toggle-Buttons standardmäßig aus (auch im Konfigurator-Preview)
    await navigate('/index.html');
    const togglesOff = await evalJS(`({
      textBtn:!!document.querySelector('#al-config-preview .al-text-toggle'),
      themeBtn:!!document.querySelector('#al-config-preview .al-theme-toggle'),
      snippet:document.getElementById('snippet').textContent
    })`);
    assert.equal(togglesOff.textBtn, false);
    assert.equal(togglesOff.themeBtn, false);
    assert.ok(!togglesOff.snippet.includes('data-text-toggle'));
    assert.ok(!togglesOff.snippet.includes('data-theme-toggle'));
    await evalJS(`(()=>{const c=document.getElementById('cfg-textToggle');c.checked=true;c.dispatchEvent(new Event('change',{bubbles:true}));})()`);
    await wait(600);
    assert.equal(await evalJS(`!!document.querySelector('#al-config-preview .al-text-toggle')`), true);
    assert.ok((await evalJS(`document.getElementById('snippet').textContent`)).includes('data-text-toggle="true"'));

    // data-default-open: Startzustand der Kategorien
    await navigate('/index.html');
    assert.equal(await evalJS(`document.querySelectorAll('#al-config-preview details[open]').length`), 0);
    assert.ok(!(await evalJS(`document.getElementById('snippet').textContent`)).includes('data-default-open'));
    await evalJS(`(()=>{const c=document.getElementById('cfg-defaultOpen');c.checked=true;c.dispatchEvent(new Event('change',{bubbles:true}));})()`);
    await wait(600);
    assert.equal(await evalJS(`document.querySelectorAll('#al-config-preview details.al-cat[open], #al-config-preview details.al-subcat[open]').length`), await evalJS(`document.querySelectorAll('#al-config-preview details.al-cat, #al-config-preview details.al-subcat').length`));
    assert.ok((await evalJS(`document.getElementById('snippet').textContent`)).includes('data-default-open="true"'));

    // Kein #preview-Sprung beim Umschalten einer Option
    await send('Page.navigate', { url: BASE + '/index.html#preview' });
    await wait(2500);
    await evalJS('scrollTo(0,0)');
    await wait(200);
    await evalJS(`(()=>{const c=document.getElementById('cfg-toc');c.checked=true;c.dispatchEvent(new Event('change',{bubbles:true}));})()`);
    await wait(500);
    assert.equal(await evalJS('Math.round(scrollY)'), 0, 'Seite springt beim Optionswechsel zu #preview');

    // Blocker-Regression: AwesomeListConfig.i18n darf i18n() nicht überschatten
    await navigate('/index.html');
    const i18nOut = await evalJS(`(()=>{
      window.AwesomeListConfig = { i18n: { en: { search: 'Custom search' } } };
      const s=document.createElement('script'); s.setAttribute('data-lang','en');
      const h=document.createElement('div'); h.id='i18n-test'; document.body.append(h);
      h._inst=AwesomeList.create(h, AwesomeList.readConfig(s, null));
      const out={search:h.querySelector('.al-search')?.getAttribute('placeholder'),
        expand:h.querySelector('.al-toolbar button')?.textContent,
        hint:h.querySelector('.al-lang-hint')?.textContent};
      h._inst.destroy(); h.remove(); delete window.AwesomeListConfig;
      return out;
    })()`);
    assert.equal(i18nOut.search, 'Custom search');
    assert.equal(i18nOut.expand, 'Expand all');
    assert.equal(i18nOut.hint, 'Resources in other countries/languages');

    // data-default-open="true" und kurzes HTML-Attribut auf eingebetteter Seite
    for (const attr of ['data-default-open="true"', 'data-default-open']) {
      await evalJS(`(()=>{
        const s=document.createElement('script'); s.setAttribute('data-lang','de');
        s.setAttribute('${attr.split('=')[0]}', ${attr.includes('=') ? "'true'" : "''"});
        const h=document.createElement('div'); h.id='open-test'; document.body.append(h);
        h._inst=AwesomeList.create(h, AwesomeList.readConfig(s, null));
      })()`);
      let openState = null;
      for (let t = 0; t < 12; t++) {
        openState = await evalJS(`(()=>{const h=document.getElementById('open-test');return {
          open:h.querySelectorAll('details.al-cat[open], details.al-subcat[open]').length,
          total:h.querySelectorAll('details.al-cat, details.al-subcat').length};})()`);
        if (openState.total > 0) break;
        await wait(500);
      }
      assert.equal(openState.open, openState.total, 'Kategorien nicht offen für ' + attr);
      await evalJS(`document.getElementById('open-test')._inst.destroy(); document.getElementById('open-test').remove();`);
    }

    // Direktaufruf mit #preview: kein initialer Anchor-Sprung (frischer Seitenaufruf)
    await navigate('/examples/minimal.html');
    await send('Page.navigate', { url: BASE + '/index.html#preview' });
    await wait(2000);
    const directHash = await evalJS(`({hash:location.hash, scrollY:Math.round(scrollY)})`);
    assert.equal(directHash.hash, '', '#preview nicht aus URL entfernt');
    assert.equal(directHash.scrollY, 0, 'Initialer Sprung zu #preview');

    await send('Emulation.setEmulatedMedia', { features: [] });

    assert.deepEqual(errors, [], 'Browser-Konsolenfehler: ' + errors.join('; '));
    console.log('Alle Browser-Integrationstests bestanden.');
  } finally {
    ws.close();
  }
}

main().catch(e => { console.error(e); process.exit(1); });
