/*!
 * Externe Links im Inhaltsbereich in einem neuen Tab öffnen.
 * just-the-docs bindet _includes/js/custom.js am Ende von assets/js/just-the-docs.js ein.
 *
 * Drei Filter: nur Links in <main>, nur http(s), nur fremde Domain.
 * Damit bleiben Inhaltsverzeichnis (#...), interne Seiten (links-de.html, MARKERS.md),
 * Navigation, Sprachleiste und Footer im selben Tab.
 */
(function () {
  function openExternalLinksInNewTab() {
    var main = document.querySelector('main');
    if (!main) return;
    var links = main.querySelectorAll('a[href]');
    for (var i = 0; i < links.length; i++) {
      var a = links[i];
      var href = a.getAttribute('href') || '';
      if (!/^https?:\/\//i.test(href)) continue;
      if (a.host === window.location.host) continue;
      a.target = '_blank';
      var rel = (a.getAttribute('rel') || '').split(/\s+/).filter(Boolean);
      if (rel.indexOf('noopener') < 0) rel.push('noopener');
      if (rel.indexOf('noreferrer') < 0) rel.push('noreferrer');
      a.setAttribute('rel', rel.join(' '));
    }
  }

  /** Explizite Sprachwahl merken, damit die Root-Weiche / sie spaeter respektiert. */
  function rememberLanguageChoice() {
    var links = document.querySelectorAll('a[href$="links-de.html"], a[href$="links-en.html"]');
    for (var i = 0; i < links.length; i++) {
      links[i].addEventListener('click', function () {
        var lang = /links-de\.html$/.test(this.getAttribute('href') || '') ? 'de' : 'en';
        try { window.localStorage.setItem('awesome-list-lang', lang); } catch (e) { /* privater Modus */ }
      });
    }
  }

  function init() {
    openExternalLinksInNewTab();
    rememberLanguageChoice();
  }

  if (typeof window.jtd !== 'undefined' && typeof window.jtd.onReady === 'function') {
    window.jtd.onReady(init);
  } else if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
