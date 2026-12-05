// The code in this file will load on every page of your site

$w.onReady(function () {
	// Write your code here
});

// PTMD_EMBED_INVENTORY_PREVIEW_V1
import ptmdInventoryWindow from 'wix-window-frontend';
import ptmdInventoryLocation from 'wix-location-frontend';

$w.onReady(() => {
  if (ptmdInventoryWindow.viewMode !== 'Preview') return;
  const page = '/' + ptmdInventoryLocation.path.join('/');
  const rows = $w('HtmlComponent').map((frame, i) => {
    const raw = typeof frame.src === 'string' ? frame.src : '';
    const src = raw.startsWith('https://') ? raw.split('?')[0].split('#')[0] : null;
    const slot = frame.id;
    const nonce = String(Date.now()) + '.' + i;
    if (src && src.startsWith('https://smartforms-ptmd-frontend.pages.dev/')) {
      frame.onMessage(({data}) => {
        if (data?.type !== 'ptmd.embed.version.v1' || data.nonce !== nonce ||
          typeof data.embed !== 'string' || !/^sha256:[0-9a-f]{64}$/.test(data.version)) return;
        console.log('[PTMD embed version]', JSON.stringify({page, slot, src, embed:data.embed, version:data.version}));
      });
      frame.postMessage({type:'ptmd.embed.probe.v1', nonce});
    }
    return {slot, src, status:'configured-not-yet-verified'};
  });
  console.log('[PTMD embed inventory]', JSON.stringify({page, rows}));
});
