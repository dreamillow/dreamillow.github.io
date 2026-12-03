// Which home page to show: the paper village (three.js) or the original static page. Runs in <head>, before the
// first paint, so the chosen style shows from the start. Phones and tablets open the static page; the switch button
// keeps the visitor's choice. ?view=village or ?view=classic forces one.
(function () {
  var KEY = 'dreamillow-view', view = null, root = document.documentElement;
  try { view = localStorage.getItem(KEY); } catch (e) { /* storage blocked: decide by device */ }
  var q = /[?&]view=(village|classic)\b/.exec(location.search);
  if (q) view = q[1];
  if (view !== 'village' && view !== 'classic') {
    view = matchMedia('(pointer: coarse)').matches || Math.min(screen.width, innerWidth) < 760 ? 'classic' : 'village';
  }
  root.setAttribute('data-view', view);
  var theme = document.querySelector('meta[name="theme-color"]');
  if (view === 'classic') {
    var css = document.getElementById('village-css');   // its rules are scoped to the village view: skip loading it
    if (css) css.disabled = true;
  } else if (theme) theme.setAttribute('content', '#c3bb9c');
  document.addEventListener('DOMContentLoaded', function () {
    var btn = document.querySelector('.view-switch');
    if (!btn) return;
    btn.textContent = btn.getAttribute(view === 'village' ? 'data-to-classic' : 'data-to-village');
    btn.hidden = false;
    btn.addEventListener('click', function () {
      try { localStorage.setItem(KEY, view === 'village' ? 'classic' : 'village'); } catch (e) { /* no storage: use the URL */ }
      var url = location.pathname + '?view=' + (view === 'village' ? 'classic' : 'village');
      location.replace(url);
    });
  });
})();
