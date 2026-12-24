import wixWindowFrontend from 'wix-window-frontend';

// IDs read from the 12 native All Services repeater items, in the Atoms directory order.
// Destinations are the original source's Wix service details links. New Car Prep has
// no dedicated Wix page or rate section; reuse the site's existing Free Quote popup.
const ptmdDirectory = Object.freeze({
  'item1': ['Ceramic Coating','/ceramic-coating-nc'],
  'item2': ['Paint Protection Film','/paintprotectionfilm'],
  'item3': ['Window Tint','/primetimewindowtint'],
  'item-f51aa586-6223-401b-8be1-be0fdb31ea50': ['New Car Prep',null],
  'item-941b375c-91f5-4e22-9f95-6f8c3a69de33': ['Vehicle Mold Removal','/vehiclemoldremoval'],
  'item-e7537813-fdf1-4073-973a-5334ea87433e': ['Mobile Oil Change','/car-oil-change'],
  'item-3e0738b6-a679-41d6-8af3-2f61405197cd': ['Boat Detailing','/Services/boat-detailing'],
  'item-438e75a6-ac43-4427-a230-5db5c78d1b8d': ['RV & Camper Detailing','/Services/rv-detailing'],
  'item-96ff88d3-fb4e-41ca-9836-048c4df0c44f': ['Semi-truck Detailing','/Services/truck-wash-detailing'],
  'item-8227cbfc-f80e-41c8-964d-5e7907636887': ['Fleet Detailing','/Services/fleet-detailing'],
  'item-842403a3-d507-46ec-923c-5a8baa68b42b': ['Private Collections','/Services/private-collection-detailing'],
  'item-7017ed16-6edb-40bb-947b-d9c5eee0993a': ['Aircraft Detailing','/Services/aircraft-detailing']
});
$w.onReady(() => {
  let repeater;
  try { repeater = $w('#repeater1'); } catch (_) { return; }
  if (repeater?.id !== 'repeater1' || typeof repeater.forEachItem !== 'function') return;
  const quoteBound = new Set();
  const wire = ($item,data) => {
    const rule = Object.hasOwn(ptmdDirectory,data._id) ? ptmdDirectory[data._id] : null;
    if (!rule) return;
    const button = $item('#button218');
    if (!button || button.id !== 'button218') return;
    button.accessibility.ariaLabel = rule[1] ? 'View '+rule[0] : 'Request a New Car Prep quote';
    if (rule[1]) {
      button.link = rule[1];
      button.target = '_self';
    } else if (!quoteBound.has(data._id)) {
      quoteBound.add(data._id);
      button.onClick(() => wixWindowFrontend.openLightbox('Free Quote'));
    }
    console.info('[PTMD All Services] card wired:', rule[0],rule[1] || 'Free Quote');
  };
  repeater.onItemReady(wire);
  repeater.forEachItem(wire);
});
