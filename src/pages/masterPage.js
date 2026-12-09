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
  const generalShop = 'https://app.urable.com/virtual-shop/xITi5fJimggACyIaTWXf';
  // A service's published route determines its own Prime Time booking category.
  // Quote-only services deliberately have no entry.
  const bookingCategories = new Map([
    ['/services/mobile-detailing-summary', 'fTB5iOUolqSqpD2L5gkD'],
    ['/services/car-detailing', 'fTB5iOUolqSqpD2L5gkD'],
    ['/tesla-safe-signature-detail', 'Eyx8XVYozDZrG3ID2dEq'],
    ['/ceramic-coating-nc', 'V0Yu9GWMMjEOXJGku6p8'],
    ['/services/ceramic-coating-summary', 'V0Yu9GWMMjEOXJGku6p8'],
    ['/vehiclemoldremoval', 'N9DEVBqg9IEOFWdfRw5R'],
    ['/oil-change', 'jdYqQj1qerRsssXFinaJ']
  ]);
  const serviceBookingDestination = () => {
    const prefix = String(ptmdInventoryLocation.prefix || '').toLowerCase();
    const parts = ptmdInventoryLocation.path.map(part => part.toLowerCase());
    const route = '/' + (prefix ? [prefix, ...parts] : parts).join('/');
    const category = bookingCategories.get(route);
    return category ? generalShop + '/' + category : null;
  };
  const isWelcome = () => {
    const page = ptmdServiceSite.currentPage;
    return page?.type === 'static' && page.name === 'Welcome' && page.isHomePage === true;
  };
  const isAutoDetailing = () => {
    const parts = ptmdInventoryLocation.path.map(part => part.toLowerCase());
    const prefix = String(ptmdInventoryLocation.prefix || '').toLowerCase();
    return prefix === 'services' && parts.length === 1 &&
      (parts[0] === 'mobile-detailing-summary' || parts[0] === 'car-detailing');
  };
  const oldBookingLinks = new Set(['/book-online', 'https://www.primetimemobiledetail.com/book-online']);
  const edited = new Map();
  function syncNativeBooking() {
    const home = isWelcome();
    const service = serviceBookingDestination();
    const destinationFor = button => home && button.id === 'button192' ? generalShop : service;
    for (const [button, old] of edited) {
      if (destinationFor(button) === old.destination) continue;
      if (button.link === old.destination) {
        button.link = old.link;
        button.target = old.target;
      }
      edited.delete(button);
    }
    if (!home && !service) return;
    for (const button of $w('Button')) {
      const destination = destinationFor(button);
      if (!destination || button.label !== 'Book Online' || !oldBookingLinks.has(button.link)) continue;
      edited.set(button, {link: button.link, target: button.target, destination});
      button.link = destination;
      button.target = '_self';
    }
  }
  syncNativeBooking();
  ptmdInventoryLocation.onChange(syncNativeBooking);
  // The same owner-hosted, summary-free Reviews feed applies to every known embed.
  // Editor Preview can have no public route prefix, so do not gate this by path.
  const legacyReviews = 'https://smartforms-ptmd-frontend.pages.dev/reviews-feed/';
  const canonicalReviews = 'https://ptmd-welcome-reviews.smartforms-ptmd-frontend.pages.dev/reviews-feed/';
  const frames = $w('HtmlComponent');
  frames.forEach(frame => {
    if (frame.src === legacyReviews) frame.src = canonicalReviews;
  });
  const routing = {
    sources: { getSiteStructure: () => ptmdServiceSite.getSiteStructure() },
    navigate: ({path, pageId}) => {
      if (pageId !== 'lx5iw' || path !== '/book-online') return false;
      ptmdInventoryLocation.to(isAutoDetailing() ? serviceBookingDestination() : path);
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
  const pageBooking = {
    ...routing,
    navigate: target => {
      if (target.pageId !== 'lx5iw' || target.path !== '/book-online') return false;
      ptmdInventoryLocation.to(serviceBookingDestination() || (isWelcome() ? generalShop : target.path));
      return true;
    }
  };
  const bookingRelease = 'https://ptmd-native-nav-book-qa.smartforms-ptmd-frontend.pages.dev/booking-buttons/';
  const bookingBefore = 'https://smartforms-ptmd-frontend.pages.dev/booking-buttons/';
  const scopedBookingSlot = isWelcome() ? 'html24' : isAutoDetailing() ? 'html27' : null;
  const scopedBookingFrames = scopedBookingSlot ? frames.filter(frame => frame.id === scopedBookingSlot &&
    (frame.src === bookingBefore || frame.src === bookingRelease)) : [];
  const scopedBookingFrame = scopedBookingFrames.length === 1 ? scopedBookingFrames[0] : null;
  let scopedBookingBound = false;
  if (scopedBookingFrame) {
    // Keep the existing Call/Text widget and route the exact approved Book Online action in Wix.
    const prior = scopedBookingFrame.src;
    if (prior === bookingBefore) scopedBookingFrame.src = bookingRelease;
    scopedBookingBound = bindStandaloneBookingFrame(scopedBookingFrame, pageBooking);
    if (!scopedBookingBound) scopedBookingFrame.src = prior;
  }
  if (mode === 'Preview' && serviceBookingDestination()) {
    frames.filter(frame => frame.src === bookingRelease &&
      (frame !== scopedBookingFrame || !scopedBookingBound)).forEach(frame => bindStandaloneBookingFrame(frame, pageBooking));
  }
  if (mode === 'Preview' && !isServiceDetail) {
    frames.filter(frame => frame.src === canonicalReviews).forEach(frame => bindWelcomeReviewsFrame(frame, routing));
    return;
  }
  const galleryRelease = 'https://ptmd-ceramic-summary.smartforms-ptmd-frontend.pages.dev/ceramic-summary/gallery/';
  const galleryBefore = 'https://www-primetimemobiledetail-com.filesusr.com/html/e81220_2bf06f7898f570e2bbc602d6140e73ee.html';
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
        if (!bindStandaloneBookingFrame(booking, pageBooking)) booking.src = bookingBefore;
      }
    }).catch(() => { /* Preserve current embeds if the live source cannot be verified. */ });
  }
  if (mode === 'Preview') {
    frames.filter(frame => frame.src === canonicalReviews).forEach(frame => bindWelcomeReviewsFrame(frame, routing));
    return;
  }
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
      if (frame !== scopedBookingFrame || !scopedBookingBound) {
        bindStandaloneBookingFrame(frame, pageBooking);
      }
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
