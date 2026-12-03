// The village loads after the page's own content: a loading card covers the page while the scene builds (the build
// runs in one go, so the card's motion is compositor-only CSS), and goes away when the village is up or cannot be.
const root = document.documentElement, loader = document.querySelector('.village-loader');
const classic = root.getAttribute('data-view') === 'classic';   // assets/view.js: the static page, no village
const done = () => { root.classList.remove('village-loading'); if (loader) setTimeout(() => loader.remove(), 800); };
if (classic) loader?.remove();
else if (loader) { loader.hidden = false; root.classList.add('village-loading'); }
// no WebGL, or the scene failed: the static page instead
const fallback = (e) => { console.warn('village scene unavailable:', e); root.setAttribute('data-view', 'classic'); document.querySelector('body > canvas')?.remove(); done(); };
const start = () => import('./scene.js').then(done, fallback);
if (classic) { /* the original page, as it was */ }
else if ('requestIdleCallback' in window) requestIdleCallback(start, { timeout: 600 });
else setTimeout(start, 100);
