import wixData from 'wix-data';
import wixLocation from 'wix-location';
// API Reference: https://www.wix.com/velo/reference/api-overview/introduction
// “Hello, World!” Example: https://learn-code.wix.com/en/article/hello-world

$w.onReady(function () {
    // Write your JavaScript here

    // To select an element by ID use: $w('#elementID')

    // Click 'Preview' to run your code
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
