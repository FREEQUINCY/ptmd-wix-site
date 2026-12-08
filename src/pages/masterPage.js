/* global globalThis, URL */
// The code in this file will load on every page of your site

$w.onReady(function () {
	// Write your code here
});

// PTMD_EMBED_INVENTORY_PREVIEW_V1
import ptmdInventoryWindow from 'wix-window-frontend';
import ptmdInventoryLocation from 'wix-location-frontend';

$w.onReady(() => {
  if (ptmdInventoryWindow.viewMode !== 'Preview') return;
  const page = '/' + ptmdInventoryLocation.path.join('/');
  const rows = $w('HtmlComponent').map((frame, i) => {
    const raw = typeof frame.src === 'string' ? frame.src : '';
    const src = raw.startsWith('https://') ? raw.split('?')[0].split('#')[0] : null;
    const slot = frame.id;
    const nonce = String(Date.now()) + '.' + i;
    if (src && src.startsWith('https://smartforms-ptmd-frontend.pages.dev/')) {
      frame.onMessage(({data}) => {
        if (data?.type !== 'ptmd.embed.version.v1' || data.nonce !== nonce ||
          typeof data.embed !== 'string' || !/^sha256:[0-9a-f]{64}$/.test(data.version)) return;
        console.log('[PTMD embed version]', JSON.stringify({page, slot, src, embed:data.embed, version:data.version}));
      });
      frame.postMessage({type:'ptmd.embed.probe.v1', nonce});
    }
    return {slot, src, status:'configured-not-yet-verified'};
  });
  console.log('[PTMD embed inventory]', JSON.stringify({page, rows}));
});

// Shared PTMD site-owned navigation. Narrow frame bindings, one native Wix navigator.
import ptmdServiceSite from 'wix-site-frontend';
import wixData from 'wix-data';
import { bindMoldServicesFrame, bindServiceFrame, bindStandaloneBookingFrame, bindWelcomeReviewsFrame } from 'public/ptmd-service-nav.js';

$w.onReady(() => {
  if (ptmdInventoryWindow.rendering.env !== 'browser') return;
  const mode = ptmdInventoryWindow.viewMode;
  if (mode !== 'Site' && mode !== 'Preview') return;
  // Wix exposes a dynamic URL's collection prefix separately from its item path.
  const itemPath = ptmdInventoryLocation.path.map(part => part.toLowerCase());
  const group = String(ptmdInventoryLocation.prefix || '').toLowerCase();
  const isServiceDetail = group === 'services' && itemPath.length === 1 && typeof itemPath[0] === 'string' && itemPath[0].length > 0;
  const isCeramicSummary = isServiceDetail && itemPath[0] === 'ceramic-coating-summary';
  const carDetailingShop = 'https://app.urable.com/virtual-shop/xITi5fJimggACyIaTWXf/fTB5iOUolqSqpD2L5gkD';
  const isAutoDetailing = () => {
    const parts = ptmdInventoryLocation.path.map(part => part.toLowerCase());
    const prefix = String(ptmdInventoryLocation.prefix || '').toLowerCase();
    return prefix === 'services' && parts.length === 1 &&
      (parts[0] === 'mobile-detailing-summary' || parts[0] === 'car-detailing');
  };
  const oldBookingLinks = new Set(['/book-online', 'https://www.primetimemobiledetail.com/book-online']);
  const edited = new Map();
  function syncAutoBooking() {
    if (!isAutoDetailing()) {
      for (const [button, old] of edited) {
        if (button.link === carDetailingShop) {
          button.link = old.link;
          button.target = old.target;
        }
      }
      edited.clear();
      return;
    }
    for (const button of $w('Button')) {
      if (button.label !== 'Book Online' || !oldBookingLinks.has(button.link)) continue;
      edited.set(button, {link: button.link, target: button.target});
      button.link = carDetailingShop;
      button.target = '_self';
    }
  }
  syncAutoBooking();
  ptmdInventoryLocation.onChange(syncAutoBooking);
  if (mode === 'Preview' && !isServiceDetail) return;
  const routing = {
    sources: { getSiteStructure: () => ptmdServiceSite.getSiteStructure() },
    navigate: ({path, pageId}) => {
      if (pageId !== 'lx5iw' || path !== '/book-online') return false;
      ptmdInventoryLocation.to(isAutoDetailing() ? carDetailingShop : path);
      return true;
    },
    makeNonce: () => Array.from(globalThis.crypto.getRandomValues(new Uint8Array(16)),
      byte => byte.toString(16).padStart(2, '0')).join('')
  };
  const servicesRouting = {
    ...routing,
    sources: {
      ...routing.sources,
      getById: id => wixData.get('Services', id),
      getTruckOptionById: id => wixData.get('ServiceOptions', id).catch(() => null)
    },
    navigate: ({path}) => {
      // The service resolver has matched an exact native page or consented CMS route.
      ptmdInventoryLocation.to(path);
      return true;
    }
  };
  const frames = $w('HtmlComponent');
  const galleryRelease = 'https://ptmd-ceramic-summary.smartforms-ptmd-frontend.pages.dev/ceramic-summary/gallery/';
  const galleryBefore = 'https://www-primetimemobiledetail-com.filesusr.com/html/e81220_2bf06f7898f570e2bbc602d6140e73ee.html';
  const bookingRelease = 'https://ptmd-native-nav-book-qa.smartforms-ptmd-frontend.pages.dev/booking-buttons/';
  const bookingBefore = 'https://smartforms-ptmd-frontend.pages.dev/booking-buttons/';
  const cmsCeramicId = 'c327237e-4347-447f-a783-35a95e0b705c';
  const cmsCeramicRoute = '/Services/ceramic-coating-summary';
  if (isCeramicSummary) {
    // The CMS item must still point to this exact public page. Never mutate the shared template's sources.
    servicesRouting.sources.getById(cmsCeramicId).then(item => {
      if (item?._id !== cmsCeramicId || item['link-Services-serviceName'] !== cmsCeramicRoute ||
          String(ptmdInventoryLocation.prefix || '').toLowerCase() !== 'services' ||
          ptmdInventoryLocation.path.length !== 1 ||
          ptmdInventoryLocation.path[0].toLowerCase() !== 'ceramic-coating-summary') return;
      const beforeGallery = frames.filter(frame => frame.id === 'html28' && frame.src === galleryBefore);
      if (beforeGallery.length === 1) beforeGallery[0].src = galleryRelease;
      const beforeBooking = frames.filter(frame => frame.id === 'html27' && frame.src === bookingBefore);
      if (beforeBooking.length === 1) {
        const booking = beforeBooking[0];
        booking.src = bookingRelease;
        if (!bindStandaloneBookingFrame(booking, routing)) booking.src = bookingBefore;
      }
    }).catch(() => { /* Preserve current embeds if the live source cannot be verified. */ });
  }
  // Service-detail mount only: use the existing pin-free Reviews projection.
  // Do not change the separate map or any standalone Reviews embed.
  const legacyReviews = 'https://smartforms-ptmd-frontend.pages.dev/reviews-feed/';
  const canonicalReviews = 'https://ptmd-welcome-reviews.smartforms-ptmd-frontend.pages.dev/reviews-feed/';
  const matches = isServiceDetail ? frames.filter(frame => frame.id === 'html26' &&
    (frame.src === legacyReviews || frame.src === canonicalReviews)) : [];
  const serviceReviews = matches.length === 1 ? matches[0] : null;
  if (serviceReviews && serviceReviews.src === legacyReviews) serviceReviews.src = canonicalReviews;
  if (mode === 'Preview' && serviceReviews) bindWelcomeReviewsFrame(serviceReviews, routing);
  if (mode === 'Preview') return;
  const servicesHost = 'https://ptmd-services-live.smartforms-ptmd-frontend.pages.dev';
  const servicesRenderers = new Map([
    ['https://ptmd-learn-more.smartforms-ptmd-frontend.pages.dev','shared'],
    ['https://smartforms-ptmd-frontend.pages.dev','main'],
    ['https://ptmd-ceramic-standalone.smartforms-ptmd-frontend.pages.dev','ceramic'],
    ['https://ptmd-ppf-xpel.smartforms-ptmd-frontend.pages.dev','ppf']
  ]);
  frames.forEach(frame => {
    let source;
    try { source = new URL(frame.src); } catch (_) { return; }
    if (source.href === 'https://ptmd-welcome-reviews.smartforms-ptmd-frontend.pages.dev/reviews-feed/') {
      bindWelcomeReviewsFrame(frame, routing);
    } else if (source.href === 'https://ptmd-native-nav-book-qa.smartforms-ptmd-frontend.pages.dev/booking-buttons/') {
      bindStandaloneBookingFrame(frame, routing);
    } else if (servicesRenderers.has(source.origin) &&
        (source.pathname === '/services/' || source.pathname === '/services') &&
        !source.username && !source.password && !source.hash) {
      // Preserve the service-specific benefits view; replace only the known Services embed.
      const prior = frame.src;
      const renderer = servicesRenderers.get(source.origin);
      frame.src = servicesHost + '/' + renderer + '/' + source.search;
      if (!bindServiceFrame(frame, servicesRouting)) frame.src = prior;
    } else if (source.href === 'https://ptmd-mold-standards-test.smartforms-ptmd-frontend.pages.dev/vehicle-mold-removal/') {
      bindMoldServicesFrame(frame, servicesRouting);
    }
  });
});
