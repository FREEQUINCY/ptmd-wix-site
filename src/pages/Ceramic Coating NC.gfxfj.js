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

// PTMD SERVICE LOOP — native prev/next buttons (#loopPrev / #loopNext); list read live from the ServiceLoop CMS collection.
$w.onReady(async function () {
  try {
    const res = await wixData.query('ServiceLoop').ascending('order').limit(100).find();
    const list = res.items.map(i => i.pageUrl).filter(Boolean);
    if (!list.length) return;
    const here = '/' + wixLocation.path.join('/');
    const i = list.indexOf(here);
    if (i < 0) return;
    const prev = list[(i - 1 + list.length) % list.length];
    const next = list[(i + 1) % list.length];
    try { $w('#loopPrev').onClick(() => wixLocation.to(prev)); } catch (e) {}
    try { $w('#loopNext').onClick(() => wixLocation.to(next)); } catch (e) {}
  } catch (e) {}
});
