import wixData from 'wix-data';

// Service Areas: use the existing CMS and the checked public area-page projection.
const paths = new Set(`angier-north-carolina apex-north-carolina benson-north-carolina burlington-north-carolina carrboro-north-carolina cary-north-carolina chapel-hill-north-carolina charlotte-north-carolina clayton-north-carolina coats-north-carolina concord-north-carolina creedmoor-north-carolina dunn-north-carolina durham-north-carolina durham-county-north-carolina fayetteville-north-carolina five-points-raleigh-north-carolina fuquay-varina-north-carolina garner-north-carolina goldsboro-north-carolina greensboro-north-carolina henderson-north-carolina hillsborough-north-carolina holly-springs-north-carolina johnson-county-north-carolina kenly-north-carolina knightdale-north-carolina lillington-north-carolina littleton-north-carolina mebane-north-carolina mecklenburg-county morrisville-north-carolina nashville-north-carolina northern-south-carolina- oxford-north-carolina pinehurst-north-carolina pittsboro-north-carolina raleigh-north-carolina rocky-mount-north-carolina roxboro-north-carolina sanford-north-carolina silver-city-north-carolina smithfield-north-carolina southern-pines-north-carolina southern-virginia- wake-county-north-carolina wake-forest-north-carolina warrenton-north-carolina west-end-north-carolina`.split(' '));
const field = 'link-regional-service-areas-title';
const prefix = '/service-areas/';
const domain = 'https://www.primetimemobiledetail.com';
const escapeText = text => String(text).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');

$w.onReady(async () => {
  const repeater = $w('#repeater4');
  const oldList = $w('#text368');
  await repeater.hide();
  try {
    const result = await wixData.query('RegionalServiceAreas').limit(100).find();
    const checked = new Map();
    for (const item of result.items) {
      const href = item[field];
      if (typeof href !== 'string' || !href.startsWith(prefix)) continue;
      const slug = href.slice(prefix.length);
      if (!paths.has(slug) || checked.has(slug)) continue;
      const sourceName = String(item.title || item.city || '').trim().replace(/\s+/g,' ');
      if (!sourceName) continue;
      const name = sourceName.replace(/,?\s+North Carolina$/i, '').replace(/^Five Points Raleigh$/i,'Five Points, Raleigh');
      const state = slug === 'northern-south-carolina-' ? 'South Carolina' : slug === 'southern-virginia-' ? 'Virginia' : 'North Carolina';
      checked.set(slug, { _id: item._id, name, state, href });
    }
    if (checked.size !== paths.size) throw new Error('Checked area links: ' + checked.size + '/' + paths.size);
    const rows = [...checked.values()].sort((a,b)=>a.name.localeCompare(b.name));
    const render = ($item, area) => {
      $item('#text570').html = '<p class="font_8" style="font-size:13px;font-weight:bold;color:#ffffff"><a style="color:#ffffff;text-decoration:none" href="' + domain + area.href + '">' + escapeText(area.name) + '  ›</a></p>';
      $item('#text569').html = '<p class="font_8" style="font-size:13px;color:#ffffff">' + escapeText(area.state) + '</p>';
    };
    repeater.onItemReady(render);
    repeater.data = rows;
    repeater.forEachItem(render);
    await repeater.show();
    if (typeof oldList?.collapse === 'function') {
      try { await oldList.collapse(); } catch (_) { /* Keep the working repeater visible. */ }
    }
  } catch (error) {
    console.warn('Service Areas list kept its existing links: ' + (error.message || error));
    await repeater.hide();
    if (typeof oldList?.expand === 'function') await oldList.expand();
  }
});