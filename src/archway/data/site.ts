import { siteUrl } from '../../shared/sites'

export const SITE_URL = siteUrl('archway')

// From archieslondon.co.uk and the photographs of the shopfront.
export const site = {
  name: "Archie's Archway",
  address: {
    line1: '36 Highgate Hill',
    town: 'London',
    postcode: 'N19 5NL',
    oneLine: '36 Highgate Hill, London N19 5NL',
  },
  corner: 'Waterlow Road',
  phone: '0203 601 3830',
  tel: '+442036013830',
  email: 'hello@archieslondon.co.uk',
  hireEmail: 'josh@archieslondon.co.uk',
  instagram: 'https://www.instagram.com/archiesldn/',
  instagramHandle: '@archiesldn',
  facebook: 'https://www.facebook.com/ArchiesArchway/',
  giftCards: 'https://app.squareup.com/gift/MLYENFKC28F78/order',
  orders: 'https://order.storekit.com/archie-s/menu',
  maps: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent("Archie's 36 Highgate Hill London N19 5NL"),
  // their own words, from the home page
  doings: ['Drink coffee', 'Eat brunch', 'Meet your friends', 'Read a book', 'Get some work done'],
} as const
