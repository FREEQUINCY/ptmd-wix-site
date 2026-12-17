// /book-online shows the vehicle-first selector set in the editor.
// No redirect: Book a Package links land here, and their
// vehicle/service/specialty query preselect is passed into the selector.
// The originally visible embed is a nested Code embed (filesusr outer,
// vehicle-first inner iframe), so do NOT collapse it or expand the
// hidden direct embed: postMessage the query into the visible embed.
// vehicle-first listens for ptmd.vehicle-first.preselect.v1 and
// reloads itself with that query (same preselect path as direct URL).
import wixLocationFrontend from 'wix-location-frontend';

$w.onReady(() => {
  const query = wixLocationFrontend.query || {};
  const allowed = ['vehicle', 'service', 'specialty', 'page', 'step', 'category'];
  const params = {};
  for (const key of allowed) {
    const value = query[key];
    if (typeof value === 'string' && value) params[key] = value;
  }
  if (!Object.keys(params).length) return;
  const message = { type: 'ptmd.vehicle-first.preselect.v1', params };
  const send = () => {
    for (const frame of $w('HtmlComponent')) {
      try { frame.postMessage(message); } catch (_) {}
    }
  };
  // Embed may still be loading; repeat until inner selector has it.
  // Listener ignores a query it already has, so repeats are harmless.
  send();
  setTimeout(send, 300);
  setTimeout(send, 1000);
  setTimeout(send, 2500);
});
