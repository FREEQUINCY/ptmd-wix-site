import { fetch } from 'wix-fetch';
import wixWindowFrontend from 'wix-window-frontend';

$w.onReady(async () => {
  if (wixWindowFrontend.rendering.env !== 'browser') return;

  try {
    const response = await fetch(
      'https://smartforms-ptmd-frontend.pages.dev/api/location'
    );
    if (!response.ok) return;

    const { city, insideServiceArea } = await response.json();
    if (insideServiceArea !== true || typeof city !== 'string') return;

    const name = city.replace(/[^A-Za-z .'-]/g, '').trim();
    if (name && name.toUpperCase() !== 'RALEIGH') {
      $w('#text555').text = `TRUSTED BY YOUR NEIGHBORS IN ${name.toUpperCase()}`;
    }
  } catch {
    // Keep the Raleigh heading already set in Wix.
  }
});