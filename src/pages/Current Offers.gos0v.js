// Current Offers keeps its existing Wix card layout. Action destinations come
// from PTMDDealActions, keyed to the existing repeater item IDs.
import wixData from 'wix-data';
import wixWindowFrontend from 'wix-window-frontend';

const collection = 'PTMDDealActions';
const urablePrefix = 'https://app.urable.com/virtual-shop/xITi5fJimggACyIaTWXf';
const sitePrefix = 'https://www.primetimemobiledetail.com/';

function safeDestination(url) {
  if (typeof url !== 'string' || url.length > 500) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' && !parsed.username && !parsed.password &&
      (url === urablePrefix || url.startsWith(urablePrefix + '/') || url.startsWith(sitePrefix));
  } catch (_) {
    return false;
  }
}

function repeaterKey(itemData) {
  const raw = typeof itemData?._id === 'string' ? itemData._id : '';
  return raw.startsWith('item') ? raw.slice(4) : raw;
}

$w.onReady(async () => {
  if (wixWindowFrontend.rendering.env !== 'browser') return;
  const mode = wixWindowFrontend.viewMode;
  if (mode !== 'Site' && mode !== 'Preview') return;
  const repeater = $w('#repeater1');
  if (typeof repeater?.forEachItem !== 'function') return;

  try {
    const result = await wixData.query(collection).limit(100).find();
    const items = result.items || [];
    const byKey = new Map();
    for (const row of items) {
      if (typeof row.legacyItemKey !== 'string' || !safeDestination(row.destinationUrl) ||
          byKey.has(row.legacyItemKey)) continue;
      byKey.set(row.legacyItemKey, row.destinationUrl);
    }
    let matched = 0;
    const observed = [];
    repeater.forEachItem(($item, itemData) => {
      const key = repeaterKey(itemData);
      observed.push(key);
      const destination = byKey.get(key);
      if (!destination) return;
      const button = $item('#button1');
      if (!button || typeof button.link !== 'string') return;
      button.link = destination;
      button.target = '_self';
      matched += 1;
    });
    console.info('[PTMD deals source]', JSON.stringify({collection, records: items.length, matched, observed}));
  } catch (error) {
    // Keep Wix's configured buttons functional if the collection cannot be read.
    console.warn('[PTMD deals source] CMS read failed', String(error));
  }
});
