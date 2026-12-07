import { resolveService } from './ptmd-service-nav.js';

const publicOrigin = 'https://www.primetimemobiledetail.com';
const indexPage = '/mobile-detailing-services';
const quote = (oldPath, count = 1, label = 'GET A QUOTE NOW!') => ({ oldPath, count, label });
const pages = Object.freeze({
  '/auto-detail': {
    quote: quote('/vehicle-type'),
    learn: { label: 'Learn More About Car Detailing', oldPath: '/Services/Car-Detailing', key: 'car' }
  },
  '/boat-watercraft-detail': {
    quote: quote('/serviceoptions/boat'),
    learn: { label: 'Learn More about Boat Detailing', oldPath: '/Services/Boat-Detailing', key: 'boat' }
  },
  '/5th-wheel-campers': {
    quote: quote('/vehicle-type'),
    learn: { label: 'Learn More about RV Detailing ‣', oldPath: '/Services/RV-Detailing', key: 'rv' }
  },
  '/social-media-gallery': { quote: quote('/vehicle-type', 2) },
  [indexPage]: { quote: quote('/vehicle-type', 1, 'GET A QUOTE') }
});
const itemIds = new Set([
  '0d0f809d-0d75-42b7-b4ef-26ffc91ce480', '110dc6b2-583a-4f43-a206-4a5e6057e50d',
  '59eb74f8-ad50-450d-b7bc-dfb6efa7ffda', 'f7ca94f2-905f-4410-b6eb-e6ce42873260',
  'ae9577bb-590c-4045-9e07-31f6a380c1bb', '2bdd353b-6c4b-40bb-8daa-6fc94fee0a4b',
  '7389573c-ccd0-4937-8cba-306244675ae1', 'fd407579-06aa-4f20-90d0-e02563f9bf8d',
  '72675c1e-3920-40a5-95c7-04d8d704da21', 'e5e81101-a654-4d9f-8d18-f5f34aaf77e0',
  'c327237e-4347-447f-a783-35a95e0b705c', '00d23724-734e-4f3d-bdf7-79c4633a2f36'
]);
const exactLink = (actual, path) => actual === path || actual === publicOrigin + path;

function select($scope, selector) {
  try {
    const found = $scope(selector);
    return Array.isArray(found) ? found : found ? [found] : [];
  } catch (_) { return []; }
}

function sameTab(element, path) {
  // Native Wix relative page link, not an external web link or a click overlay.
  // Clear a bound DynamicPageLink's explicit _blank before replacing its link.
  if (element.target === '_blank') element.target = '_self';
  element.link = path;
  // Some element types expose target on every link; some only before reassigning it.
  if (element.target === '_blank') element.target = '_self';
}

function patchQuotes($w, rule, path) {
  const found = select($w, 'Button').filter(button =>
    button.label === rule.label && exactLink(button.link, rule.oldPath) && button.target !== '_blank'
  );
  if (found.length !== rule.count) return false;
  found.forEach(button => sameTab(button, path));
  return true;
}

function patchLearn($w, rule, path) {
  const variants = [rule.oldPath, publicOrigin + rule.oldPath].flatMap(href =>
    ['"', "'"].map(q => ({ old: ' href=' + q + href + q, next: ' href=' + q + path + q }))
  );
  const matches = [];
  for (const element of select($w, 'Text')) {
    if (element.text !== rule.label || typeof element.html !== 'string') continue;
    for (const href of variants) {
      const first = element.html.indexOf(href.old);
      if (first < 0 || first !== element.html.lastIndexOf(href.old)) continue;
      const before = element.html.lastIndexOf('<', first);
      const after = element.html.indexOf('>', first);
      if (before < 0 || after < 0 || !element.html.slice(before, after).startsWith('<a ')) continue;
      matches.push({ element, next: element.html.replace(href.old, href.next) });
    }
  }
  if (matches.length !== 1) return false;
  matches[0].element.html = matches[0].next;
  return true;
}

function liveItemPath(item) {
  const path = item?.['link-Services-serviceName'];
  if (!itemIds.has(item?._id) || typeof item.serviceName !== 'string' || typeof path !== 'string') return null;
  const parts = path.split('/');
  if (parts.length !== 3 || parts[0] !== '' || parts[1] !== 'Services' || !parts[2] ||
      parts[2].startsWith('-') || parts[2].endsWith('-')) return null;
  for (const c of parts[2]) if (!'abcdefghijklmnopqrstuvwxyz0123456789-'.includes(c)) return null;
  return path;
}

function patchIndexItem($item, item) {
  const path = liveItemPath(item);
  if (!path) return false;
  const matches = select($item, 'Button').filter(button =>
    button.label === item.serviceName && button.target === '_blank' && exactLink(button.link, path)
  );
  if (matches.length !== 1) return false;
  sameTab(matches[0], path);
  return true;
}

function wireIndex($w) {
  const repeaters = select($w, 'Repeater');
  const applyBoundItems = () => repeaters.forEach(repeater => repeater.forEachItem(patchIndexItem));
  for (const repeater of repeaters) repeater.onItemReady(patchIndexItem);
  // Wix datasets can overwrite onItemReady values. Repeat once after data binding.
  const datasets = new Set([...select($w, 'Dataset'), ...select($w, '#comp-jtp1wj7y')]);
  for (const dataset of datasets) {
    if (typeof dataset.onReady === 'function') dataset.onReady(applyBoundItems);
  }
  applyBoundItems();
}

export async function wireGalleryNavigation($w, page, sources) {
  if (!Object.hasOwn(pages, page)) return;
  const rule = pages[page];
  if (page === indexPage) wireIndex($w);
  await Promise.allSettled([
    resolveService('book', sources).then(result => result && patchQuotes($w, rule.quote, result.path)),
    rule.learn ? resolveService(rule.learn.key, sources)
      .then(result => result && patchLearn($w, rule.learn, result.path)) : Promise.resolve()
  ]);
}
