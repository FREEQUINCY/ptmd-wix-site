import { getServiceLoop } from 'backend/service-loop';
// API Reference: https://www.wix.com/velo/reference/api-overview/introduction
// “Hello, World!” Example: https://learn-code.wix.com/en/article/hello-world

$w.onReady(function () {
    // Write your JavaScript here

    // To select an element by ID use: $w('#elementID')

    // Click 'Preview' to run your code
});

/* global $w, globalThis */
import wixData from 'wix-data';
import wixLocation from 'wix-location-frontend';
import wixSite from 'wix-site-frontend';
import { resolveService, types } from 'public/ptmd-service-nav.js';

const CERAMIC_SERVICES_ORIGIN = 'https://ptmd-ceramic-standalone.smartforms-ptmd-frontend.pages.dev';
const CERAMIC_SERVICES_URL = CERAMIC_SERVICES_ORIGIN + '/services/';
const CERAMIC_SERVICES_SLOT = 'html13';

$w.onReady(() => {
  const frame = $w('#' + CERAMIC_SERVICES_SLOT);
  if (frame.src !== CERAMIC_SERVICES_URL) return;
  let nonce = null;
  let lastHello = -Infinity;
  let lastRequest = 0;
  let busy = false;

  frame.onMessage(async event => {
    if (frame.src !== CERAMIC_SERVICES_URL || event.target?.id !== frame.id ||
        (typeof event.origin === 'string' && event.origin !== CERAMIC_SERVICES_ORIGIN)) return;
    const packet = event.data;
    if (!packet || typeof packet !== 'object' || Array.isArray(packet)) return;
    if (packet.type === types.hello && Object.keys(packet).length === 1) {
      const now = Date.now();
      if (busy || now - lastHello < 1000) return;
      lastHello = now;
      nonce = Array.from(globalThis.crypto.getRandomValues(new Uint8Array(16)),
        byte => byte.toString(16).padStart(2, '0')).join('');
      lastRequest = 0;
      frame.postMessage({ type: types.challenge, nonce });
      return;
    }
    if (Object.keys(packet).length !== 4 || packet.type !== types.go || !nonce ||
        packet.nonce !== nonce || typeof packet.key !== 'string' || busy ||
        !Number.isSafeInteger(packet.request) || packet.request <= lastRequest) return;
    lastRequest = packet.request;
    busy = true;
    const sentNonce = nonce;
    try {
      const target = await resolveService(packet.key, {
        getSiteStructure: () => wixSite.getSiteStructure(),
        getById: id => wixData.get('Services', id),
        getTruckOptionById: id => wixData.get('ServiceOptions', id).catch(() => null)
      });
      if (target && sentNonce === nonce && frame.src === CERAMIC_SERVICES_URL) {
        wixLocation.to(target.path);
        return;
      }
    } catch (_) {
      // Fail closed if Wix or the Live CMS cannot confirm the destination.
    } finally {
      busy = false;
    }
    frame.postMessage({ type: types.result, nonce: sentNonce, request: packet.request, ok: false });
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
