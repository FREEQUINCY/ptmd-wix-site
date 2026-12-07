// PTMD location master: existing service destinations only.
const PTMD_SITE = "https://www.primetimemobiledetail.com";
const SERVICE_LINKS = [
  ["Explore Mobile Detailing", PTMD_SITE + "/Services/car-detailing"],
  ["Explore Ceramic Coating", PTMD_SITE + "/ceramic-coating-nc"],
  ["Explore Window Tinting", PTMD_SITE + "/primetimewindowtint"],
  ["Call to confirm vehicle and package", "tel:+19194360143"]
];
function linkPhrase(element, phrase, url) {
  const html = element.html;
  if (!html || !html.includes(phrase)) return;
  let found = false;
  const edited = html.replace(/<a\b[^>]*>[\s\S]*?<\/a>/gi, (anchor) => {
    if (!anchor.includes(phrase)) return anchor;
    found = true;
    return anchor.replace(/\bhref\s*=\s*(["'])[^"']*\1/i, 'href="' + url + '"');
  });
  const next = found ? edited : html.replace(phrase, '<a href="' + url + '" target="_self">' + phrase + '</a>');
  if (next !== html) element.html = next;
}
function linkServiceRow($item,item) {
  if (usrServiceRowDraft($item,item)) return;
  const body = $item("#text575");
  const match = SERVICE_LINKS.find(([phrase]) => (body.text || "").includes(phrase));
  if (match) linkPhrase(body, ...match);
  if (match && match[0] === "Explore Ceramic Coating") linkPhrase($item("#text576"), "Ceramic Coating", match[1]);
  linkPhrase($item("#text576"), "Paint Protection Film (PPF)", PTMD_SITE + "/paintprotectionfilm");
}
$w.onReady(function () {
  $w("#button194").link = "/mobile-detailing-services";
  $w("#repeater5").onItemReady(linkServiceRow);
  $w("#repeater5").forEachItem(linkServiceRow);
});

// USR public projection pilot. Never run this binding on the live site.
import wixLocationFrontend from 'wix-location-frontend';
import wixWindowFrontend from 'wix-window-frontend';
function usrCurrentCmsRoute(dataset) {
  const item = dataset.getCurrentItem();
  const path = wixLocationFrontend.path;
  if (!item || !Array.isArray(path) || !path.length) return null;
  const parts = path.length === 1 ? [wixLocationFrontend.prefix, ...path] : path;
  const currentRoute = '/' + parts.slice(-2).join('/');
  const cmsRoute = item['link-regional-service-areas-title'];
  return typeof cmsRoute === 'string' && cmsRoute === currentRoute ? cmsRoute : null;
}
function onUsrDatasetReady(dataset, update) {
  dataset.onReady(() => {
    update();
    dataset.onCurrentIndexChanged(update);
    wixLocationFrontend.onChange(update);
  });
}
const usrDraftLocations = [["angier-north-carolina","Angier","City","North Carolina"],["apex-north-carolina","Apex","City","North Carolina"],["benson-north-carolina","Benson","Place","North Carolina"],["burlington-north-carolina","Burlington","Place","North Carolina"],["carrboro-north-carolina","Carrboro","Place","North Carolina"],["cary-north-carolina","Cary","City","North Carolina"],["chapel-hill-north-carolina","Chapel Hill","Place","North Carolina"],["charlotte-north-carolina","Charlotte","City","North Carolina"],["clayton-north-carolina","Clayton","Place","North Carolina"],["coats-north-carolina","Coats","Place","North Carolina"],["concord-north-carolina","Concord","Place","North Carolina"],["creedmoor-north-carolina","Creedmoor","Place","North Carolina"],["dunn-north-carolina","Dunn","Place","North Carolina"],["durham-north-carolina","Durham","City","North Carolina"],["fayetteville-north-carolina","Fayetteville","City","North Carolina"],["five-points-raleigh-north-carolina","Five Points","Place","North Carolina"],["fuquay-varina-north-carolina","Fuquay-Varina","Place","North Carolina"],["garner-north-carolina","Garner","Place","North Carolina"],["goldsboro-north-carolina","Goldsboro","City","North Carolina"],["greensboro-north-carolina","Greensboro","City","North Carolina"],["henderson-north-carolina","Henderson","Place","North Carolina"],["hillsborough-north-carolina","Hillsborough","Place","North Carolina"],["holly-springs-north-carolina","Holly Springs","Place","North Carolina"],["johnson-county-north-carolina","Johnston County","AdministrativeArea","North Carolina"],["kenly-north-carolina","Kenly","Place","North Carolina"],["knightdale-north-carolina","Knightdale","Place","North Carolina"],["lillington-north-carolina","Lillington","Place","North Carolina"],["littleton-north-carolina","Littleton","Place","North Carolina"],["mebane-north-carolina","Mebane","Place","North Carolina"],["mecklenburg-county","Mecklenburg County","AdministrativeArea","North Carolina"],["morrisville-north-carolina","Morrisville","Place","North Carolina"],["nashville-north-carolina","Nashville","Place","North Carolina"],["northern-south-carolina-","Northern South Carolina","AdministrativeArea","South Carolina"],["oxford-north-carolina","Oxford","Place","North Carolina"],["pinehurst-north-carolina","Pinehurst","Place","North Carolina"],["pittsboro-north-carolina","Pittsboro","Place","North Carolina"],["raleigh-north-carolina","Raleigh","City","North Carolina"],["rocky-mount-north-carolina","Rocky Mount","Place","North Carolina"],["roxboro-north-carolina","Roxboro","Place","North Carolina"],["sanford-north-carolina","Sanford","Place","North Carolina"],["silver-city-north-carolina","Silver City","Place","North Carolina"],["southern-pines-north-carolina","Southern Pines","Place","North Carolina"],["southern-virginia-","Southern Virginia","AdministrativeArea","Virginia"],["wake-county-north-carolina","Wake County","AdministrativeArea","North Carolina"],["wake-forest-north-carolina","Wake Forest","Place","North Carolina"],["warrenton-north-carolina","Warrenton","Place","North Carolina"],["west-end-north-carolina","West End","Place","North Carolina"],["durham-county-north-carolina","Durham County","AdministrativeArea","North Carolina"],["moore-county-north-carolina","Moore County","AdministrativeArea","North Carolina"],["carolina-beach-north-carolina","Carolina Beach","Place","North Carolina"]];
const usrSupplementalScope = Object.freeze({
  '/service-areas/moore-county-north-carolina': 'Mobile detailing. Confirm the service, exact address, distance and package before booking.',
  '/service-areas/carolina-beach-north-carolina': 'Explore all Prime Time services for Carolina Beach. Share your exact address, vehicle and access details so we can confirm the right service and any travel fee.'
});
const usrCaryRoute = '/service-areas/cary-north-carolina';
const usrCaryIntro = "Located directly west of our Raleigh shop along the US-1 / I-40 corridor, Cary is part of our core Triangle dispatch area. Whether your vehicle is parked at a home driveway or an office lot in Cary, our mobile team brings equipment directly to your location. Because mobile detailing requires safe parking clearance and suitable working conditions, please share your exact address, vehicle condition, and service goals so we can confirm whether on-site mobile service or a visit to our Raleigh shop is the best fit.";
const usrCarolinaBeachRoute = '/service-areas/carolina-beach-north-carolina';

// Reviewed public-only locale supplement, projected from the PTMD USR draft.
const usrLocalePilot = Object.freeze({
  '/service-areas/cary-north-carolina': ['Cary', '27511, 27513 and 27519', [['Can I request detailing at my home or workplace in Cary?', 'Yes. Give us the service address, where the vehicle will be parked, and the work you need. If the lot is shared, confirm that on-site work is allowed.'], ['Which Cary ZIP code should I check?', 'Cary has more than one ZIP code, including 27511, 27513 and 27519. Use the ZIP for the exact address where you want the work done, not the ZIP for Town Hall or your billing address.']]],
  '/service-areas/lillington-north-carolina': ['Lillington', '27546', [['Does a Lillington mailing address tell me if there’s a travel fee?', 'Not on its own. Lillington Town Hall uses 27546, but the service-area outline, not the ZIP label, determines the fee. Check the ZIP first and give us the exact job address to confirm.'], ['What should I share for an RV or large-truck request near Lillington?', 'Tell us what you drive, where it’s parked, and which areas need work. Include the vehicle size and any access limits so the team can confirm the right service.']]],
  '/service-areas/carolina-beach-north-carolina': ['Carolina Beach', '28428', [['Can I request boat or RV detailing in Carolina Beach?', 'Yes. Share the marina, storage lot or other service address, along with your boat or RV size, parking or dock access, and what needs attention. We’ll confirm the job before booking.'], ['Can I request another service in Carolina Beach?', 'You can browse all Prime Time services here. Tell us the service and your address in Carolina Beach, including ZIP 28428 if it applies, so we can confirm availability and any travel fee.']]]
});
function usrLocalInfoDraft(route) {
  const entry = usrLocalePilot[route];
  if (!entry) return '';
  const [city, zips, faq] = entry;
  const map = 'https://www.google.com/maps/search/?api=1&amp;query=' + encodeURIComponent(city + ', NC');
  const style = ' style="font-size:15px;line-height:1.55;color:#171717;text-align:left;"';
  return '<p'+style+'><a href="'+map+'" target="_blank">View the '+city+' area on a map</a> · ZIP examples: '+zips+'</p>' + faq.map(([q,a])=>'<p'+style+'><strong>'+q+'</strong><br>'+a+'</p>').join('');
}

const usrLocationProjection = Object.freeze(Object.fromEntries(usrDraftLocations.map(([slug,name])=>['/service-areas/'+slug,name])));
const usrLocationMetadata = Object.freeze(Object.fromEntries(usrDraftLocations.map(([slug,name,placeType,region])=>['/service-areas/'+slug,{placeType,region}])));
$w.onReady(function () {
  if (wixWindowFrontend.viewMode !== 'Preview') return;
  const dataset = $w('#dynamicDataset');
  const heading = $w('#text574');
  const intro = $w('#text577');
  const sourceHeading = heading.html;
  const sourceIntro = intro.html;
  function hydrateLocationPilot() {
    const route = usrCurrentCmsRoute(dataset);
    if (!route) return;
    const name = Object.prototype.hasOwnProperty.call(usrLocationProjection, route) && usrLocationProjection[route];
    const old = 'Serving Cary Drivers, Neighborhoods &amp; Workplaces';
    if (!name) {
      if (heading.html !== sourceHeading) { heading.html = sourceHeading; intro.expand(); }
      return;
    }
    if (!sourceHeading || !sourceHeading.includes(old)) return;
    if (route === usrCaryRoute) {
      heading.html = sourceHeading.replace(/Serving Cary Drivers, Neighborhoods &amp; Workplaces\.?/, old + '.');
      intro.html = (sourceIntro && sourceIntro.includes(usrCaryIntro) ? sourceIntro : '<p style="font-size:16px;line-height:1.55;color:#171717;text-align:left;">' + usrCaryIntro + '</p>') + usrLocalInfoDraft(route);
      intro.expand();
      $w('#repeater5').expand();
      return;
    }
    heading.html = sourceHeading.replace(old, name + ' Service Area');
    const scopedCopy = usrSupplementalScope[route];
    const item = dataset.getCurrentItem();
    if (scopedCopy && item && (route === usrCarolinaBeachRoute || item.localInfo === scopedCopy)) {
      const links = route === usrCarolinaBeachRoute
        ? ' <a href="https://www.primetimemobiledetail.com/Services/boat-detailing">Boat detailing</a> · <a href="https://www.primetimemobiledetail.com/Services/rv-detailing">RV and camper detailing</a>' : '';
      intro.html = '<p style="font-size:16px;line-height:1.55;color:#171717;text-align:left;">' + scopedCopy + links + '</p>' + usrLocalInfoDraft(route);
      intro.expand();
    } else if (usrLocalInfoDraft(route)) {
      intro.html = usrLocalInfoDraft(route);
      intro.expand();
    } else { intro.collapse(); }
    $w('#repeater5').expand();
  }
  onUsrDatasetReady(dataset, hydrateLocationPilot);
});

// USR public page facts and JSON-LD share one model. Preview-only pilot.
import wixSeoFrontend from 'wix-seo-frontend';
const usrBaselineStructuredData = wixSeoFrontend.structuredData;
const usrOrigin = 'https://www.primetimemobiledetail.com';
const usrMapsUrl = 'https://www.google.com/maps/place/?q=place_id:ChIJQdQbun1frIkRd4Iys5zPXJw';
const usrBusiness = Object.freeze({
  '@type': 'LocalBusiness', '@id': usrOrigin + '/#business',
  name: 'Prime Time Mobile Detailing', url: usrOrigin + '/', telephone: '+19194360143',
  sameAs: [usrMapsUrl],
  address: {'@type':'PostalAddress', streetAddress:'335 Sherwee Dr Suite 101', addressLocality:'Raleigh', addressRegion:'NC', postalCode:'27603', addressCountry:'US'},
  openingHoursSpecification: [{'@type':'OpeningHoursSpecification', dayOfWeek:['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'].map(d=>'https://schema.org/'+d), opens:'07:00', closes:'19:00'}]
});

// Live correction for legacy Cary defaults and the upper Google Business Profile link.
// Keep the broader USR/schema/catalog pilots Preview-only.
const usrCaryCmsId = 'aa62bb7b-a5ed-46fa-a097-30df07fe1b3b';
const usrLegacyCaryAbout = 'provides mobile vehicle care in Cary, North Carolina, dispatched from';
const usrLegacyCaryHeading = 'Serving Cary Drivers, Neighborhoods & Workplaces';
const usrLegacyInsuranceLink = 'https://support.google.com/localservices/answer/11455354?hl=en';
const usrHeldLocationRoutes = new Set([
  '/service-areas/northern-south-carolina-',
  '/service-areas/southern-virginia-',
  '/service-areas/silver-city-north-carolina'
]);
function usrApplyLegacyLocationFix(dataset, heading, intro, businessPanel, state) {
  const item = dataset.getCurrentItem();
  const route = usrCurrentCmsRoute(dataset);
  const cary = route === usrCaryRoute && item && item._id === usrCaryCmsId;
  const placeName = route && !usrHeldLocationRoutes.has(route) &&
    Object.prototype.hasOwnProperty.call(usrLocationProjection, route) && usrLocationProjection[route];
  const headingText = heading.text || '';
  if (state.heading === undefined && headingText.startsWith(usrLegacyCaryHeading)) {
    const plain = usrLegacyCaryHeading;
    const entity = 'Serving Cary Drivers, Neighborhoods &amp; Workplaces';
    const html = heading.html || '';
    const fragment = html.includes(entity) ? entity : plain;
    if (html.includes(fragment)) state.heading = {html, fragment};
  }
  if (state.heading && (headingText.startsWith(usrLegacyCaryHeading) || state.renderedHeading === heading.html)) {
    const next = cary ? state.heading.html :
      state.heading.html.replace(state.heading.fragment, placeName ? placeName + ' Service Area' : 'Mobile Detailing Service Area');
    if (next !== heading.html) heading.html = next;
    state.renderedHeading = heading.html;
  }

  const introText = (intro.text || '').replaceAll('\u00a0', ' ').trim();
  if (!cary && introText.startsWith(usrCaryIntro)) {
    if (!state.intro) state.intro = {html: intro.html, collapsed: intro.collapsed};
    intro.text = '';
    if (!intro.collapsed) intro.collapse();
    state.renderedIntro = intro.html;
  } else if (state.intro && (cary || intro.html !== state.renderedIntro)) {
    if (cary && intro.html === state.renderedIntro) intro.html = state.intro.html;
    if (!state.intro.collapsed && intro.collapsed) intro.expand();
    state.intro = undefined;
    state.renderedIntro = undefined;
  }

  businessPanel.forEachItem(($item, row) => {
    const field = $item('#text569');
    const before = field.html || '';
    if (!row || !before) return;
    if (row._id === 'j9r9uz7e' && (field.text || '').trim() === 'Google Business Profile') {
      for (const quote of ['"', "'"]) {
        const oldHref = 'href=' + quote + usrLegacyInsuranceLink + quote;
        const index = before.indexOf(oldHref);
        if (index !== -1 && index === before.lastIndexOf(oldHref)) {
          field.html = before.replace(oldHref, 'href=' + quote + usrBusiness.sameAs[0] + quote);
          break;
        }
      }
      return;
    }
    if (row._id !== 'df26df0f-906e-4458-9106-75c76093e220') return;
    if (!cary && before.includes(usrLegacyCaryAbout)) {
      state.about = before;
      state.renderedAbout = before.replace(usrLegacyCaryAbout, 'provides mobile vehicle care, dispatched from');
      field.html = state.renderedAbout;
    } else if (cary && state.about && state.renderedAbout === before) {
      field.html = state.about;
    }
  });
}
$w.onReady(function () {
  if (wixWindowFrontend.viewMode !== 'Site') return;
  const dataset = $w('#dynamicDataset'), heading = $w('#text574'), intro = $w('#text577');
  const businessPanel = $w('#repeater4'), state = {};
  const update = () => usrApplyLegacyLocationFix(dataset, heading, intro, businessPanel, state);
  return new Promise((resolve) => {
    dataset.onReady(() => {
      update();
      if (wixWindowFrontend.rendering.env === 'browser') {
        dataset.onCurrentIndexChanged(update);
        wixLocationFrontend.onChange(update);
      }
      resolve();
    });
  });
});

function usrPublicGraph(route, city) {
  const url = usrOrigin + route, cityId = url + '#service-area', serviceId = url + '#mobile-detailing';
  return {'@context':'https://schema.org','@graph':[
    {'@type':'WebPage','@id':url+'#webpage',url,name:city+' Service Area',about:{'@id':serviceId}},
    {'@type':'Service','@id':serviceId,name:route===usrCarolinaBeachRoute?'Boat and RV Detailing':'Mobile Detailing',serviceType:route===usrCarolinaBeachRoute?'Boat and RV Detailing':'Mobile Detailing',url,provider:{'@id':usrBusiness['@id']},areaServed:{'@id':cityId}},
    {'@type':usrLocationMetadata[route].placeType,'@id':cityId,name:city,containedInPlace:{'@type':'AdministrativeArea',name:usrLocationMetadata[route].region,containedInPlace:{'@type':'Country',name:'United States'}}},
    usrBusiness
  ]};
}
function usrTimeLabel(s) {
  const [hours, minutes] = s.split(':'); const h = Number(hours);
  return (h % 12 || 12) + (minutes === '00' ? '' : ':' + minutes) + (h < 12 ? ' a.m.' : ' p.m.');
}
function usrInfoText(inner) {
  return '<p style="font-size:15px;line-height:1.6em;text-align:right;"><span style="color:#ffffff;font-family:google-sans-flex,sans-serif;font-weight:500;">'+inner+'</span></p>';
}
function usrInfoLink(label, url) {
  return '<a href="'+url+'" target="_self" style="color:#ffffff;text-decoration:underline;">'+label+'</a>';
}
$w.onReady(function () {
  if (wixWindowFrontend.viewMode !== 'Preview') return;
  const dataset = $w('#dynamicDataset');
  const panel = $w('#repeater4'), initialInfo = new Map();
  function syncUsrInfo() {
    const route = usrCurrentCmsRoute(dataset);
    if (!route) return;
    const city = Object.prototype.hasOwnProperty.call(usrLocationProjection,route) && usrLocationProjection[route];
    if (!city) {
      panel.forEachItem(($item,item) => {if(initialInfo.has(item._id)) $item('#text569').html=initialInfo.get(item._id);});
      if (Array.isArray(usrBaselineStructuredData)) wixSeoFrontend.setStructuredData(usrBaselineStructuredData);
      return;
    }
    const model = usrPublicGraph(route,city);
    const area = model['@graph'][2], business = model['@graph'][3], address=business.address, hours=business.openingHoursSpecification[0], tel='tel:'+business.telephone;
    panel.forEachItem(($item,item) => {
      const field = $item('#text569');
      if (!initialInfo.has(item._id)) initialInfo.set(item._id, field.html);
      const old = initialInfo.get(item._id) || '';
      if (old.includes('provides mobile vehicle care in Cary')) field.html = usrInfoText(usrInfoLink(business.name, usrOrigin+'/about-us')+' · '+area.name+(area.name.includes(area.containedInPlace.name)?'':', '+area.containedInPlace.name)+' service area');
      else if (old.includes('335 Sherwee Dr')) field.html = usrInfoText(usrInfoLink(address.streetAddress+', '+address.addressLocality+', '+address.addressRegion+' '+address.postalCode, usrMapsUrl));
      else if (old.includes('436-0143')) field.html = usrInfoText(usrInfoLink('(919) 436-0143',tel));
      else if (old.includes('Monday-Friday') || old.includes('Call to Cofirm')) field.html = usrInfoText(usrTimeLabel(hours.opens)+'–'+usrTimeLabel(hours.closes)+' daily (Eastern)')+usrInfoText('Holidays: '+usrInfoLink('Call to confirm',tel));
      else if (old.includes('Google Business Profile')) field.html = usrInfoText(usrInfoLink('Google Business Profile',business.sameAs[0]));
    });
    if (Array.isArray(usrBaselineStructuredData)) wixSeoFrontend.setStructuredData(usrLocationMetadata[route].region==='North Carolina'?[...usrBaselineStructuredData,model]:usrBaselineStructuredData);
  }
  onUsrDatasetReady(dataset, syncUsrInfo);
});
// Candidate catalog rows drawn from the existing Google review; links independently verified.
// These are browse links, not address-level dispatch assertions.
const usrDraftServiceRows = [
  ['rv-camper','RV & Camper Detailing','/Services/rv-detailing','Explore RV & Camper Detailing'],
  ['boat-marine','Boat & Marine Detailing','/Services/boat-detailing','Explore Boat & Marine Detailing'],
  ['boat-ceramic','Boat Ceramic Coating','/Services/boat-ceramic-coating','Explore Boat Ceramic Coating'],
  ['camper-ceramic','Camper Ceramic Coating','/Services/camper-ceramic-coating','Explore Camper Ceramic Coating'],
  ['mold','Vehicle Mold Removal','/vehiclemoldremoval','Explore Vehicle Mold Removal'],
  ['tractor-trailer','Tractor Trailer / Truck Wash Detailing','/Services/truck-wash-detailing','Explore Tractor Trailer & Truck Detailing'],
  ['fleet','Fleet Detailing','/Services/fleet-detailing','Explore Fleet Detailing'],
  ['oil-change','Mobile Oil Change','/oil-change','Explore Mobile Oil Change']
].map(([id,title,path,action])=>({_id:'ptmd-extra-'+id,title,path,action}));
const usrCaryCatalogCopy = {
  "rv-camper": "Full interior cleaning and exterior wash and wax for recreational vehicles and campers, subject to vehicle size, parking access, and distance confirmation.",
  "boat-marine": "On-land interior and exterior boat cleaning and oxidation care, subject to vessel location, access, and scheduling confirmation.",
  "boat-ceramic": "Protective polymer coating for marine exterior surfaces to help guard against UV rays and water contaminants (confirm on-site vs. shop conditions prior to scheduling).",
  "camper-ceramic": "Protective exterior coating for campers and RVs to help guard against UV exposure, oxidation, and road grime (confirm vehicle size and site conditions prior to scheduling).",
  "mold": "Specialized interior treatment to address mold and mildew in vehicles, subject to condition review and scheduling confirmation.",
  "tractor-trailer": "Interior cabin detailing and exterior wash and wax for commercial trucks and tractor trailers, subject to vehicle size, lot access, and scheduling confirmation.",
  "fleet": "Recurring interior and exterior cleaning for commercial business vehicles, dealerships, trucks, and buses, subject to fleet size, location, and scheduling approval.",
  "oil-change": "Conventional and synthetic oil and filter service at your location or our Raleigh shop, subject to vehicle engine specifications and Cary mobile dispatch approval."
};
// Shared service-copy projection from PTMD USR v5 and reviewed Google AI follow-up.
// General descriptions are not local dispatch or booking approval.
const usrSharedCatalogCopy = {
  "rv-camper": "Detailing for RVs and campers, with options that depend on the size and condition of your vehicle.",
  "boat-marine": "Choose exterior detailing or include the interior to clean the areas you use most on board.",
  "boat-ceramic": "Add a protective ceramic coating to your boat’s finish for a glossier look beyond a routine wash.",
  "camper-ceramic": "A protective ceramic coating for your camper’s exterior that adds gloss and makes it easier to clean.",
  "mold": "Mold removal for affected vehicle interiors. The condition of your vehicle helps determine what work is needed.",
  "tractor-trailer": "Specialty cleaning for tractor-trailers and large trucks, with the scope based on the vehicle and the work needed.",
  "fleet": "Washing and detailing for business fleets, including regular cleaning for companies that manage multiple vehicles.",
  "oil-change": "Mobile oil changes are quoted based on your vehicle’s engine size and how much oil it needs."
};
function usrServiceRowDraft($item,item,route = usrCurrentCmsRoute($w('#dynamicDataset'))) {
  const row = item && usrDraftServiceRows.find(x=>x._id===item._id);
  if (!row) return false;
  const title = row.title.replace(/&/g,'&amp;');
  const action = row.action.replace(/&/g,'&amp;');
  const copy = route === usrCaryRoute ? usrCaryCatalogCopy : usrSharedCatalogCopy;
  const description = copy[row._id.slice('ptmd-extra-'.length)] || '';
  $item('#text576').html = '<p style="font-size:15px;line-height:1.55;color:#171717;font-weight:600;">'+title+'</p>';
  $item('#text575').html = '<p style="font-size:15px;line-height:1.55;color:#171717;text-align:right;">'+
    (description ? description + ' ' : '') + '<a href="'+PTMD_SITE+row.path+'" target="_self" style="font-weight:600;color:#171717;">'+action+' →</a></p>';
  return true;
}
$w.onReady(function () {
  if (wixWindowFrontend.viewMode !== 'Preview') return;
  const dataset = $w('#dynamicDataset'), list = $w('#repeater5');
  let original;
  function syncCatalogDraft() {
    const route = usrCurrentCmsRoute(dataset);
    if (!route || !Array.isArray(list.data)) return;
    if (!original) original = list.data.filter(x=>!String(x._id).startsWith('ptmd-extra-'));
    if (!original.length) return;
    // Browse the shared catalog on every exact CMS route; this does not assert dispatch eligibility.
    const next = [...original, ...usrDraftServiceRows];
    list.expand();
    if (list.data.map(x=>x._id).join('|')!==next.map(x=>x._id).join('|')) list.data = next;
    list.forEachItem(($item,item) => { if (String(item._id).startsWith('ptmd-extra-')) usrServiceRowDraft($item,item,route); });
  }
  onUsrDatasetReady(dataset,syncCatalogDraft);
});

// Location FAQ: use the current CMS item with the hosted accordion.
$w.onReady(function () {
  const dataset = $w('#dynamicDataset');
  const faq = $w('#html22');
  const base = 'https://smartforms-ptmd-frontend.pages.dev/location-faq/';
  let previous;
  onUsrDatasetReady(dataset, () => {
    const item = dataset.getCurrentItem();
    const route = item && item['link-regional-service-areas-title'];
    const match = typeof route === 'string' && route.match(/\/service-areas\/([^/?#]{1,140})\/?(?:[?#].*)?$/);
    let slug = '';
    try { if (match) slug = decodeURIComponent(match[1]).replace(/,/g, '').toLowerCase(); } catch (_) {}
    const next = /^[a-z0-9-]{1,120}$/.test(slug) ? base + '?location=' + encodeURIComponent(slug) : base;
    if (previous !== next) { faq.src = next; previous = next; }
  });
});
