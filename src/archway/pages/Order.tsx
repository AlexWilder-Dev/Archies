import { OrderView, type OrderConfig } from '../../shared/OrderView'
import { ORIGIN, siteUrl } from '../../shared/sites'
import { site } from '../data/site'

const CONFIG: OrderConfig = {
  venue: site.name,
  orders: site.orders,
  profile: siteUrl('archway', 'order/'),
  source: new URL(ORIGIN).host,
  ground: 'g-green',
  lede: 'Brunch, coffee and fresh juices from Highgate Hill, ready when you are.',
  pickupFrom: site.address.oneLine,
  nearby: site.nearby,
  maps: site.maps,
  phone: site.phone,
  tel: site.tel,
  menuHref: '/menu/',
  bookHref: '/book/',
  storageKey: 'archies-archway-order',
  // the page is already Highgate Hill's
  categoryTitle: (t) => t.replace(/\s*\(Highgate Hill\)\s*$/i, ''),
}

export function Order() {
  return <OrderView c={CONFIG} />
}
