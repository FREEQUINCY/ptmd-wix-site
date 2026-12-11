// One Wix-owned destination for bookable services. Keep the public /book-online
// page as a stable entry point for older links and external embeds.
export const bookingShop = 'https://app.urable.com/virtual-shop/xITi5fJimggACyIaTWXf';
export const bookingActionHost = 'https://ptmd-booking-actions.ryandennie.workers.dev';
export const bookingHeroRelease = bookingActionHost + '/hero-booking-buttons/';

const categories = Object.freeze({
  '/services/mobile-detailing-summary': 'fTB5iOUolqSqpD2L5gkD',
  '/services/car-detailing': 'fTB5iOUolqSqpD2L5gkD',
  '/tesla-safe-signature-detail': 'Eyx8XVYozDZrG3ID2dEq',
  '/ceramic-coating-nc': 'V0Yu9GWMMjEOXJGku6p8',
  '/services/ceramic-coating-summary': 'V0Yu9GWMMjEOXJGku6p8',
  '/vehiclemoldremoval': 'N9DEVBqg9IEOFWdfRw5R',
  '/oil-change': 'jdYqQj1qerRsssXFinaJ'
});

export function bookingDestination(route) {
  const category = categories[String(route || '').toLowerCase()];
  return category ? `${bookingShop}/${category}` : bookingShop;
}
