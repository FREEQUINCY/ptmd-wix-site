import wixData from 'wix-data';
import wixLocation from 'wix-location-frontend';
import wixSite from 'wix-site-frontend';
import wixWindow from 'wix-window-frontend';
import { wireGalleryNavigation } from 'public/ptmd-gallery-nav.js';

$w.onReady(() => {
  if (wixWindow.rendering.env !== 'browser' ||
      !['Site', 'Preview'].includes(wixWindow.viewMode)) return;
  const path = '/' + wixLocation.path.join('/');
  if (path !== '/mobile-detailing-services') return;
  return wireGalleryNavigation($w, path, {
    getSiteStructure: () => wixSite.getSiteStructure(),
    getById: id => wixData.get('Services', id)
  });
});
