import { BookEmbed, type BookEmbedConfig } from '../../shared/BookEmbed'
import { SEATS } from '../data/facts'
import { BOOKING, HOURS_ROWS } from '../data/hours'
import { site } from '../data/site'

const CONFIG: BookEmbedConfig = {
  venue: 'Archie’s Archway',
  ground: 'g-board',
  lede: 'Breakfast, brunch or lunch on Highgate Hill.',
  walkIn: BOOKING.walkIn,
  bookings: site.bookings,
  email: site.email,
  hours: HOURS_ROWS,
  address: site.address.oneLine,
  nearby: site.nearby,
  maps: site.maps,
  hireHref: '/private-hire/',
  bigParty: `For ${BOOKING.maxOnlineParty + 1} or more, talk to us about the room: ${site.hireContact} looks after groups and private hire, up to ${SEATS}.`,
}

export function Book() {
  return <BookEmbed c={CONFIG} />
}
