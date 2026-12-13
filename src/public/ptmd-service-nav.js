import { targets } from './ptmd-service-targets.js';

export const types = Object.freeze({
  hello: 'ptmd.services.nav.hello.v1',
  challenge: 'ptmd.services.nav.challenge.v1',
  go: 'ptmd.services.nav.go.v1',
  result: 'ptmd.services.nav.result.v1'
});
const childHosts = new Set([
  'ptmd-native-nav-book-qa.smartforms-ptmd-frontend.pages.dev',
  'smartforms-ptmd-frontend.pages.dev',
  'ptmd-learn-more.smartforms-ptmd-frontend.pages.dev',
  'ptmd-native-nav-qa.smartforms-ptmd-frontend.pages.dev'
]);
function frameOrigin(src, permittedHosts, permittedPaths) {
  try {
    const u = new URL(src);
    if (u.protocol !== 'https:' || u.port || u.username || u.password ||
        !permittedHosts.has(u.hostname) || !permittedPaths.has(u.pathname)) return null;
    return u.origin;
  } catch (_) { return null; }
}

const servicePaths = new Set(['/services', '/services/']);
const bookingPaths = new Set(['/booking-buttons', '/booking-buttons/']);
const bookingHosts = new Set([
  'ptmd-native-nav-book-qa.smartforms-ptmd-frontend.pages.dev',
  'smartforms-ptmd-frontend.pages.dev',
  'ptmd-mold-standards-test.smartforms-ptmd-frontend.pages.dev'
]);

export function servicesFrameOrigin(src) {
  return frameOrigin(src, new Set(['ptmd-services-live.smartforms-ptmd-frontend.pages.dev']),
    new Set(['/shared/', '/main/', '/ceramic/', '/ppf/'])) || frameOrigin(src, childHosts, servicePaths);
}

const welcomeReviewsHosts = new Set(['ptmd-welcome-reviews.smartforms-ptmd-frontend.pages.dev']);
const reviewsPaths = new Set(['/reviews-feed/', '/reviews-feed']);

export function bindWelcomeReviewsFrame(frame, { sources, navigate, makeNonce }) {
  const origin = src => frameOrigin(src, welcomeReviewsHosts, reviewsPaths);
  return bindFrame(frame, { sources, navigate, makeNonce }, origin, key => key === 'book');
}

export function standaloneBookingFrameOrigin(src) {
  return frameOrigin(src, bookingHosts, bookingPaths);
}

function exactKeys(d, fields) {
  return d !== null && typeof d === 'object' && !Array.isArray(d) &&
    Object.keys(d).length === fields.length && fields.every(k => Object.hasOwn(d, k));
}

function internalPath(path, cms) {
  if (typeof path !== 'string' || path.length > 512 || !path.startsWith('/') || path.startsWith('//')) return null;
  try {
    const decoded = decodeURIComponent(path);
    for (const c of decoded) if (c.charCodeAt(0) < 33 || c.charCodeAt(0) === 127) return null;
    const originalParts = path.split('/');
    const decodedParts = decoded.split('/');
    if (decoded.includes('\\') || decoded.includes('?') || decoded.includes('#') || decoded.includes('%') ||
        decodedParts.length !== originalParts.length || decodedParts.some(p => p === '.' || p === '..')) return null;
    if (cms && (decodedParts.length !== 3 || decodedParts[1] !== 'Services' || !decodedParts[2])) return null;
    return path;
  } catch (_) { return null; }
}

export async function resolveService(key, sources) {
  if (typeof key !== 'string' || !Object.hasOwn(targets, key)) return null;
  const target = targets[key];
  // Booking is owned by the shared Urable destination in masterPage.js. The
  // retired Wix Book Online page is not a dependency of this action.
  if (key === 'book') return { path: target.expectedPath, pageId: target.pageId };
  if (target.kind === 'wix-page') {
    const pages = (await sources.getSiteStructure())?.pages;
    if (!Array.isArray(pages)) return null;
    // The documented schema exposes name, type, and url, not id.
    // Wix display names can change without changing the published route.
    // The exact canonical URL is the destination identity.
    const candidates = pages.filter(p => p.type === 'static' &&
      internalPath(p.url, false) === target.expectedPath);
    if (candidates.length !== 1) return null;
    const page = candidates[0];
    if ((page.id && page.id !== target.pageId) || (page.pageId && page.pageId !== target.pageId)) return null;
    const path = internalPath(page.url, false);
    return path === target.expectedPath ? { path, pageId: target.pageId } : null;
  }
  if (target.kind === 'cms-route') {
    // Both observed native option records are keyed to the same live canonical route.
    // Do not guess which duplicate renders, and reject any divergent known row.
    const options = await Promise.all(target.itemIds.map(id => sources.getTruckOptionById(id)));
    const known = options.filter(Boolean);
    if (!known.length || options.some((item, i) => item && (
      item._id !== target.itemIds[i] || item.serviceType !== 'Tractor Trailer' ||
      internalPath(item['link-ServiceOptions-serviceType'], false) !== target.expectedPath
    ))) return null;
    return { path: target.expectedPath };
  }
  if (target.kind !== 'cms-item') return null;
  const item = await sources.getById(target.itemId);
  if (item?._id !== target.itemId) return null;
  const path = internalPath(item['link-Services-serviceName'], true);
  return path === target.expectedPath ? { path, itemId: item._id } : null;
}

export function bindServiceFrame(frame, { sources, navigate, makeNonce }) {
  return bindFrame(frame, { sources, navigate, makeNonce }, servicesFrameOrigin, () => true);
}

const moldWrapperHosts = new Set(['ptmd-mold-standards-test.smartforms-ptmd-frontend.pages.dev']);
const moldWrapperPaths = new Set(['/vehicle-mold-removal/']);
export function bindMoldServicesFrame(frame, { sources, navigate, makeNonce }) {
  const origin = src => frameOrigin(src, moldWrapperHosts, moldWrapperPaths);
  return bindFrame(frame, { sources, navigate, makeNonce }, origin, () => true);
}

export function bindStandaloneBookingFrame(frame, { sources, navigate, makeNonce }) {
  return bindFrame(frame, { sources, navigate, makeNonce }, standaloneBookingFrameOrigin, key => key === 'book');
}

function bindFrame(frame, { sources, navigate, makeNonce }, getOrigin, permits) {
  const origin = getOrigin(frame.src);
  if (!origin || typeof frame.onMessage !== 'function' || typeof frame.postMessage !== 'function') return false;
  let nonce = null;
  let inFlight = false;
  let lastRequest = 0;
  let helloAt = null;
  frame.onMessage(async event => {
    // Velo documents the delivering component as event.target, but does not
    // expose origin in every environment. The challenge is sent only to that
    // exact owner-hosted, source-pinned component and required on every intent.
    if (getOrigin(frame.src) !== origin || event?.target?.id !== frame.id ||
        (typeof event.origin === 'string' && event.origin !== origin)) return;
    const d = event.data;
    if (exactKeys(d, ['type']) && d.type === types.hello) {
      if (inFlight || (helloAt !== null && Date.now() - helloAt < 1000)) return;
      helloAt = Date.now();
      nonce = makeNonce();
      lastRequest = 0;
      if (typeof nonce !== 'string' || nonce.length !== 32) { nonce = null; return; }
      // Never send routes or IDs into the HTML component.
      frame.postMessage({ type: types.challenge, nonce });
      return;
    }
    if (!exactKeys(d, ['type', 'nonce', 'key', 'request']) || d.type !== types.go ||
        nonce === null || d.nonce !== nonce || typeof d.key !== 'string' || !Object.hasOwn(targets, d.key) || !permits(d.key) ||
        !Number.isSafeInteger(d.request) || d.request <= lastRequest || inFlight) return;
    lastRequest = d.request;
    inFlight = true;
    const sentNonce = nonce;
    try {
      const target = await resolveService(d.key, sources);
      if (!target || getOrigin(frame.src) !== origin || sentNonce !== nonce) {
        frame.postMessage({ type: types.result, nonce: sentNonce, request: d.request, ok: false });
        return;
      }
      const accepted = await navigate(target);
      if (!accepted) frame.postMessage({ type: types.result, nonce: sentNonce, request: d.request, ok: false });
    } catch (_) {
      frame.postMessage({ type: types.result, nonce: sentNonce, request: d.request, ok: false });
    } finally { inFlight = false; }
  });
  return true;
}
