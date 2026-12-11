import wixLocation from 'wix-location-frontend';
import { bookingShop } from 'public/ptmd-booking-destination.js';

// Existing links across the site and in older embeds still land here.
$w.onReady(() => wixLocation.to(bookingShop));
