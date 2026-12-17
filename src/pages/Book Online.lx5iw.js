// /book-online shows the vehicle-first selector set in the editor.
// No redirect: Book a Package links land here, and their
// vehicle/service/specialty query preselect is passed into the selector
// embed. Packages link onward to Urable or the quote form from there.
import wixLocationFrontend from 'wix-location-frontend';

$w.onReady(() => {
  const query = wixLocationFrontend.query || {};
  const allowed = ['vehicle', 'service', 'specialty', 'page', 'step', 'category'];
  const params = new URLSearchParams();
  for (const key of allowed) {
    const value = query[key];
    if (typeof value === 'string' && value) params.set(key, value);
  }
  const selector = 'https://ptmd-service-grid-review.pages.dev/vehicle-first/';
  const all = $w('HtmlComponent');
  const bySrc = all.filter(frame => {
    try { return /\/vehicle-first\/?$/.test(new URL(frame.src).pathname); }
    catch (_) { return false; }
  });
  // Actual embed element: a Code embed reports a filesusr src, not
  // vehicle-first, so fall back to this page's only HtmlComponent.
  const frames = bySrc.length ? bySrc : [$w("#html6")].filter(Boolean);
  const next = selector + ([...params.keys()].length ? '?' + params.toString() : '');
  for (const frame of frames) {
    if (frame.src !== next) frame.src = next;
    if (frame.collapsed && typeof frame.expand === 'function') frame.expand();
  }
  // Collapse the duplicate selector embed (Code/filesusr copy showing
  // the bare query) so only the preselected #html6 selector is visible.
  for (const frame of all) {
    if (frames.includes(frame)) continue;
    const src = typeof frame.src === 'string' ? frame.src : '';
    if (!/vehicle-first|filesusr|ptmd-service-grid-review/.test(src)) continue;
    if (!frame.collapsed && typeof frame.collapse === 'function') frame.collapse();
  }
});
