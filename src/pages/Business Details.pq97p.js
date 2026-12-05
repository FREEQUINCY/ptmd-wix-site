// Velo API Reference: https://www.wix.com/velo/reference/api-overview/introduction

$w.onReady(function () {

	// Write your Javascript code here using the Velo framework API

	// Print hello world:
	// console.log("Hello world!");

	// Call functions on page elements, e.g.:
	// $w("#button1").label = "Click me!";

	// Click "Run", or Preview your site, to execute your code

});

// Reviewed PTMD USR business facts. Preview only until Ryan releases the site.
import wixWindowFrontend from 'wix-window-frontend';
import wixSeoFrontend from 'wix-seo-frontend';
const ptmdBase = 'https://www.primetimemobiledetail.com';
const ptmdFacts = Object.freeze({name:'Prime Time Mobile Detailing', phone:'+19194360143', street:'335 Sherwee Dr, Suite 101', city:'Raleigh', region:'NC', zip:'27603', hours:'Daily, 7:00 a.m. to 7:00 p.m. Eastern', profile:'https://www.google.com/maps/place/?q=place_id:ChIJQdQbun1frIkRd4Iys5zPXJw'});
const ptmdExistingMarkup = wixSeoFrontend.structuredData;
$w.onReady(async function () {
  if (wixWindowFrontend.viewMode !== 'Preview') return;
  const telephone = 'tel:'+ptmdFacts.phone;
  function bindFacts() {
    const panel = $w('#repeater1');
    panel.forEachItem(($item, item) => {
      const field = $item('#text226');
      if (item._id === 'item-0f5bb59e-9aa6-4bbe-a8e1-5a6fff8c14bb') {
        field.html = '<p style="font-size:15px;line-height:1.55;"><a href="'+telephone+'">(919) 436-0143</a></p>';
      } else if (item._id === 'item-0d0bb319-f501-4aed-bfbe-b45fac7cb40d') {
        field.html = '<p style="font-size:15px;line-height:1.55;">'+ptmdFacts.hours+'</p>';
      } else if (item._id === 'item-mqqmy002') {
        field.html = '<p style="font-size:15px;line-height:1.55;">North Carolina · Southern Virginia · Northern South Carolina<br><a href="'+ptmdBase+'/our-locations">Check service areas ›</a></p>';
      } else if (item._id === 'item-146aa273-2fcc-4011-9783-5cc4578c80de') {
        field.html = '<p style="font-size:15px;line-height:1.55;"><a href="'+ptmdBase+'/contact-us">Contact Prime Time ›</a></p>';
      } else if (item._id === 'item-6fe07782-a5d3-47e4-860f-cf6505174541') {
        field.html = '<p style="font-size:15px;line-height:1.55;">Not listed here.</p>';
      }
    });
  }
  bindFacts();
  setTimeout(bindFacts, 350);
  const identity=ptmdBase+'/#business';
  const days=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
  const facts={'@context':'https://schema.org','@type':'LocalBusiness','@id':identity,name:ptmdFacts.name,url:ptmdBase+'/',telephone:ptmdFacts.phone,address:{'@type':'PostalAddress',streetAddress:ptmdFacts.street,addressLocality:ptmdFacts.city,addressRegion:ptmdFacts.region,postalCode:ptmdFacts.zip,addressCountry:'US'},openingHoursSpecification:[{'@type':'OpeningHoursSpecification',dayOfWeek:days.map(d=>'https://schema.org/'+d),opens:'07:00',closes:'19:00'}],sameAs:[ptmdFacts.profile]};
  const base=await ptmdExistingMarkup;
  if (Array.isArray(base) && !base.some(x=>x && (x['@id']===identity || (x['@graph']||[]).some(y=>y && y['@id']===identity)))) {
    wixSeoFrontend.setStructuredData([...base,facts]);
  }
});
