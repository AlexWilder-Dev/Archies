import { BookEmbed, type BookEmbedConfig } from '../../shared/BookEmbed'
import { SMALL } from '../data/facts'
import { BOOKING, HOURS_ROWS } from '../data/hours'
import { SERVICE_NOTE } from '../data/menu'
import { site } from '../data/site'

const CONFIG: BookEmbedConfig = {
  venue: 'Archie’s Herne Hill',
  ground: 'g-board',
  lede: 'Brunch, lunch or dinner. Booking is recommended at weekends.',
  walkIn: BOOKING.walkIn,
  bookings: site.bookings,
  email: site.email,
  hours: HOURS_ROWS,
  address: site.address.oneLine,
  nearby: site.nearby,
  maps: site.maps,
  hireHref: '/private-hire/',
  bigParty: `For ${BOOKING.maxOnlineParty + 1} or more, let us look after you properly: our private dining room seats up to ${SMALL.limits.seated}, and the feasting menus are made for groups.`,
  chargeNote: SERVICE_NOTE.split('. ')[0].replace(/\.?$/, '.'),
}

export function Book() {
  return <BookEmbed c={CONFIG} />
}
