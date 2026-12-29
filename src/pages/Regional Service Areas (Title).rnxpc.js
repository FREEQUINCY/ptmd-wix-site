// PTMD location master: existing service destinations only.
import { PTMD_SITE, PTMD_SERVICE_LINKS as SERVICE_LINKS, PTMD_LOCATION_FAQ_BASE } from 'public/ptmd-links.js';
function linkPhrase(element, phrase, url) {
  const html = element.html;
  if (!html || !html.includes(phrase)) return;
  let found = false;
  const edited = html.replace(/<a\b[^>]*>[\s\S]*?<\/a>/gi, (anchor) => {
    if (!anchor.includes(phrase)) return anchor;
    found = true;
    return anchor.replace(/\bhref\s*=\s*(["'])[^"']*\1/i, 'href="' + url + '"');
  });
  const next = found ? edited : html.replace(phrase, '<a href="' + url + '" target="_self">' + phrase + '</a>');
  if (next !== html) element.html = next;
}
function linkServiceRow($item,item) {
  const body = $item("#text575");
  const match = SERVICE_LINKS.find(([phrase]) => (body.text || "").includes(phrase));
  if (match) linkPhrase(body, ...match);
  if (match && match[0] === "Explore Ceramic Coating") linkPhrase($item("#text576"), "Ceramic Coating", match[1]);
  linkPhrase($item("#text576"), "Paint Protection Film (PPF)", PTMD_SITE + "/paintprotectionfilm");
}
$w.onReady(function () {
  $w("#button194").link = "/mobile-detailing-services";
  $w("#repeater5").onItemReady(linkServiceRow);
  $w("#repeater5").forEachItem(linkServiceRow);
});

// Location FAQ: use the current CMS item with the hosted accordion.
$w.onReady(function () {
  const dataset = $w('#dynamicDataset');
  const faq = $w('#html22');
  const base = PTMD_LOCATION_FAQ_BASE;
  let previous;
  onUsrDatasetReady(dataset, () => {
    const item = dataset.getCurrentItem();
    const route = item && item['link-regional-service-areas-title'];
    const match = typeof route === 'string' && route.match(/\/service-areas\/([^/?#]{1,140})\/?(?:[?#].*)?$/);
    let slug = '';
    try { if (match) slug = decodeURIComponent(match[1]).replace(/,/g, '').toLowerCase(); } catch (_) {}
    const next = /^[a-z0-9-]{1,120}$/.test(slug) ? base + '?location=' + encodeURIComponent(slug) : base;
    if (previous !== next) { faq.src = next; previous = next; }
  });
});
