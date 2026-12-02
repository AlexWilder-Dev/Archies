import { BookView, type BookingConfig } from '../../shared/BookView'
import { fmtTime } from '../../shared/time'
import { SEATS } from '../data/facts'
import { BOOKING, HOURS_ROWS, SERVICE_LABEL, SLOT_RULES } from '../data/hours'
import { site } from '../data/site'

const CONFIG: BookingConfig = {
  venue: 'Archie’s Archway',
  ground: 'g-board',
  lede: 'Breakfast, brunch or lunch on Highgate Hill, in a few taps.',
  walkIn: BOOKING.walkIn,
  rules: SLOT_RULES,
  serviceLabel: SERVICE_LABEL,
  maxOnlineParty: BOOKING.maxOnlineParty,
  address: site.address.oneLine,
  nearby: site.nearby,
  maps: site.maps,
  hireEmail: site.hireEmail,
  email: site.email,
  hours: HOURS_ROWS,
  hireHref: '/private-hire/',
  bigParty: `For ${BOOKING.maxOnlineParty + 1} or more, talk to us about the room: ${site.hireContact} looks after groups and private hire, up to ${SEATS}.`,
  dayTill: (h) => `till ${fmtTime(h.close).replace(/(am|pm)$/, '')}`,
  menuHref: (s) => (s === 'lunch' ? '/menu/lunch/' : '/menu/breakfast/'),
  refPrefix: 'AAW',
  uid: 'archies-archway',
}

export function Book() {
  return <BookView c={CONFIG} />
}
