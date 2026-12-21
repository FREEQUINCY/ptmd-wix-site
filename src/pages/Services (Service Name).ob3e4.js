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
import { bookingHeroRelease } from 'public/ptmd-booking-destination.js';
import wixSeoFrontend from 'wix-seo-frontend';
import { ptmdServiceIntroductions } from 'public/ptmd-service-introductions.js';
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
const ptmdServiceFaqHost = 'https://3eb739bd.ptmd-service-grid-review.pages.dev';
const ptmdLearnMoreSlots = Object.freeze({
  gallery: '#html28', benefits: '#html29', pricing: '#html32',
  // Policies & Guarantees (#html33) keeps its Wix-configured embed.
  faq: '#html30'
});
const ptmdAutoGuideItems = new Map([
  ['/Services/car-detailing', '59eb74f8-ad50-450d-b7bc-dfb6efa7ffda'],
  ['/Services/mobile-detailing-summary', 'e5e81101-a654-4d9f-8d18-f5f34aaf77e0']
]);
function ptmdAutoGuideRow(item) {
  const path = item?.['link-Services-serviceName'];
  return typeof path === 'string' && ptmdAutoGuideItems.get(path) === item._id && ptmdAutoGuideItems.has(path);
}
const ptmdLearnMoreKeys = new Set([
  'car-detailing', 'camper-ceramic-coating', 'car-ceramic-coating',
  'boat-ceramic-coating', 'truck-wash-detailing', 'rv-detailing',
  'ceramic-coating-summary', 'fleet-detailing', 'mobile-detailing-summary',
  'boat-detailing', 'aircraft-detailing', 'private-collection-detailing'
]);
const ptmdDefaultHeroPrices = Object.freeze({
  "car-detailing": "Starting at $100 for sedans · Inside & out · Light Detail",
  "camper-ceramic-coating": "Request a quote",
  "car-ceramic-coating": "Starting at $600 · Silver exterior coating",
  "boat-ceramic-coating": "Request a quote",
  "truck-wash-detailing": "Starting at $130 · Tractor cab exterior wash",
  "rv-detailing": "Starting at $8/ft · RV exterior wash",
  "ceramic-coating-summary": "Starting at $600 · Automotive ceramic coating",
  "fleet-detailing": "Request a quote",
  "mobile-detailing-summary": "Starting at $100 for sedans · Inside & out · Light Detail",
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
  const regions = new Set(['North Carolina']); // Canonical area is 20 NC cities; SC/VA labels fall back to Raleigh, NC.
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
  const bookingUrl = bookingHeroRelease;
  if (typeof booking?.onMessage === 'function' && booking.src !== bookingUrl) booking.src = bookingUrl;
  const priceText = $w('#text61');
  const compact = value => typeof value === 'string' && value.trim().length > 0 && value.length < 140;
  let heroData;
  let galleryHeroPrice;
  let currentService = null;
  let canonicalGuide = false;
  let priceSlot;
  priceText.text = '';
  function renderHero() {
    const price = currentService && (galleryHeroPrice || heroData?.prices?.[currentService] || ptmdDefaultHeroPrices[currentService]);
    priceText.text = compact(price) ? price.split(' · ', 1)[0] : '';
    if (!priceSlot || canonicalGuide) return;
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
    canonicalGuide = ptmdAutoGuideRow(item);
    console.info('[PTMD Learn More] preview service', key || 'unmapped');
    for (const [kind, slot] of slots) {
      if (kind === 'pricing') { priceSlot = slot; continue; }
      if (!key || (kind === 'benefits' && ptmdNoVerifiedBenefits.has(key))) {
        slot.collapse();
        continue;
      }
      const path = kind === 'benefits' ? '/services/?view=detail&service=' : '/' + kind + '/?service=';
      const url = (kind === 'faq' ? ptmdServiceFaqHost : ptmdLearnMoreHost) + path + encodeURIComponent(key);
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


// Live Boat Ceramic projection. Keep the existing Preview-only and other service flows unchanged.
$w.onReady(() => {
  if (wixWindowFrontend.viewMode !== 'Site') return;
  const dataset = $w('#dynamicDataset');
  if (typeof dataset?.onReady !== 'function' || typeof dataset.getCurrentItem !== 'function') return;
  const slug = 'boat-ceramic-coating';
  const base = ptmdLearnMoreHost;
  const routes = {
    gallery: base + '/gallery/?service=' + slug,
    benefits: base + '/services/?view=detail&service=' + slug,
    faq: base + '/faq/?service=' + slug
  };
  let snapshot;
  function refresh() {
    const item = dataset.getCurrentItem();
    const isMarine = item?._id === '2bdd353b-6c4b-40bb-8daa-6fc94fee0a4b' &&
      item['link-Services-serviceName'] === '/Services/' + slug &&
      item.serviceName === 'Boat Ceramic Coating';
    if (!isMarine) {
      if (!snapshot) return;
      for (const [slot, prior, injected] of snapshot.blocks) {
        if (slot.src === injected) slot.src = prior;
      }
      const {priceText, pricing, label, wasCollapsed} = snapshot;
      if (priceText.text === '') priceText.text = label;
      if (!wasCollapsed && pricing.collapsed) pricing.expand();
      snapshot = undefined;
      return;
    }
    if (snapshot) return;
    const blocks = Object.entries(routes).map(([kind, injected]) => {
      const slot = $w(ptmdLearnMoreSlots[kind]);
      return [slot, slot?.src, injected];
    });
    const priceText = $w('#text61');
    const pricing = $w(ptmdLearnMoreSlots.pricing);
    if (blocks.some(([, prior]) => typeof prior !== 'string') ||
        typeof pricing?.collapse !== 'function' || typeof pricing.expand !== 'function' ||
        typeof pricing.collapsed !== 'boolean' || typeof priceText?.text !== 'string') return;
    snapshot = {blocks, priceText, pricing, label: priceText.text, wasCollapsed: pricing.collapsed};
    priceText.text = '';
    pricing.collapse();
    for (const [slot, prior, injected] of blocks) {
      if (prior !== injected) slot.src = injected;
    }
  }
  dataset.onReady(() => {
    if (typeof dataset.onCurrentIndexChanged === 'function') dataset.onCurrentIndexChanged(refresh);
    refresh();
  });
});

// Use the same price guide for the exact Auto Detailing items in Site and Editor Preview.
$w.onReady(() => {
  const mode = wixWindowFrontend.viewMode;
  if (wixWindowFrontend.rendering.env !== 'browser' || (mode !== 'Site' && mode !== 'Preview')) return;
  const dataset = $w('#dynamicDataset');
  const price = $w(ptmdLearnMoreSlots.pricing);
  const old = 'https://www-primetimemobiledetail-com.filesusr.com/html/e81220_2fcbb20f3af0d3556383ad9a29788cf7.html';
  const priorGuide = 'https://ptmd-detailing-packages.smartforms-ptmd-frontend.pages.dev/guide/';
  const guide = 'https://ptmd-auto-pricing-block.smartforms-ptmd-frontend.pages.dev/?placement=wix-price-guide';
  if (typeof dataset?.onReady !== 'function' || typeof price?.onMessage !== 'function' ||
    typeof dataset.getCurrentItem !== 'function') return;
  const matches = () => {
    const row = dataset.getCurrentItem();
    if (!ptmdAutoGuideRow(row)) return false;
    // Preview chooses the CMS item from the editor picker, not the public URL.
    if (mode === 'Preview') return true;
    const parts = wixLocationFrontend.path;
    if (!Array.isArray(parts)) return false;
    const path = '/' + (parts.length === 1 ? [wixLocationFrontend.prefix,...parts] : parts).join('/');
    const rowPath = row?.['link-Services-serviceName'];
    return path.toLowerCase() === rowPath.toLowerCase();
  };
  let before;
  function refresh() {
    if (!matches()) {
      if (before !== undefined && price.src === guide) price.src = before;
      before = undefined;
      return;
    }
    if (before === undefined) {
      if (typeof price.src !== 'string') return;
      if (mode === 'Site' && price.src !== old && price.src !== priorGuide) return;
      before = price.src;
    }
    if (price.src !== guide) price.src = guide;
    if (price.collapsed && typeof price.expand === 'function') price.expand();
  }
  dataset.onReady(() => {
    if (typeof dataset.onCurrentIndexChanged === 'function') dataset.onCurrentIndexChanged(refresh);
    refresh();
  });
});

// Photo/video gallery replaces only the former visual benefits in the CMS template.
// Work gallery approved for all listed services including Auto Detailing.
const ptmdWorkGalleryPaused = new Set([]);
const ptmdWorkGalleryServices = new Set([
  'car-detailing', 'mobile-detailing-summary', 'boat-detailing', 'rv-detailing',
  'camper-ceramic-coating', 'car-ceramic-coating',
  'ceramic-coating-summary', 'truck-wash-detailing', 'fleet-detailing'
]);
$w.onReady(() => {
  const mode = wixWindowFrontend.viewMode;
  if (wixWindowFrontend.rendering.env !== 'browser' || (mode !== 'Site' && mode !== 'Preview')) return;
  const dataset = $w('#dynamicDataset');
  const media = $w(ptmdLearnMoreSlots.benefits);
  if (typeof dataset?.onReady !== 'function' || typeof dataset.getCurrentItem !== 'function'
      || typeof media?.onMessage !== 'function') return;
  const legacy = 'https://www-primetimemobiledetail-com.filesusr.com/html/e81220_fc3d299730faf04ad0d6c2c65434182a.html';
  const prefix = '/Services/';
  let mounted;
  function refresh() {
    const row = dataset.getCurrentItem();
    const rowPath = row?.['link-Services-serviceName'];
    const slug = row?._id && typeof rowPath === 'string' && rowPath.startsWith(prefix)
      ? rowPath.slice(prefix.length) : '';
    const parts = wixLocationFrontend.path;
    const sitePath = Array.isArray(parts)
      ? '/' + (parts.length === 1 ? [wixLocationFrontend.prefix, ...parts] : parts).join('/') : '';
    if (!ptmdWorkGalleryServices.has(slug) || (mode === 'Site' && sitePath.toLowerCase() !== rowPath.toLowerCase())) {
      if (mounted && media.src === mounted.url) media.src = mounted.previous;
      mounted = undefined;
      return;
    }
    const encoded = encodeURIComponent(slug);
    const url = ptmdLearnMoreHost + '/gallery/?service=' + encoded + '&placement=work-gallery';
    if (media.src === url) {
      if (ptmdWorkGalleryPaused.has(slug) && !media.collapsed) media.collapse();
      return;
    }
    const previous = mounted && media.src === mounted.url ? mounted.previous : media.src;
    const knownSource = previous === legacy ||
      previous === ptmdLearnMoreHost + '/services/?view=detail&service=' + encoded ||
      previous === ptmdLearnMoreHost + '/benefits/?service=' + encoded;
    if (!knownSource) return;
    mounted = {url, previous};
    if (ptmdWorkGalleryPaused.has(slug)) {
      if (!media.collapsed && typeof media.collapse === 'function') media.collapse();
      return;
    }
    media.src = url;
    if (media.collapsed && typeof media.expand === 'function') media.expand();
  }
  dataset.onReady(() => {
    if (typeof dataset.onCurrentIndexChanged === 'function') dataset.onCurrentIndexChanged(refresh);
    refresh();
  });
});


/* PTMD_AUTO_SUMMARY_HERO_PRICE */
// This native hero price describes the exact Urable Inside & Out category opened by Book Online.
$w.onReady(() => {
  if (wixWindowFrontend.viewMode !== 'Site') return;
  const dataset = $w('#dynamicDataset');
  const label = $w('#text61');
  if (typeof dataset?.onReady !== 'function' || typeof dataset.getCurrentItem !== 'function' ||
      typeof dataset.onCurrentIndexChanged !== 'function' || typeof label?.text !== 'string') return;
  const route = '/Services/mobile-detailing-summary';
  const displayPrice = 'Inside & out starting at $100 for sedans';
  let prior;
  function showAutoSummaryPrice() {
    const item = dataset.getCurrentItem();
    const isAutoSummary = item?._id === ptmdAutoGuideItems.get(route) && item['link-Services-serviceName'] === route;
    if (!isAutoSummary) {
      if (prior !== undefined && label.text === displayPrice) label.text = prior;
      prior = undefined;
      return;
    }
    if (prior === undefined) prior = label.text;
    if (label.text !== displayPrice) label.text = displayPrice;
  }
  dataset.onReady(() => {
    dataset.onCurrentIndexChanged(showAutoSummaryPrice);
    showAutoSummaryPrice();
  });
});


/* PTMD_SERVICE_HERO_PRICE_PLACEHOLDERS */
// Replace only the bare native placeholder for these exact Wix CMS items.
const ptmdUnfinishedHeroPrices = new Map([
  ['/Services/camper-ceramic-coating', ['fd407579-06aa-4f20-90d0-e02563f9bf8d', 'By quote']],
  ['/Services/truck-wash-detailing', ['72675c1e-3920-40a5-95c7-04d8d704da21', 'By quote']],
  ['/Services/rv-detailing', ['7389573c-ccd0-4937-8cba-306244675ae1', 'By quote']],
  ['/Services/fleet-detailing', ['00d23724-734e-4f3d-bdf7-79c4633a2f36', 'By quote']],
  ['/Services/boat-detailing', ['ae9577bb-590c-4045-9e07-31f6a380c1bb', 'By quote']],
  ['/Services/aircraft-detailing', ['110dc6b2-583a-4f43-a206-4a5e6057e50d', 'By quote']],
  ['/Services/private-collection-detailing', ['0d0f809d-0d75-42b7-b4ef-26ffc91ce480', 'By quote']],
  ['/Services/ceramic-coating-summary', ['c327237e-4347-447f-a783-35a95e0b705c', 'Exterior coating from $600']],
  ['/Services/car-ceramic-coating', ['f7ca94f2-905f-4410-b6eb-e6ce42873260', 'Exterior coating from $600']]
]);
$w.onReady(() => {
  if (wixWindowFrontend.viewMode !== 'Site') return;
  const dataset = $w('#dynamicDataset');
  const label = $w('#text61');
  if (typeof dataset?.onReady !== 'function' || typeof dataset.getCurrentItem !== 'function' ||
      typeof dataset.onCurrentIndexChanged !== 'function' || typeof label?.text !== 'string') return;
  let applied;
  function showConfirmedPrice() {
    const item = dataset.getCurrentItem();
    const route = item?.['link-Services-serviceName'];
    const policy = ptmdUnfinishedHeroPrices.get(route);
    const value = policy && policy[0] === item._id ? policy[1] : null;
    if (applied && (applied.route !== route || applied.value !== value)) {
      if (label.text === applied.value) label.text = applied.previous;
      applied = undefined;
    }
    if (!value || applied || label.text.trim() !== 'Starting at') return;
    applied = { route, value, previous: label.text };
    label.text = value;
  }
  dataset.onReady(() => {
    dataset.onCurrentIndexChanged(showConfirmedPrice);
    showConfirmedPrice();
  });
});

/* PTMD_AIRCRAFT_HERO_GALLERY */
// Aircraft record is hero-only: hero slot #html28 gets the aircraft gallery,
// benefits/pricing/faq slots collapse (no aircraft data, work-gallery blank).
// Snapshot/restore so the shared template returns for every other service.
$w.onReady(() => {
  const mode = wixWindowFrontend.viewMode;
  if (wixWindowFrontend.rendering.env !== 'browser' || (mode !== 'Site' && mode !== 'Preview')) return;
  const dataset = $w('#dynamicDataset');
  if (typeof dataset?.onReady !== 'function' || typeof dataset.getCurrentItem !== 'function') return;
  const hero = $w(ptmdLearnMoreSlots.gallery);
  const rest = [ptmdLearnMoreSlots.benefits, ptmdLearnMoreSlots.pricing, ptmdLearnMoreSlots.faq]
    .map(id => $w(id));
  if (typeof hero?.onMessage !== 'function' ||
      rest.some(slot => typeof slot?.collapse !== 'function' || typeof slot?.expand !== 'function')) return;
  const url = ptmdLearnMoreHost + '/gallery/?service=aircraft-detailing';
  let snapshot;
  function refresh() {
    const item = dataset.getCurrentItem();
    const isAircraft = item?._id === '110dc6b2-583a-4f43-a206-4a5e6057e50d' &&
      item['link-Services-serviceName'] === '/Services/aircraft-detailing';
    if (!isAircraft) {
      if (!snapshot) return;
      if (hero.src === url) hero.src = snapshot.heroSrc;
      if (hero.collapsed && !snapshot.heroCollapsed) hero.expand();
      rest.forEach((slot, i) => {
        if (!snapshot.collapsed[i] && slot.collapsed) slot.expand();
      });
      snapshot = undefined;
      return;
    }
    if (!snapshot) {
      snapshot = { heroSrc: hero.src, heroCollapsed: !!hero.collapsed,
        collapsed: rest.map(slot => !!slot.collapsed) };
    }
    if (hero.src !== url) hero.src = url;
    if (hero.collapsed) hero.expand();
    if (typeof hero.show === 'function') hero.show();
    if (!(Number(hero.height) >= 300)) {
      try { hero.height = 520; } catch (_) {}
    }
    // Editor hero may be a second gallery embed still pointing at car:
    // point every non-slot gallery embed at aircraft, never leave car hero.
    for (const frame of $w('HtmlComponent')) {
      if (frame === hero || rest.includes(frame)) continue;
      const src = typeof frame.src === 'string' ? frame.src : '';
      if (src.includes('/gallery/')) {
        if (src !== url) frame.src = url;
        if (frame.collapsed && typeof frame.expand === 'function') frame.expand();
        if (typeof frame.show === 'function') frame.show();
        if (!(Number(frame.height) >= 300)) {
          try { frame.height = 520; } catch (_) {}
        }
      }
    }
    for (const slot of rest) if (!slot.collapsed) slot.collapse();
    // Visible hero may be nested Code embed (filesusr outer, gallery
    // inner): postMessage aircraft service into it, never leave car.
    const sendHero = () => {
      for (const frame of $w('HtmlComponent')) {
        try { frame.postMessage({ type: 'ptmd.gallery.service.v1', service: 'aircraft-detailing' }); } catch (_) {}
      }
    };
    sendHero();
    setTimeout(sendHero, 300);
    setTimeout(sendHero, 1000);
  }
  dataset.onReady(() => {
    if (typeof dataset.onCurrentIndexChanged === 'function') dataset.onCurrentIndexChanged(refresh);
    refresh();
    // Dataset item can settle after readiness; re-check so car hero never sticks.
    setTimeout(refresh, 300);
    setTimeout(refresh, 1000);
  });
});

/* PTMD_VEHICLE_FIRST_DYNAMIC_PRESELECT */
// Mirror Learn More builder: CMS item slug -> embed src query, one template.
// Finds the vehicle-first HtmlComponent by its src path (no slot ID, no
// per-page paste) and pushes that page's selection into it.
const ptmdVehicleFirstQueries = Object.freeze({
  'aircraft-detailing': 'vehicle=aircraft',
  'boat-detailing': 'vehicle=boat',
  'rv-detailing': 'vehicle=rv',
  'fleet-detailing': 'vehicle=fleet',
  'truck-wash-detailing': 'vehicle=semi-truck',
  'private-collection-detailing': 'vehicle=exotic',
  'car-detailing': 'category=auto',
  'mobile-detailing-summary': 'category=auto',
  'car-ceramic-coating': 'specialty=ceramic',
  'ceramic-coating-summary': 'specialty=ceramic',
  'boat-ceramic-coating': 'specialty=boat-ceramic',
  'camper-ceramic-coating': 'specialty=rv-ceramic',
  'tesla-safe-signature-detail': 'category=tesla',
  'paintprotectionfilm': 'specialty=ppf',
  'vehiclemoldremoval': 'specialty=mold'
});
$w.onReady(() => {
  const mode = wixWindowFrontend.viewMode;
  if (wixWindowFrontend.rendering.env !== 'browser' || (mode !== 'Site' && mode !== 'Preview')) return;
  const dataset = $w('#dynamicDataset');
  if (typeof dataset?.onReady !== 'function' || typeof dataset.getCurrentItem !== 'function') return;
  const frames = $w('HtmlComponent').filter(frame => {
    try { return /\/vehicle-first\/?$/.test(new URL(frame.src).pathname); }
    catch (_) { return false; }
  });
  if (!frames.length) return;
  const bookingOrigins = new Map(frames.map(frame => [frame, new URL(frame.src).origin]));
  const pricedSelectorOrigin = 'https://84944d02.ptmd-service-grid-review.pages.dev';
  const pricedSelectorRows = new Map([
    ['boat-detailing', 'ae9577bb-590c-4045-9e07-31f6a380c1bb'],
    ['rv-detailing', '7389573c-ccd0-4937-8cba-306244675ae1'],
    ['truck-wash-detailing', '72675c1e-3920-40a5-95c7-04d8d704da21']
  ]);
  function refresh() {
    const row = dataset.getCurrentItem();
    const rowPath = row?.['link-Services-serviceName'];
    const prefix = '/Services/';
    const slug = row?._id && typeof rowPath === 'string' && rowPath.startsWith(prefix)
      ? rowPath.slice(prefix.length).toLowerCase() : '';
    const parts = wixLocationFrontend.path;
    const sitePath = Array.isArray(parts)
      ? '/' + (parts.length === 1 ? [wixLocationFrontend.prefix, ...parts] : parts).join('/') : '';
    if (!slug || (mode === 'Site' && sitePath.toLowerCase() !== rowPath.toLowerCase())) return;
    const isExactSemi = slug === 'truck-wash-detailing' && pricedSelectorRows.get(slug) === row._id;
    const semiOrigin = 'https://27434561.ptmd-service-grid-review.pages.dev';
    const query = isExactSemi ? 'page=truck-wash-detailing&scope=semi-truck' :
      ptmdVehicleFirstQueries[slug] || ('page=' + encodeURIComponent(slug));
    for (const frame of frames) {
      const url = new URL(frame.src);
      const usePricedSelector = pricedSelectorRows.get(slug) === row._id;
      const origin = isExactSemi ? semiOrigin : usePricedSelector ? pricedSelectorOrigin
        : url.origin === pricedSelectorOrigin || url.origin === semiOrigin ? bookingOrigins.get(frame) : url.origin;
      const next = origin + url.pathname.replace(/\/?$/, '/') + '?' + query;
      if (frame.src !== next) frame.src = next;
    }
  }
  dataset.onReady(() => {
    if (typeof dataset.onCurrentIndexChanged === 'function') dataset.onCurrentIndexChanged(refresh);
    refresh();
  });
});

/* PTMD_SERVICE_FAQ_REFLECTION */
// Reflect the shared FAQ for exact Services CMS routes. Redirects and Marine have separate callers.
$w.onReady(() => {
  const mode = wixWindowFrontend.viewMode;
  if (wixWindowFrontend.rendering.env !== 'browser' || (mode !== 'Site' && mode !== 'Preview')) return;
  const dataset = $w('#dynamicDataset');
  const faq = $w(ptmdLearnMoreSlots.faq);
  if (typeof dataset?.onReady !== 'function' || typeof dataset.getCurrentItem !== 'function' ||
      typeof faq?.src !== 'string') return;
  const scoped = new Map([
    ['/Services/car-detailing', '59eb74f8-ad50-450d-b7bc-dfb6efa7ffda'],
    ['/Services/camper-ceramic-coating', 'fd407579-06aa-4f20-90d0-e02563f9bf8d'],
    ['/Services/truck-wash-detailing', '72675c1e-3920-40a5-95c7-04d8d704da21'],
    ['/Services/rv-detailing', '7389573c-ccd0-4937-8cba-306244675ae1'],
    ['/Services/fleet-detailing', '00d23724-734e-4f3d-bdf7-79c4633a2f36'],
    ['/Services/mobile-detailing-summary', 'e5e81101-a654-4d9f-8d18-f5f34aaf77e0'],
    ['/Services/boat-detailing', 'ae9577bb-590c-4045-9e07-31f6a380c1bb'],
    ['/Services/aircraft-detailing', '110dc6b2-583a-4f43-a206-4a5e6057e50d'],
    ['/Services/private-collection-detailing', '0d0f809d-0d75-42b7-b4ef-26ffc91ce480']
  ]);
  let applied;
  function refreshFaq() {
    const row = dataset.getCurrentItem();
    const route = row?.['link-Services-serviceName'];
    const parts = wixLocationFrontend.path;
    const sitePath = Array.isArray(parts)
      ? '/' + (parts.length === 1 ? [wixLocationFrontend.prefix, ...parts] : parts).join('/') : '';
    if (!row?._id || scoped.get(route) !== row._id ||
        (mode === 'Site' && sitePath.toLowerCase() !== route.toLowerCase())) {
      if (applied && faq.src === applied.next) faq.src = applied.prior;
      applied = undefined;
      return;
    }
    const query = '/faq/?service=' + encodeURIComponent(route.slice('/Services/'.length));
    const next = ptmdServiceFaqHost + query;
    if (faq.src === next) return;
    const prior = applied && faq.src === applied.next ? applied.prior : faq.src;
    let url;
    try { url = new URL(prior); } catch (_) { return; }
    const legacy = url.hostname.endsWith('.filesusr.com') &&
      url.pathname === '/html/e81220_4abf3cf1a69a271264e4e6ae4641f97f.html';
    const priorShared = prior === ptmdLearnMoreHost + '/faq/?service=car-detailing' ||
      prior === ptmdLearnMoreHost + query;
    if (!legacy && !priorShared) return;
    applied = { prior, next };
    faq.src = next;
  }
  dataset.onReady(() => {
    if (typeof dataset.onCurrentIndexChanged === 'function') dataset.onCurrentIndexChanged(refreshFaq);
    refreshFaq();
  });
});

// PTMD_NATIVE_SERVICE_INTRO: only selected CMS rows render this native paragraph.
$w.onReady(async () => {
  const box = $w('#ptmdServiceIntro');
  const dataset = $w('#dynamicDataset');
  if (typeof box?.expand !== 'function' || typeof box?.collapse !== 'function' ||
      typeof dataset?.onReadyAsync !== 'function' || typeof dataset.getCurrentItem !== 'function') return;
  await dataset.onReadyAsync();
  const baseline = wixSeoFrontend.structuredData;
  let appliedSchema = false;
  function refreshIntro() {
    const row = dataset.getCurrentItem();
    const route = row?.['link-Services-serviceName'];
    const entry = Object.hasOwn(ptmdServiceIntroductions, route) && ptmdServiceIntroductions[route];
    const parts = wixLocationFrontend.path;
    const sitePath = Array.isArray(parts)
      ? '/' + (parts.length === 1 ? [wixLocationFrontend.prefix, ...parts] : parts).join('/') : '';
    if (!entry || entry.itemId !== row._id ||
        (wixWindowFrontend.viewMode === 'Site' && sitePath.toLowerCase() !== route.toLowerCase())) {
      if (appliedSchema && Array.isArray(baseline)) {
        appliedSchema = false;
        wixSeoFrontend.setStructuredData(baseline);
      }
      return box.collapse();
    }
    const clean = entry.summary.replace(/[&<>"']/g, c => ({
      '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
    }[c]));
    box.html = '<p style="font-size:15px;line-height:1.35em;text-align:center;color:#ffffff;font-family:google-sans-flex,sans-serif;">' + clean + '</p>';
    const expanded = box.expand();
    if (Array.isArray(baseline)) {
      const url = 'https://www.primetimemobiledetail.com' + route;
      const service = {
        '@context':'https://schema.org','@type':'Service','@id':url+'#service',url,
        name:entry.name,serviceType:entry.name,description:entry.summary,
        provider:{'@type':'Organization',name:'Prime Time Mobile Detailing',url:'https://www.primetimemobiledetail.com/'}
      };
      if (!baseline.some(value => value && value['@id'] === service['@id'])) {
        wixSeoFrontend.setStructuredData([...baseline, service]);
        appliedSchema = true;
      }
    }
    return expanded;
  }
  if (typeof dataset.onCurrentIndexChanged === 'function') dataset.onCurrentIndexChanged(refreshIntro);
  return refreshIntro();
});

// PTMD_SEMI_EXACT_HERO: the original matched truck carousel gallery, not the car fallback.
$w.onReady(() => {
  const mode = wixWindowFrontend.viewMode;
  if (wixWindowFrontend.rendering.env !== 'browser' || (mode !== 'Site' && mode !== 'Preview')) return;
  const dataset = $w('#dynamicDataset'), hero = $w(ptmdLearnMoreSlots.gallery);
  if (typeof dataset?.onReady !== 'function' || typeof dataset.getCurrentItem !== 'function' ||
      typeof hero?.src !== 'string') return;
  const path = '/Services/truck-wash-detailing';
  const next = ptmdLearnMoreHost + '/gallery/?service=truck-wash-detailing';
  const priorWrappers = new Set([
    'https://www-primetimemobiledetail-com.filesusr.com/html/e81220_c3c7ccd2096a9d0e167a1a9fe5a0f13b.html',
    'https://69a6da57-1739-477c-bb0b-97d76c233e34.filesusr.com/html/e81220_c3c7ccd2096a9d0e167a1a9fe5a0f13b.html'
  ]);
  const priorCar = ptmdLearnMoreHost + '/gallery/?service=car-detailing';
  let prior;
  function refreshSemiHero() {
    const row = dataset.getCurrentItem();
    const parts = wixLocationFrontend.path;
    const sitePath = Array.isArray(parts)
      ? '/' + (parts.length === 1 ? [wixLocationFrontend.prefix,...parts] : parts).join('/') : '';
    if (row?._id !== '72675c1e-3920-40a5-95c7-04d8d704da21' || row?.['link-Services-serviceName'] !== path ||
        (mode === 'Site' && sitePath.toLowerCase() !== path.toLowerCase())) {
      if (prior && hero.src === next) hero.src = prior;
      prior = undefined;
      return;
    }
    if (priorWrappers.has(hero.src) || hero.src === priorCar) {
      prior = hero.src;
      hero.src = next;
    }
  }
  dataset.onReady(() => {
    if (typeof dataset.onCurrentIndexChanged === 'function') dataset.onCurrentIndexChanged(refreshSemiHero);
    refreshSemiHero();
  });
});
