import { OrderView, type OrderConfig } from '../../shared/OrderView'
import { ORIGIN, sitePath, siteUrl } from '../../shared/sites'
import { site } from '../data/site'

const CONFIG: OrderConfig = {
  venue: site.name,
  orders: site.orders,
  profile: siteUrl('herne-hill', 'order/'),
  source: new URL(ORIGIN).host,
  // the shopfront's green board, as on the booking page (night colours after dark)
  ground: 'g-board',
  lede: 'Brunch, tacos, coffee and cocktails from Railton Road, made when you order and ready to collect.',
  pickupFrom: site.address.oneLine,
  nearby: site.nearby,
  maps: site.maps,
  email: site.email,
  menuHref: '/menu/',
  bookHref: '/book/',
  // dish photos, read from Storekit at each build
  photos: sitePath('hub', 'storekit/herne-hill.json'),
  hours: sitePath('hub', 'storekit/herne-hill-hours.json'),
  storageKey: 'archies-herne-hill-order',
  // Herne Hill takes orders while it's open, to collect as soon as they're ready
  asap: true,
  // the page is already Herne Hill's, and headings here are in sentence case
  categoryTitle: (t) => {
    const s = t.replace(/\s*-\s*Herne Hill\s*$/i, '').replace(/^Rose\b/i, 'Rosé')
    return s.charAt(0) + s.slice(1).toLowerCase()
  },
  // "(HH)" marks Herne Hill's dishes on the till
  itemTitle: (n) => n.replace(/\s*\(HH\)\s*$/i, ''),
  // food first, then drinks
  categoryOrder: [/^brunch/i, /lunch|dinner/i, /^kids/i, /dessert/i, /^hot drinks/i, /^iced/i, /soft|juice/i, /cocktail/i, /beer/i, /sparkling/i, /^white/i, /^ros/i, /^red/i],
}

export function Order() {
  return <OrderView c={CONFIG} />
}
