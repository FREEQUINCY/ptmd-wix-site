import { bookingShop } from 'public/ptmd-booking-destination';

const bookingButtons = ['#button39', '#button77', '#button80'];

$w.onReady(function () {
  bookingButtons.forEach((selector) => {
    const button = $w(selector);
    button.label = 'Book Online';
    button.link = bookingShop;
    button.target = '_blank';
  });
});
