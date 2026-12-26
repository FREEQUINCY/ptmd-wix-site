import { getServiceLoop } from 'backend/service-loop';
import wixLocation from 'wix-location';
// API Reference: https://www.wix.com/velo/reference/api-overview/introduction
// “Hello, World!” Example: https://learn-code.wix.com/en/article/hello-world

$w.onReady(function () {
    // Write your JavaScript here

    // To select an element by ID use: $w('#elementID')

    // Click 'Preview' to run your code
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
