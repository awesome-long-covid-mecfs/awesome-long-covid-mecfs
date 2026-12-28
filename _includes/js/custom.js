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

  if (typeof window.jtd !== 'undefined' && typeof window.jtd.onReady === 'function') {
    window.jtd.onReady(openExternalLinksInNewTab);
  } else if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', openExternalLinksInNewTab);
  } else {
    openExternalLinksInNewTab();
  }
})();
