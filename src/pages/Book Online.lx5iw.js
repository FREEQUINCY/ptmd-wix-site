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
  // Duplicate visible embed carries the editor height; preselected
  // embed may be collapsed/blank (height 0). Transfer height first.
  const duplicates = all.filter(frame => {
    if (frames.includes(frame)) return false;
    const src = typeof frame.src === 'string' ? frame.src : '';
    return /vehicle-first|filesusr|ptmd-service-grid-review/.test(src);
  });
  const visibleHeight = Math.max(0, ...duplicates.map(f => Number(f.height) || 0));
  for (const frame of frames) {
    if (frame.src !== next) frame.src = next;
    if (frame.collapsed && typeof frame.expand === 'function') frame.expand();
    if (typeof frame.show === 'function') frame.show();
    const target = visibleHeight >= 400 ? visibleHeight : 900;
    if (!(Number(frame.height) >= 400)) {
      try { frame.height = target; } catch (_) {}
    }
  }
  // Collapse duplicate only after preselected embed has real height.
  for (const frame of duplicates) {
    if (!frame.collapsed && typeof frame.collapse === 'function') frame.collapse();
  }
});
