// /book-online shows the vehicle-first selector set in the editor.
// No redirect: Book a Package links land here, and their
// vehicle/service/specialty query preselect is passed into the selector
// embed. Packages link onward to Urable or the quote form from there.
import wixLocationFrontend from 'wix-location-frontend';

$w.onReady(() => {
  const query = wixLocationFrontend.query || {};
  const allowed = ['vehicle', 'service', 'specialty', 'page', 'step'];
  const params = new URLSearchParams();
  for (const key of allowed) {
    const value = query[key];
    if (typeof value === 'string' && value) params.set(key, value);
  }
  if (![...params.keys()].length) return;
  const frames = $w('HtmlComponent').filter(frame => {
    try { return /\/vehicle-first\/?$/.test(new URL(frame.src).pathname); }
    catch (_) { return false; }
  });
  for (const frame of frames) {
    const url = new URL(frame.src);
    const next = url.origin + url.pathname.replace(/\/?$/, '/') + '?' + params.toString();
    if (frame.src !== next) frame.src = next;
  }
});
