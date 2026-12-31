import wixLocation from 'wix-location';
import { getServiceLoop } from 'backend/service-loop';
// Velo API Reference: https://www.wix.com/velo/reference/api-overview/introduction

$w.onReady(function () {
  if (ptmdHasRemappedTemplate()) return;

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
  if (ptmdHasRemappedTemplate()) return;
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
  if (ptmdHasRemappedTemplate()) return;
  const title = $w('#text597');
  if (!title || typeof title.text !== 'string') return;
  title.text = ptmdDefaultLocation;
  if (wixWindowFrontend.rendering.env !== 'browser') return;
  ptmdGetHeroContext().then(context => { title.text = ptmdLocationLabel(context); });
});

$w.onReady(() => {
  if (ptmdHasRemappedTemplate()) return;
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
  if (ptmdHasRemappedTemplate()) return;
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
  if (ptmdHasRemappedTemplate()) return;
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
  if (ptmdHasRemappedTemplate()) return;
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
  if (ptmdHasRemappedTemplate()) return;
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
  if (ptmdHasRemappedTemplate()) return;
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
  if (ptmdHasRemappedTemplate()) return;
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
  if (ptmdHasRemappedTemplate()) return;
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
  if (ptmdHasRemappedTemplate()) return;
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
  if (ptmdHasRemappedTemplate()) return;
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
  if (ptmdHasRemappedTemplate()) return;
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

/* PTMD_ATOMS_DYNAMIC_SERVICE_TEMPLATE_2026_12_24
 * One native Wix template. Exact current Services CMS item route + ID selects its source.
 * Draft editor signature requires the newly inserted image61 and inspected native slots.
 * Old published template remains separate: no CMS writes, no publish call.
 * Docs:
 * https://dev.wix.com/docs/velo/velo-only-apis/$w/video-box/src
 * https://dev.wix.com/docs/velo/velo-only-apis/$w/html-component/src
 * https://dev.wix.com/docs/develop-websites/articles/workspace-tools/developer-tools/git-integration-wix-cli-for-sites/publishing-a-site-with-git-integration-and-wix-cli-for-sites
 */
const ptmdDynamicServices = Object.freeze({
  "aircraft-detailing": {
    "itemId": "110dc6b2-583a-4f43-a206-4a5e6057e50d",
    "title": "AIRCRAFT DETAILING",
    "description": "A custom scope for your aircraft.",
    "button": "Get a Specialty Quote ›",
    "before": "Include the aircraft type, location, access requirements and areas you want serviced. Confirm site permissions and timing with the team before scheduling.",
    "pricing": "https://freequincy.github.io/service-embeds/section.html?service=aircraft&section=quote",
    "faq": "https://3eb739bd.ptmd-service-grid-review.pages.dev/faq/?service=aircraft-detailing",
    "video": "wix:video://v1/e81220_f229a58158fc47f4873c156f3738baeb/aircraft.mp4#posterUri=e81220_f229a58158fc47f4873c156f3738baebf002.jpg&posterWidth=960&posterHeight=542",
    "still": null,
    "source": "https://1420862-ae9e607eb5974354a627326ebaa4e4a7-6-latest.app.atoms.dev/services/aircraft"
  },
  "boat-detailing": {
    "itemId": "ae9577bb-590c-4045-9e07-31f6a380c1bb",
    "title": "BOAT DETAILING",
    "description": "From cockpit cleanup to a hull wash and wax.",
    "button": "See Pricing ›",
    "before": "Choose cabin, exterior or both. Tell us the length, surface condition and whether the boat is on a trailer. Remove covers and empty storage cubbies before service.",
    "pricing": "https://freequincy.github.io/service-embeds/section.html?service=boat&section=packages",
    "faq": "https://3eb739bd.ptmd-service-grid-review.pages.dev/faq/?service=boat-detailing",
    "video": "wix:video://v1/137ddc_25c28a1113dd44d394efc181ce785485/boat-cockpit.mp4#posterUri=137ddc_25c28a1113dd44d394efc181ce785485f000.jpg&posterWidth=3840&posterHeight=2160",
    "still": null,
    "source": "https://1420862-ae9e607eb5974354a627326ebaa4e4a7-6-latest.app.atoms.dev/services/boat"
  },
  "fleet-detailing": {
    "itemId": "00d23724-734e-4f3d-bdf7-79c4633a2f36",
    "title": "FLEET DETAILING",
    "description": "Coordinate service for multiple work vehicles.",
    "button": "See Fleet Estimates ›",
    "before": "Include the number and types of vehicles, where they park and when they are off the road. Note any units that need extra interior care.",
    "pricing": "https://freequincy.github.io/service-embeds/section.html?service=fleet&section=packages",
    "faq": "https://3eb739bd.ptmd-service-grid-review.pages.dev/faq/?service=fleet-detailing",
    "video": "wix:video://v1/e81220_f8c11bec26214abf9f5052e4cffa6821/prime-fleet.mp4#posterUri=e81220_f8c11bec26214abf9f5052e4cffa6821f002.jpg&posterWidth=1920&posterHeight=1080",
    "still": null,
    "source": "https://1420862-ae9e607eb5974354a627326ebaa4e4a7-6-latest.app.atoms.dev/services/fleet"
  },
  "rv-detailing": {
    "itemId": "7389573c-ccd0-4937-8cba-306244675ae1",
    "title": "RV & CAMPER DETAILING",
    "description": "Clean living spaces, exterior panels or both.",
    "button": "See Pricing ›",
    "before": "An interior detail can cover the driver’s area, upholstery, kitchen and bathroom. Share the overall length, slide-outs and available working space for an accurate quote.",
    "pricing": "https://freequincy.github.io/service-embeds/section.html?service=rv&section=packages",
    "faq": "https://3eb739bd.ptmd-service-grid-review.pages.dev/faq/?service=rv-detailing",
    "video": null,
    "still": "wix:image://v1/137ddc_c761e303871143b5a086272c02cbb85f~mv2_d_4032_3024_s_4_2.jpg/17-3-19-1339.jpg#originWidth=4032&originHeight=3024",
    "source": "https://1420862-ae9e607eb5974354a627326ebaa4e4a7-6-latest.app.atoms.dev/services/rv"
  },
  "truck-wash-detailing": {
    "itemId": "72675c1e-3920-40a5-95c7-04d8d704da21",
    "title": "SEMI-TRUCK DETAILING",
    "description": "Cab interiors and tractor washes.",
    "button": "See Pricing ›",
    "before": "For the cab, ask about carpet and seat shampoo, surface conditioning and headliner spot cleaning. Specify sleeper or day cab, parking access and your dispatch window.",
    "pricing": "https://freequincy.github.io/service-embeds/section.html?service=truck&section=packages",
    "faq": "https://3eb739bd.ptmd-service-grid-review.pages.dev/faq/?service=truck-wash-detailing",
    "video": "wix:video://v1/e81220_17360a78ef404ed6958aee65664e6e30/prime-truck.mp4#posterUri=e81220_17360a78ef404ed6958aee65664e6e30f002.jpg&posterWidth=1920&posterHeight=1080",
    "still": null,
    "source": "https://1420862-ae9e607eb5974354a627326ebaa4e4a7-6-latest.app.atoms.dev/services/truck"
  },
  "car-ceramic-coating": {
    "itemId": "f7ca94f2-905f-4410-b6eb-e6ce42873260",
    "title": "CERAMIC COATING",
    "description": "A finish that sheds water and makes washing easier.",
    "button": "See Pricing ›",
    "before": "Tell us what you want protected and how the surface looks today. Ask about preparation for swirl marks or oxidation before coating.",
    "pricing": "https://freequincy.github.io/service-embeds/section.html?service=ceramic&section=packages",
    "faq": "https://3eb739bd.ptmd-service-grid-review.pages.dev/faq/?service=car-ceramic-coating",
    "video": "wix:video://v1/e81220_64a7603ce8724b6b84182e4b801071dc/prime-ceramic.mp4#posterUri=e81220_64a7603ce8724b6b84182e4b801071dcf002.jpg&posterWidth=1920&posterHeight=1080",
    "still": null,
    "source": "https://1420862-ae9e607eb5974354a627326ebaa4e4a7-6-latest.app.atoms.dev/services/ceramic"
  },
  "private-collection-detailing": {
    "itemId": "0d0f809d-0d75-42b7-b4ef-26ffc91ce480",
    "title": "PRIVATE COLLECTIONS",
    "description": "Plan care for multiple vehicles at one location.",
    "button": "Get a Specialty Quote ›",
    "before": "List the vehicles and finishes, including wraps or coatings. Separate the ones that need a light refresh from those that need more extensive work.",
    "pricing": "https://freequincy.github.io/service-embeds/section.html?service=collection&section=quote",
    "faq": "https://3eb739bd.ptmd-service-grid-review.pages.dev/faq/?service=private-collection-detailing",
    "video": null,
    "still": "https://1420862-ae9e607eb5974354a627326ebaa4e4a7-6-latest.app.atoms.dev/pt6.webp",
    "source": "https://1420862-ae9e607eb5974354a627326ebaa4e4a7-6-latest.app.atoms.dev/services/collection"
  },
  "car-detailing": {
    "itemId": "59eb74f8-ad50-450d-b7bc-dfb6efa7ffda",
    "title": "CAR DETAILING",
    "description": "Choose an interior, exterior or full detail where your car is parked.",
    "button": "See Pricing ›",
    "before": "Clear personal items from seats, floorboards, and any compartments you want cleaned before your appointment.",
    "pricing": "https://freequincy.github.io/section-flow-preview.html?section=packages",
    "faq": "https://3eb739bd.ptmd-service-grid-review.pages.dev/faq/?service=car-detailing",
    "video": "wix:video://v1/e81220_7ed119735284432fb16416803c7ffd9b/prime-comparison.mp4#posterUri=e81220_7ed119735284432fb16416803c7ffd9bf002.jpg&posterWidth=1920&posterHeight=1080",
    "still": null,
    "source": "https://1420862-ae9e607eb5974354a627326ebaa4e4a7-6-latest.app.atoms.dev/",
    "copySource": "https://3eb739bd.ptmd-service-grid-review.pages.dev/faq/?service=car-detailing"
  },
  "mobile-detailing-summary": {
    "itemId": "e5e81101-a654-4d9f-8d18-f5f34aaf77e0",
    "title": "MOBILE DETAILING",
    "description": "Start here if you want us to come to you. Choose standard detailing or get a quote for a specialty service.",
    "button": "See Pricing ›",
    "before": "Remove personal belongings from seats and any compartments you want cleaned, and make sure there is clear working space around the vehicle.",
    "pricing": "https://freequincy.github.io/section-flow-preview.html?section=packages",
    "faq": "https://3eb739bd.ptmd-service-grid-review.pages.dev/faq/?service=mobile-detailing-summary",
    "video": "wix:video://v1/e81220_7ed119735284432fb16416803c7ffd9b/prime-comparison.mp4#posterUri=e81220_7ed119735284432fb16416803c7ffd9bf002.jpg&posterWidth=1920&posterHeight=1080",
    "still": null,
    "source": "https://1420862-ae9e607eb5974354a627326ebaa4e4a7-6-latest.app.atoms.dev/",
    "copySource": "https://3eb739bd.ptmd-service-grid-review.pages.dev/faq/?service=mobile-detailing-summary"
  },
  "ceramic-coating-summary": {
    "itemId": "c327237e-4347-447f-a783-35a95e0b705c",
    "title": "CERAMIC COATING",
    "description": "Start with what you own: car, camper or boat. Each needs a different coating process.",
    "button": "See Car Pricing ›",
    "before": "Tell us what you want protected and how the surface looks today. Boat and camper ceramic coatings need a separate quote.",
    "pricing": "https://freequincy.github.io/service-embeds/section.html?service=ceramic&section=packages",
    "faq": "https://3eb739bd.ptmd-service-grid-review.pages.dev/faq/?service=ceramic-coating-summary",
    "video": "wix:video://v1/e81220_64a7603ce8724b6b84182e4b801071dc/prime-ceramic.mp4#posterUri=e81220_64a7603ce8724b6b84182e4b801071dcf002.jpg&posterWidth=1920&posterHeight=1080",
    "still": null,
    "source": "https://1420862-ae9e607eb5974354a627326ebaa4e4a7-6-latest.app.atoms.dev/services/ceramic",
    "copySource": "https://3eb739bd.ptmd-service-grid-review.pages.dev/faq/?service=ceramic-coating-summary"
  },
  "boat-ceramic-coating": {
    "itemId": "2bdd353b-6c4b-40bb-8daa-6fc94fee0a4b",
    "title": "BOAT CERAMIC COATING",
    "description": "Protect your boat’s exterior with a marine coating applied after surface preparation.",
    "button": "Request a Quote ›",
    "before": "Tell us your vessel type, total length, whether it sits on a trailer or in a marina slip, and any marina access rules or vendor permissions required at your dock.",
    "pricing": "https://ptmd-learn-more.smartforms-ptmd-frontend.pages.dev/pricing/?service=boat-ceramic-coating",
    "faq": "https://3eb739bd.ptmd-service-grid-review.pages.dev/faq/?service=boat-ceramic-coating",
    "video": "wix:video://v1/e81220_acec75311b9943e595be69694cd40c75/prime-boat.mp4#posterUri=e81220_acec75311b9943e595be69694cd40c75f002.jpg&posterWidth=1920&posterHeight=1080",
    "still": null,
    "source": "https://1420862-ae9e607eb5974354a627326ebaa4e4a7-6-latest.app.atoms.dev/services/boat",
    "copySource": "https://3eb739bd.ptmd-service-grid-review.pages.dev/faq/?service=boat-ceramic-coating"
  },
  "camper-ceramic-coating": {
    "itemId": "fd407579-06aa-4f20-90d0-e02563f9bf8d",
    "title": "CAMPER CERAMIC COATING",
    "description": "Add a protective ceramic coating to your camper’s prepared exterior.",
    "button": "Request a Quote ›",
    "before": "Please include your camper’s approximate height, length, exterior condition, and current parking setup so we can check feasibility and confirm the exact scope before scheduling.",
    "pricing": "https://ptmd-learn-more.smartforms-ptmd-frontend.pages.dev/pricing/?service=camper-ceramic-coating",
    "faq": "https://3eb739bd.ptmd-service-grid-review.pages.dev/faq/?service=camper-ceramic-coating",
    "video": "wix:video://v1/e81220_67a935dcad5b4df38d53af0ac9155777/prime-rv.mp4#posterUri=e81220_67a935dcad5b4df38d53af0ac9155777f002.jpg&posterWidth=1920&posterHeight=1080",
    "still": null,
    "source": "https://1420862-ae9e607eb5974354a627326ebaa4e4a7-6-latest.app.atoms.dev/services/rv",
    "copySource": "https://3eb739bd.ptmd-service-grid-review.pages.dev/faq/?service=camper-ceramic-coating"
  }
});
// Atoms has no rate section for aircraft or private collections; the existing marine coating guides are quote-only too.
const ptmdQuoteOnlyRows = new Set(['aircraft-detailing','private-collection-detailing','boat-ceramic-coating','camper-ceramic-coating']);
const ptmdNewSlots = Object.freeze({
  title: '#text58', description: '#text649', action: '#button218',
  video: '#videoBox1', still: '#image61',
  guidance: '#text651', faq: '#html30', dataset: '#dynamicDataset'
});
// Pricing embeds: one editor element per distinct pricing content, added
// and sized in the editor (Ryan, 2026-12-26). The code only expands the
// current service's embed and collapses the rest — no height writes.
const ptmdPricingEmbedByUrl = Object.freeze({
  'https://freequincy.github.io/service-embeds/section.html?service=boat&section=packages': '#pricing-boat',
  'https://freequincy.github.io/service-embeds/section.html?service=rv&section=packages': '#pricing-rv',
  'https://freequincy.github.io/service-embeds/section.html?service=truck&section=packages': '#pricing-truck',
  'https://freequincy.github.io/service-embeds/section.html?service=fleet&section=packages': '#pricing-fleet',
  'https://freequincy.github.io/service-embeds/section.html?service=ceramic&section=packages': '#pricing-ceramic',
  'https://freequincy.github.io/section-flow-preview.html?section=packages': '#pricing-flow',
  'https://freequincy.github.io/service-embeds/section.html?service=aircraft&section=quote': '#pricing-aircraft',
  'https://freequincy.github.io/service-embeds/section.html?service=collection&section=quote': '#pricing-collection',
  'https://ptmd-learn-more.smartforms-ptmd-frontend.pages.dev/pricing/?service=camper-ceramic-coating': '#pricing-camper-ceramic',
  'https://ptmd-learn-more.smartforms-ptmd-frontend.pages.dev/pricing/?service=boat-ceramic-coating': '#pricing-boat-ceramic'
});
// Only the old title/gallery elements physically overlapped by the new template.
// Leave anchor1, navigation, reviews, work, policies and service area content alone.
const ptmdRetiredHero = Object.freeze(['#html28', '#text61', '#text23', '#text596', '#text597', '#button212', '#ptmdServiceIntro']);
function ptmdElement(id) {
  try {
    const value = $w(id);
    return value?.id === id.slice(1) ? value : null;
  } catch (_) { return null; }
}
function ptmdHasRemappedTemplate() {
  const values = Object.values(ptmdNewSlots).map(ptmdElement);
  return values.every(Boolean);
}
function ptmdResolveService(row, mode, path, prefix) {
  const route = row?.['link-Services-serviceName'];
  if (typeof route !== 'string' || !route.startsWith('/Services/')) return null;
  const slug = route.slice('/Services/'.length);
  const entry = Object.hasOwn(ptmdDynamicServices, slug) ? ptmdDynamicServices[slug] : null;
  if (!entry || row._id !== entry.itemId) return null;
  if (mode === 'Site') {
    const sitePath = Array.isArray(path) ? '/' + (path.length === 1 ? [prefix, ...path] : path).join('/') : '';
    if (sitePath.toLowerCase() !== route.toLowerCase()) return null;
  }
  return entry;
}
$w.onReady(() => {
  const mode = wixWindowFrontend.viewMode;
  if ((mode !== 'Preview' && mode !== 'Site') || !ptmdHasRemappedTemplate()) return;
  const el = Object.fromEntries(Object.entries(ptmdNewSlots).map(([k,id]) => [k, ptmdElement(id)]));
  const dataset = el.dataset;
  if (typeof dataset.onReady !== 'function' || typeof dataset.getCurrentItem !== 'function') return;
  const isMobile = wixWindowFrontend.formFactor === 'Mobile';
  // Pricing embeds: expand the current service's, collapse the rest.
  // Loading: every embed's source is cleared at setup, so none of them
  // loads on page view; the selected embed's source is set only when its
  // service is showing — one iframe loads per page, not ten.
  const pricingEmbeds = Object.entries(ptmdPricingEmbedByUrl)
    .map(([url, id]) => ({ id, url, embed: ptmdElement(id) }))
    .filter(item => item.embed);
  const legacyPricing = ptmdElement('#html1');
  let activePricingEmbed = null;
  for (const { embed } of pricingEmbeds) {
    try { if (embed.src) embed.src = ''; } catch (_) {}
  }
  function showPricingEmbed(url) {
    const targetId = url ? ptmdPricingEmbedByUrl[url] : null;
    activePricingEmbed = null;
    for (const { id, url: embedUrl, embed } of pricingEmbeds) {
      if (id === targetId) {
        if (embed.src !== embedUrl) embed.src = embedUrl;
        embed.expand(); embed.show(); activePricingEmbed = embed;
      }
      else { embed.hide(); embed.collapse(); }
    }
    if (legacyPricing) { legacyPricing.hide(); legacyPricing.collapse(); }
  }
  // Hide old duplicate layers; on mobile collapse them to remove their stacked space.
  for (const id of ptmdRetiredHero) {
    const item = ptmdElement(id);
    if (typeof item?.hide === 'function') item.hide();
    if (isMobile && typeof item?.collapse === 'function') item.collapse();
  }
  // Prevent a copied Window Tint label or an unrelated iframe flashing before dataset readiness.
  el.title.text = '';
  el.description.text = '';
  el.guidance.text = '';
  el.action.disable();
  // Native anchor removed from button218 in the draft; the current CMS record controls its sole action.
  let quoteOnly = false;
  el.action.onClick(() => {
    if (!applied) return;
    if (quoteOnly) return wixWindowFrontend.openLightbox('Free Quote');
    if (activePricingEmbed) return activePricingEmbed.scrollTo();
  });
  el.video.hide();
  el.still.hide();
  showPricingEmbed(null);
  el.faq.hide();
  // Same loading rule for the FAQ embed: its source is set by refresh()
  // only when a record applies, not on page view.
  try { if (el.faq.src) el.faq.src = ''; } catch (_) {}
  let applied = null;
  function refresh() {
    const row = dataset.getCurrentItem();
    const entry = ptmdResolveService(row,mode,wixLocationFrontend.path,wixLocationFrontend.prefix);
    if (!entry) {
      // No wrong-service fallbacks when the dataset is changing.
      if (applied) {
        el.title.text = '';
        el.description.text = '';
        el.guidance.text = '';
        el.action.disable();
        el.video.hide();
        el.still.hide();
        showPricingEmbed(null);
        el.faq.collapse();
        applied = null;
      }
      return;
    }
    if (applied === entry) return;
    // Keep the new native elements; only their record-specific data changes.
    el.title.text = entry.title;
    el.description.text = entry.description;
    el.action.label = entry.button;
    el.guidance.text = entry.before;
    quoteOnly = ptmdQuoteOnlyRows.has(row['link-Services-serviceName'].slice('/Services/'.length));
    applied = entry;
    el.action.enable();
    if (entry.video) {
      el.still.hide();
      if (isMobile) { el.still.collapse(); el.video.expand(); }
      if (el.video.src !== entry.video) el.video.src = entry.video;
      el.video.show();
      // Autoplay the approved, silent source video after its native box is shown. Guard older asynchronous completions on record switches.
      if (wixWindowFrontend.rendering.env === 'browser') {
        Promise.resolve(el.video.mute()).then(() => {
          if (applied === entry && el.video.src === entry.video) el.video.play();
        }).catch(error => console.warn('[PTMD Dynamic Services] video autoplay:', error));
      }
    } else {
      el.video.hide();
      if (isMobile) { el.video.collapse(); el.still.expand(); }
		// A wix:image still in the record is set from the record; any other
		// record keeps the native #image61 placement untouched.
		if (typeof entry.still === 'string' && entry.still.startsWith('wix:image://') && el.still.src !== entry.still) el.still.src = entry.still;
      el.still.show(); // exact pt6.webp placed as native #image61; no invented video.
    }
    // Expand the current service's pricing embed, collapse the rest.
    // Quote-only services collapse pricing away entirely, as before.
    showPricingEmbed(quoteOnly ? null : entry.pricing);
    if (el.faq.src !== entry.faq) el.faq.src = entry.faq;
    el.faq.expand();
    el.faq.show();
    console.info('[PTMD Dynamic Services] record mapped:', row['link-Services-serviceName'], quoteOnly ? 'quote-only' : 'packages');
  }
  dataset.onReady(() => {
    if (typeof dataset.onCurrentIndexChanged === 'function') dataset.onCurrentIndexChanged(refresh);
    if (typeof wixLocationFrontend.onChange === 'function') wixLocationFrontend.onChange(refresh);
    refresh();
  });
});

// PTMD SERVICE LOOP v3.2 — seamless: buttons wired instantly from the in-page mirror (no waiting on any call); the ServiceLoop CMS order, fetched in the background, re-wires them when it answers.
$w.onReady(function () {
  const MIRROR = ['/Services/car-detailing', '/Services/rv-detailing', '/Services/boat-detailing', '/Services/truck-wash-detailing', '/Services/fleet-detailing', '/Services/car-ceramic-coating', '/Services/boat-ceramic-coating', '/Services/camper-ceramic-coating', '/Services/ceramic-coating-summary', '/Services/mobile-detailing-summary', '/Services/aircraft-detailing', '/Services/private-collection-detailing', '/ceramic-coating-nc', '/paintprotectionfilm', '/primetimewindowtint', '/vehiclemoldremoval', '/car-oil-change'];
  const here = '/' + wixLocation.path.join('/');
  const wire = (list, source) => {
    const hit = list.find(u => here === u || here.endsWith(u) || u.endsWith(here));
    console.log('[PTMD LOOP] source:', source, '| list size:', list.length, '| here:', here, '| match:', hit || 'NONE');
    if (!hit) return;
    const i = list.indexOf(hit);
    const prev = list[(i - 1 + list.length) % list.length];
    const next = list[(i + 1) % list.length];
    $w('#loopPrev').onClick(() => { console.log('[PTMD LOOP] prev ->', prev); wixLocation.to(prev); });
    $w('#loopNext').onClick(() => { console.log('[PTMD LOOP] next ->', next); wixLocation.to(next); });
    console.log('[PTMD LOOP] wired: prev =', prev, '| next =', next);
  };
  wire(MIRROR, 'mirror-instant');
  getServiceLoop().then(list => { if (list && list.length) wire(list, 'backend'); }).catch(e => console.log('[PTMD LOOP] backend list unavailable:', e.message));
});


// Per-service warranty terms (Lamar's terms, 2026-12-30). The template carries
// #perServiceWarrantyTerms (this service's terms) and #allWarranties (the part
// that applies to all warranties). Services with no terms of their own get
// both elements collapsed.
const PTMD_WARRANTY_TERMS = {
  '/Services/ceramic-coating-summary': '• Ceramic Top Coat 2 years, Silver 5 years, Gold 10 years, Diamond for as long as you own the vehicle.\n• Requires a yearly Ceramic Boost with Prime Time within 30 days of the install anniversary.',
  '/Services/boat-ceramic-coating': '• Term: the term for your Silver, Gold or Diamond package is written on your warranty certificate and starts on the install date.\n• What it covers: coated gelcoat and paint above the waterline, on the surfaces listed on your certificate, against oxidizing, chalking and losing gloss from the sun, and loss of water beading.\n• What we do: we inspect the area and clean, correct or re-coat it, with no charge for coating or labor.\n• To keep it active: a yearly Ceramic Boost with Prime Time within 30 days of the install anniversary, a fresh-water rinse after every outing, and no acid hull cleaners. We recommend a Boost every 6 months for boats kept in salt or brackish water or in a wet slip.\n• Not covered: anything below the waterline; dock, fender, line or trailer wear; collision, grounding, storm or other accidents; droppings, waterline scum, marine growth or exhaust and fuel stains left to sit; cracks, blisters or oxidation that were there before; and repairs or repainting done afterward.',
  '/Services/camper-ceramic-coating': '• Term: the term for your Silver, Gold or Diamond package is written on your warranty certificate and starts on the install date.\n• What it covers: coated paint and fiberglass, on the surfaces listed on your certificate, against oxidizing, chalking and losing gloss from the sun, and loss of water beading.\n• What we do: we inspect the area and clean, correct or re-coat it, with no charge for coating or labor.\n• To keep it active: a yearly Ceramic Boost with Prime Time within 30 days of the install anniversary, pH-neutral soap, and no spinning-brush or truck stop washes.\n• Not covered: the roof, seams, sealants, leaks or water damage; fiberglass separating or cracking; decals that were already cracked, faded or lifting; rock chips, tree limbs and scrapes; collision, storm or other accidents; black streaks, sap, bugs or droppings left to sit; harsh cleaners; and repairs or repainting done afterward.'
};
$w.onReady(() => {
  if (ptmdHasRemappedTemplate()) return;
  const dataset = $w('#dynamicDataset');
  if (typeof dataset?.onReady !== 'function' || typeof dataset.getCurrentItem !== 'function') return;
  dataset.onReady(() => {
    let termsEl, allEl;
    try { termsEl = $w('#perServiceWarrantyTerms'); allEl = $w('#allWarranties'); } catch (e) { return; }
    if (!termsEl || !allEl) return;
    const item = dataset.getCurrentItem();
    const terms = item ? PTMD_WARRANTY_TERMS[item['link-Services-serviceName']] : undefined;
    if (terms) {
      termsEl.text = terms;
      termsEl.expand();
      allEl.expand();
    } else {
      termsEl.collapse();
      allEl.collapse();
    }
  });
});
