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
import { bindMoldServicesFrame, bindServiceFrame, bindWelcomeReviewsFrame } from 'public/ptmd-service-nav.js';
import { bookingShop, bookingDestination, bookingActionHost, bookingHeroRelease } from 'public/ptmd-booking-destination.js';

$w.onReady(() => {
  if (ptmdInventoryWindow.rendering.env !== 'browser') return;
  const mode = ptmdInventoryWindow.viewMode;
  if (mode !== 'Site' && mode !== 'Preview') return;
  // Wix exposes a dynamic URL's collection prefix separately from its item path.
  const itemPath = ptmdInventoryLocation.path.map(part => part.toLowerCase());
  const group = String(ptmdInventoryLocation.prefix || '').toLowerCase();
  const isServiceDetail = group === 'services' && itemPath.length === 1 && typeof itemPath[0] === 'string' && itemPath[0].length > 0;
  const isCeramicSummary = isServiceDetail && itemPath[0] === 'ceramic-coating-summary';
  const generalShop = bookingShop;
  const serviceBookingDestination = () => {
    const prefix = String(ptmdInventoryLocation.prefix || '').toLowerCase();
    const parts = ptmdInventoryLocation.path.map(part => part.toLowerCase());
    const route = '/' + (prefix ? [prefix, ...parts] : parts).join('/');
    const destination = bookingDestination(route);
    return destination === generalShop ? null : destination;
  };
  const isWelcome = () => {
    const page = ptmdServiceSite.currentPage;
    return page?.type === 'static' && page.name === 'Welcome' && page.isHomePage === true;
  };
  // The same owner-hosted, summary-free Reviews feed applies to every known embed.
  // Editor Preview can have no public route prefix, so do not gate this by path.
  const legacyReviews = 'https://smartforms-ptmd-frontend.pages.dev/reviews-feed/';
  const reviewBefore = 'https://ptmd-welcome-reviews.smartforms-ptmd-frontend.pages.dev/reviews-feed/';
  const canonicalReviews = 'https://freequincy.github.io/ptmd-quote-chatbot/reviews-feed/';
  const frames = $w('HtmlComponent');
  frames.forEach(frame => {
    if (frame.src === legacyReviews || frame.src === reviewBefore) frame.src = canonicalReviews;
  });
  const routing = {
    sources: { getSiteStructure: () => ptmdServiceSite.getSiteStructure() },
    navigate: ({path, pageId}) => {
      if (pageId !== 'lx5iw' || path !== '/book-online') return false;
      // Book a Package lands on /book-online selector, never Urable direct.
      ptmdInventoryLocation.to('/book-online');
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
  const bookingRelease = bookingActionHost + '/booking-buttons/';
  const bookingPreviousRelease = 'https://ptmd-native-nav-book-qa.smartforms-ptmd-frontend.pages.dev/booking-buttons/';
  const bookingBefore = 'https://smartforms-ptmd-frontend.pages.dev/booking-buttons/';
  const serviceHeroBooking = 'https://ptmd-learn-more.smartforms-ptmd-frontend.pages.dev/booking-buttons/';
  const oldBookingFrames = frames.filter(frame =>
    frame.src === bookingBefore || frame.src === bookingPreviousRelease);
  oldBookingFrames.forEach(frame => {
    // The Wix HTML wrapper does not forward postMessage from its nested iframe.
    // The service hero and shared footer have different source layouts.
    // Keep each layout while giving both a direct Urable link.
    frame.src = frame.id === 'html27' ? bookingHeroRelease : bookingRelease;
  });
  frames.filter(frame => frame.src === serviceHeroBooking)
    .forEach(frame => { frame.src = bookingHeroRelease; });
  // The published service embeds already use the shared renderer URL. Bind
  // those frames directly; the legacy migration below only sees old URLs.
  const servicesHost = 'https://ptmd-services-live.smartforms-ptmd-frontend.pages.dev';
  frames.filter(frame => frame.src.startsWith(servicesHost + '/'))
    .forEach(frame => { bindServiceFrame(frame, servicesRouting); });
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
    }).catch(() => { /* Preserve current embeds if the live source cannot be verified. */ });
  }
  if (mode === 'Preview') {
    frames.filter(frame => frame.src === canonicalReviews).forEach(frame => bindWelcomeReviewsFrame(frame, routing));
    return;
  }
  const servicesRenderers = new Map([
    ['https://ptmd-learn-more.smartforms-ptmd-frontend.pages.dev','shared'],
    ['https://smartforms-ptmd-frontend.pages.dev','main'],
    ['https://ptmd-ceramic-standalone.smartforms-ptmd-frontend.pages.dev','ceramic'],
    ['https://ptmd-ppf-xpel.smartforms-ptmd-frontend.pages.dev','ppf']
  ]);
  frames.forEach(frame => {
    let source;
    try { source = new URL(frame.src); } catch (_) { return; }
    if (source.href === canonicalReviews) {
      bindWelcomeReviewsFrame(frame, routing);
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


// PTMD_SITE_TRACING_V1 — session tracing to Worker 2 (journey store).
// One session id per visit (Wix session storage). First page view sends
// 'landed' with the referrer + UTM/click ids on the link; route changes send
// 'page_view'. The id is handed to the quote form frame so the form's lead
// and quote events land in the same journey — the lead carries its source.
import { session as ptmdTraceStore } from 'wix-storage-frontend';
import { fetch as ptmdTraceFetch } from 'wix-fetch';

const PTMD_W2 = 'https://ptmd-intelligence.ryandennie.workers.dev';
function ptmdTraceId() {
  try {
    let sid = ptmdTraceStore.getItem('ptmd-site-session');
    if (!sid) {
      sid = globalThis.crypto && globalThis.crypto.randomUUID
        ? globalThis.crypto.randomUUID()
        : Array.from(globalThis.crypto.getRandomValues(new Uint8Array(16)),
            b => b.toString(16).padStart(2, '0')).join('');
      ptmdTraceStore.setItem('ptmd-site-session', sid);
      return { sid, fresh: true };
    }
    return { sid, fresh: false };
  } catch (e) { return { sid: null, fresh: false }; }
}
function ptmdTraceSend(type, extra) {
  const { sid } = ptmdTraceId();
  if (!sid) return;
  const q = ptmdInventoryLocation.query || {};
  const data = Object.assign({}, extra || {});
  ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'fbclid']
    .forEach(k => { if (q[k]) data[k] = q[k]; });
  ptmdTraceFetch(PTMD_W2 + '/v1/journey/event', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      sessionId: sid, type,
      page: '/' + ptmdInventoryLocation.path.join('/'),
      referrer: ptmdInventoryWindow.referrer || '',
      data
    })
  }).catch(() => {});
}

$w.onReady(() => {
  if (ptmdInventoryWindow.viewMode !== 'Site') return;
  const { sid, fresh } = ptmdTraceId();
  if (!sid) return;
  if (fresh) ptmdTraceSend('landed', { first: true });
  ptmdInventoryLocation.onChange(() => ptmdTraceSend('page_view'));
  $w('HtmlComponent').forEach(frame => {
    if (typeof frame.src === 'string' && frame.src.indexOf('ptmd-quote-chatbot') > -1) {
      frame.postMessage({ type: 'ptmd.site.session', sessionId: sid });
      ptmdTraceSend('form_open', {});
    }
  });
});
