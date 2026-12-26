import { getServiceLoop } from 'backend/service-loop';
import wixLocation from 'wix-location';
// API Reference: https://www.wix.com/velo/reference/api-overview/introduction
// “Hello, World!” Example: https://learn-code.wix.com/en/article/hello-world

$w.onReady(function () {
    // Write your JavaScript here

    // To select an element by ID use: $w('#elementID')

    // Click 'Preview' to run your code
});

// PTMD SERVICE LOOP v3 — native prev/next buttons (#loopPrev / #loopNext); order from the ServiceLoop CMS collection via backend, mirror fallback in this file.
$w.onReady(async function () {
  const MIRROR = ['/Services/car-detailing', '/Services/rv-detailing', '/Services/boat-detailing', '/Services/truck-wash-detailing', '/Services/fleet-detailing', '/Services/car-ceramic-coating', '/Services/boat-ceramic-coating', '/Services/camper-ceramic-coating', '/Services/ceramic-coating-summary', '/Services/mobile-detailing-summary', '/Services/aircraft-detailing', '/Services/private-collection-detailing', '/ceramic-coating-nc', '/paintprotectionfilm', '/primetimewindowtint', '/vehiclemoldremoval', '/car-oil-change'];
  let list = null;
  let source = 'mirror';
  try {
    list = await getServiceLoop();
    if (list && list.length) source = 'backend';
  } catch (e) { console.log('[PTMD LOOP] backend call failed:', e.message); }
  if (!list || !list.length) list = MIRROR;
  const here = '/' + wixLocation.path.join('/');
  const hit = list.find(u => here === u || here.endsWith(u) || u.endsWith(here));
  console.log('[PTMD LOOP] source:', source, '| list size:', list.length, '| here:', here, '| match:', hit || 'NONE');
  if (!hit) return;
  const i = list.indexOf(hit);
  const prev = list[(i - 1 + list.length) % list.length];
  const next = list[(i + 1) % list.length];
  $w('#loopPrev').onClick(() => { console.log('[PTMD LOOP] prev ->', prev); wixLocation.to(prev); });
  $w('#loopNext').onClick(() => { console.log('[PTMD LOOP] next ->', next); wixLocation.to(next); });
  console.log('[PTMD LOOP] wired: prev =', prev, '| next =', next);
});
