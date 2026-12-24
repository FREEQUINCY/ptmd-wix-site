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
  const canonicalReviews = bookingActionHost + '/reviews-feed/';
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


/* PTMD_ATOMS_EMBED_LINKS_2026_12_24
 * Only the owner-hosted Atoms embed components receive a native navigation
 * bridge. No native Wix links or existing providers are rewritten.
 * https://dev.wix.com/docs/velo/velo-only-apis/$w/html-component/messaging-between-a-site-page-and-an-html-element
 * https://dev.wix.com/docs/velo/apis/wix-location-frontend/to
 */
const ptmdAtomsLinkTypes = Object.freeze({hello:'ptmd.embed.links.hello.v1',challenge:'ptmd.embed.links.challenge.v1',go:'ptmd.embed.links.go.v1'});
const ptmdAtomsEmbedHost = 'https://freequincy.github.io';
const ptmdAtomsPublicSite = 'https://www.primetimemobiledetail.com';
const ptmdAtomsEmbedPaths = new Set(['/service-embeds/section.html','/home-embeds-20261224/section.html','/section-flow-preview.html']);
const ptmdAtomsAllowedPages = new Set(['/', '/all-our-services','/about-us','/membership','/service-areas','/faq','/contact-us','/get-a-quote','/book-online','/ceramic-coating-nc','/paintprotectionfilm','/primetimewindowtint','/vehiclemoldremoval','/oil-change','/car-oil-change','/Services/boat-detailing','/Services/rv-detailing','/Services/truck-wash-detailing','/Services/fleet-detailing','/Services/private-collection-detailing','/Services/aircraft-detailing','/boat-watercraft-detail','/5th-wheel-campers','/auto-detail','/pricing-boat-detailing-int-and-ext','/boat-detailing-interior-pricing','/pricing-boat-detailing-exterior','/pricing-rv-interior-exterior','/pricing-rv-interior-only','/pricing-rv-exterior-only','/tractortrailer-interior-exterior-pricing','/tractortrailer-interior-only-pricing','/tractortrailer-exterior-only-pricing','/buynow-paylater-form','/current-offers','/detailing-101','/blog','/become-a-partner','/our-sponsors','/business-details','/privacy-policy']);
function ptmdAtomsEmbedSrc(src) {
  try {const u=new URL(src);return u.origin===ptmdAtomsEmbedHost&&!u.username&&!u.password&&ptmdAtomsEmbedPaths.has(u.pathname)&&!u.hash?u.href:null;}catch(_){return null;}
}
function ptmdAtomsDestination(raw) {
  if(typeof raw!=='string'||raw.length>1800)return null;
  try {
    const u=new URL(raw);if(u.protocol!=='https:'||u.port||u.username||u.password)return null;
    if(u.origin===ptmdAtomsPublicSite&&ptmdAtomsAllowedPages.has(u.pathname)){
      if(u.hash&&!(u.pathname==='/'&&['#packages','#howitworks'].includes(u.hash)))return null;
      if(u.search&&!(u.pathname==='/book-online'&&[...u.searchParams.keys()].length===1&&['boat','rv','semi-truck'].includes(u.searchParams.get('vehicle'))))return null;
      return u.pathname+u.search+u.hash;
    }
    if(u.origin==='https://app.urable.com'&&/^\/virtual-shop\/xITi5fJimggACyIaTWXf(?:\/[A-Za-z0-9]+)?\/?$/.test(u.pathname)&&!u.hash&&
      [...u.searchParams.keys()].every(k=>['productServiceId','sku'].includes(k))&&
      [...u.searchParams.values()].every(v=>/^[A-Za-z0-9]+$/.test(v)))return raw;
  }catch(_){}
  return null;
}
$w.onReady(()=>{
  const mode=ptmdInventoryWindow.viewMode;
  if(ptmdInventoryWindow.rendering.env!=='browser'||!['Preview','Site'].includes(mode))return;
  // Bind even frames whose native dynamic src is assigned after master onReady.
  $w('HtmlComponent').forEach(frame=>{
    if(typeof frame.onMessage!=='function'||typeof frame.postMessage!=='function')return;
    let state=null;
    frame.onMessage(event=>{
      const src=ptmdAtomsEmbedSrc(frame.src),d=event?.data;
      if(!src||event?.target?.id!==frame.id||(typeof event.origin==='string'&&event.origin!==ptmdAtomsEmbedHost)||!d||typeof d!=='object')return;
      if(d.type===ptmdAtomsLinkTypes.hello&&Object.keys(d).length===1){
        const nonce=Array.from(globalThis.crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
        state={src,nonce,last:0};frame.postMessage({type:ptmdAtomsLinkTypes.challenge,nonce,mode,paths:[...ptmdAtomsAllowedPages]});return;
      }
      if(d.type!==ptmdAtomsLinkTypes.go||Object.keys(d).length!==4||!state||state.src!==src||state.nonce!==d.nonce||!Number.isSafeInteger(d.request)||d.request<=state.last)return;
      const destination=ptmdAtomsDestination(d.url);if(!destination)return;
      state.last=d.request;
      // Wix explicitly does not support Location.to in Preview. In Preview,
      // the embedded anchor's direct new-tab link remains user-activated.
      console.info('[PTMD embed link] '+mode,frame.id,destination);
      if(mode==='Site')ptmdInventoryLocation.to(destination);
    });
  });
});
