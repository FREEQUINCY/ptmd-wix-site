// Velo API Reference: https://www.wix.com/velo/reference/api-overview/introduction

$w.onReady(function () {

	// Write your Javascript code here using the Velo framework API

	// Print hello world:
	// console.log("Hello world!");

	// Call functions on page elements, e.g.:
	// $w("#button1").label = "Click me!";

	// Click "Run", or Preview your site, to execute your code

});

// Assisted quotes for the two specialty paths that are not in the booking selector.
import wixLocationFrontend from 'wix-location-frontend';
import wixWindowFrontend from 'wix-window-frontend';
import { fetch as ptmdFetch } from 'wix-fetch';
const ptmdQuoteRoutes = Object.freeze({
  'camper-ceramic-coating': ['/ceramic-coating-packages', 'Call for a camper coating quote'],
  'fleet-detailing': ['/vehicle-type', 'Call for a fleet quote']
});
$w.onReady(function () {
  if (wixWindowFrontend.viewMode !== 'Preview') return;
  const phone = 'tel:+19194360143';
  let original;
  function syncSpecialtyQuote() {
    const path = wixLocationFrontend.path;
    if (!Array.isArray(path) || !path.length) return;
    const parts = path.length === 1 ? [wixLocationFrontend.prefix, ...path] : path;
    if (parts.length !== 2 || String(parts[0]).toLowerCase() !== 'services') return;
    const rule = ptmdQuoteRoutes[String(parts[1]).toLowerCase()];
    if (original && original.button.link === phone) {
      if (rule && original.button.label === rule[1]) return;
      original.button.link = original.link;
      original.button.label = original.label;
    }
    original = null;
    if (!rule) return;
    const match = $w('Button').filter(b => b.label === 'Get a quote now!' && [rule[0], 'https://www.primetimemobiledetail.com'+rule[0]].includes(b.link));
    if (match.length !== 1) return;
    const button = match[0];
    original = {button, label: button.label, link: button.link};
    button.link = phone;
    button.label = rule[1];
  }
  syncSpecialtyQuote();
  // The dynamically bound button can become readable just after page readiness.
  setTimeout(syncSpecialtyQuote, 300);
  setTimeout(syncSpecialtyQuote, 1000);
  $w('Dataset').forEach(ds => { if (typeof ds.onReady === 'function') ds.onReady(syncSpecialtyQuote); });
  wixLocationFrontend.onChange(syncSpecialtyQuote);
});

// PTMD Learn More: the Wix CMS item selects the owner-hosted USR projection.
// No Live CMS writes and no preview assets on the published Wix site.
const ptmdLearnMoreHost = 'https://ptmd-learn-more.smartforms-ptmd-frontend.pages.dev';
const ptmdLearnMoreSlots = Object.freeze({
  gallery: '#html28', benefits: '#html29', pricing: '#html32',
  faq: '#html30', steps: '#html33'
});
const ptmdLearnMoreKeys = new Set([
  'car-detailing', 'camper-ceramic-coating', 'car-ceramic-coating',
  'boat-ceramic-coating', 'truck-wash-detailing', 'rv-detailing',
  'ceramic-coating-summary', 'fleet-detailing', 'mobile-detailing-summary',
  'boat-detailing', 'aircraft-detailing', 'private-collection-detailing'
]);
const ptmdDefaultHeroPrices = Object.freeze({
  "car-detailing": "Starting at $80 for sedans · Exterior wash · Light Wash",
  "camper-ceramic-coating": "Request a quote",
  "car-ceramic-coating": "Starting at $600 · Silver exterior coating",
  "boat-ceramic-coating": "Request a quote",
  "truck-wash-detailing": "Starting at $130 · Tractor cab exterior wash",
  "rv-detailing": "Starting at $8/ft · RV exterior wash",
  "ceramic-coating-summary": "Starting at $600 · Automotive ceramic coating",
  "fleet-detailing": "Request a quote",
  "mobile-detailing-summary": "Starting at $80 for sedans · Exterior wash · Light Wash",
  "boat-detailing": "Starting at $12/ft · Boat exterior wash",
  "aircraft-detailing": "Request a quote",
  "private-collection-detailing": "Request a quote"
});
const ptmdNoVerifiedBenefits = new Set(['aircraft-detailing', 'private-collection-detailing']);
const ptmdDefaultLocation = 'Raleigh, North Carolina, USA';
let ptmdLocationRequest;
function ptmdGetHeroContext() {
  if (!ptmdLocationRequest) ptmdLocationRequest = ptmdFetch(ptmdLearnMoreHost + '/hero-context', {
    cache: 'no-store', credentials: 'omit'
  }).then(reply => reply.ok ? reply.json() : null).catch(() => null);
  return ptmdLocationRequest;
}
function ptmdLocationLabel(context) {
  const value = context?.location;
  if (context?.schema !== 'ptmd.hero-context.v1' || typeof value !== 'string' || value.length > 110) return ptmdDefaultLocation;
  const [city, state, country, ...rest] = value.split(', ');
  const regions = new Set(['North Carolina', 'South Carolina', 'Virginia']);
  if (!city?.trim() || city.includes(',') || [...city].some(c => c.charCodeAt(0) < 32)
      || !regions.has(state) || country !== 'USA' || rest.length) return ptmdDefaultLocation;
  return value;
}
// The location title belongs to the shared Wix template, independently of optional embeds.
$w.onReady(() => {
  const title = $w('#text597');
  if (!title || typeof title.text !== 'string') return;
  title.text = ptmdDefaultLocation;
  if (wixWindowFrontend.rendering.env !== 'browser') return;
  ptmdGetHeroContext().then(context => { title.text = ptmdLocationLabel(context); });
});

$w.onReady(() => {
  if (wixWindowFrontend.viewMode !== 'Preview') return;
  const slots = Object.entries(ptmdLearnMoreSlots).map(([kind, id]) => [kind, $w(id)]);
  const dataset = $w('#dynamicDataset');
  if (typeof dataset?.onReady !== 'function' ||
      slots.some(([, slot]) => typeof slot?.expand !== 'function' || typeof slot?.collapse !== 'function')) {
    console.warn('[PTMD Learn More] Current Wix layout does not expose all required slots.');
    return;
  }
  const booking = $w('#html27');
  const bookingUrl = ptmdLearnMoreHost + '/booking-buttons/';
  if (typeof booking?.onMessage === 'function' && booking.src !== bookingUrl) booking.src = bookingUrl;
  const priceText = $w('#text61');
  const compact = value => typeof value === 'string' && value.trim().length > 0 && value.length < 140;
  let heroData;
  let galleryHeroPrice;
  let currentService = null;
  let priceSlot;
  priceText.text = '';
  function renderHero() {
    const price = currentService && (galleryHeroPrice || heroData?.prices?.[currentService] || ptmdDefaultHeroPrices[currentService]);
    priceText.text = compact(price) ? price.split(' · ', 1)[0] : '';
    if (!priceSlot) return;
    if (!compact(price) || !price.startsWith('Starting at $')) {
      priceSlot.collapse();
      return;
    }
    const url = ptmdLearnMoreHost + '/pricing/?service=' + encodeURIComponent(currentService);
    if (priceSlot.src !== url) priceSlot.src = url;
    priceSlot.expand();
  }
  if (wixWindowFrontend.rendering.env === 'browser') {
    ptmdGetHeroContext()
      .then(payload => {
        if (payload?.schema !== 'ptmd.hero-context.v1') return;
        heroData = payload;
        renderHero();
      })
      .catch(() => { /* Keep Raleigh and don’t display an unverified price. */ });
  }
  const gallery = $w('#html28');
  gallery.onMessage(({data}) => {
    if (data?.type !== 'ptmd.hero-context.v1' || !currentService || data.service !== currentService ||
        gallery.src !== ptmdLearnMoreHost + '/gallery/?service=' + encodeURIComponent(currentService)) return;
    if (compact(data.price)) galleryHeroPrice = data.price;
    renderHero();
  });
  function showCurrentService() {
    const item = dataset.getCurrentItem();
    const prefix = '/Services/';
    const route = item?.['link-Services-serviceName'];
    const resolved = item?._id && typeof route === 'string' && route.startsWith(prefix)
      ? route.slice(prefix.length) : '';
    const key = ptmdLearnMoreKeys.has(resolved) ? resolved : null;
    if (currentService !== key) galleryHeroPrice = null;
    currentService = key;
    console.info('[PTMD Learn More] preview service', key || 'unmapped');
    for (const [kind, slot] of slots) {
      if (kind === 'pricing') { priceSlot = slot; continue; }
      if (!key || (kind === 'benefits' && ptmdNoVerifiedBenefits.has(key))) {
        slot.collapse();
        continue;
      }
      const path = kind === 'benefits' ? '/services/?view=detail&service=' : '/' + kind + '/?service=';
      const url = ptmdLearnMoreHost + path + encodeURIComponent(key);
      if (slot.src !== url) slot.src = url;
      slot.expand();
    }
    renderHero();
  }
  dataset.onReady(() => {
    dataset.onCurrentIndexChanged(showCurrentService);
    showCurrentService();
  });
});


// Service-specific live projection. Only approved Live CMS identities are accepted.
const ptmdLivePricedServices = Object.freeze({
  "car-detailing": [
    "59eb74f8-ad50-450d-b7bc-dfb6efa7ffda",
    "Car Detailing",
    "Starting at $100 for sedans · Light Detail"
  ],
  "mobile-detailing-summary": [
    "e5e81101-a654-4d9f-8d18-f5f34aaf77e0",
    "Mobile Detailing Summary",
    "Starting at $100 for sedans · Light Detail"
  ]
});
$w.onReady(() => {
  if (wixWindowFrontend.viewMode !== 'Site') return;
  const dataset = $w('#dynamicDataset');
  if (typeof dataset?.onReady !== 'function' || typeof dataset.getCurrentItem !== 'function') return;
  const prefix = '/Services/';
  const base = ptmdLearnMoreHost;
  let active;
  function selection(item) {
    const route = item?.['link-Services-serviceName'];
    if (typeof route !== 'string' || !route.startsWith(prefix)) return null;
    const slug = route.slice(prefix.length);
    if (slug === 'boat-ceramic-coating' && item._id === '2bdd353b-6c4b-40bb-8daa-6fc94fee0a4b' &&
        item.serviceName === 'Boat Ceramic Coating') return {slug, label: '', guide: null};
    if (!Object.hasOwn(ptmdLivePricedServices, slug)) return null;
    const [id, name, label] = ptmdLivePricedServices[slug];
    if (item._id !== id || item.serviceName !== name) return null;
    return {slug, label, guide: base + '/pricing/detailing/?service=' + encodeURIComponent(slug)};
  }
  function restore() {
    if (!active) return;
    for (const [slot, prior, injected] of active.blocks) {
      if (slot.src === injected) slot.src = prior;
    }
    const {priceText, pricing, label, originalPriceSrc, originalCollapsed, selected} = active;
    if (priceText.text === selected.label) priceText.text = label;
    if ((selected.guide === pricing.src) || (!selected.guide && pricing.src === originalPriceSrc)) {
      if (selected.guide) pricing.src = originalPriceSrc;
      if (originalCollapsed !== pricing.collapsed) {
        if (originalCollapsed) pricing.collapse();
        else pricing.expand();
      }
    }
    active = undefined;
  }
  function refresh() {
    const selected = selection(dataset.getCurrentItem());
    if (active && active.selected.slug === selected?.slug) return;
    restore();
    if (!selected) return;

    const key = encodeURIComponent(selected.slug);
    const routes = {
      gallery: base + '/gallery/?service=' + key,
      benefits: base + '/services/?view=detail&service=' + key,
      faq: base + '/faq/?service=' + key
    };
    const blocks = Object.entries(routes).map(([kind, injected]) => {
      const slot = $w(ptmdLearnMoreSlots[kind]);
      return [slot, slot?.src, injected];
    });
    const priceText = $w('#text61');
    const pricing = $w(ptmdLearnMoreSlots.pricing);
    if (blocks.some(([, prior]) => typeof prior !== 'string') ||
        typeof pricing?.src !== 'string' ||
        typeof pricing?.collapse !== 'function' || typeof pricing.expand !== 'function' ||
        typeof pricing.collapsed !== 'boolean' || typeof priceText?.text !== 'string') return;

    active = {blocks, priceText, pricing, label: priceText.text, originalPriceSrc: pricing.src,
      originalCollapsed: pricing.collapsed, selected};
    priceText.text = selected.label;
    if (selected.guide) {
      if (pricing.src !== selected.guide) pricing.src = selected.guide;
      if (pricing.collapsed) pricing.expand();
    } else if (!pricing.collapsed) pricing.collapse();
    for (const [slot, prior, injected] of blocks) {
      if (prior !== injected) slot.src = injected;
    }
  }
  dataset.onReady(() => {
    if (typeof dataset.onCurrentIndexChanged === 'function') dataset.onCurrentIndexChanged(refresh);
    refresh();
  });
});
