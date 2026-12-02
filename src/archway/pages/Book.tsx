import { BookView, type BookingConfig } from '../../shared/BookView'
import { BOOKING, SERVICE_LABEL, SLOT_RULES } from '../data/hours'
import { site } from '../data/site'

const CONFIG: BookingConfig = {
  venue: 'Archie’s Archway',
  ground: 'g-board',
  lede: 'Breakfast, brunch or lunch on Highgate Hill, in a few taps.',
  rules: SLOT_RULES,
  serviceLabel: SERVICE_LABEL,
  maxOnlineParty: BOOKING.maxOnlineParty,
  address: site.address.oneLine,
  nearby: 'A few minutes from Archway station',
  maps: site.maps,
  hireEmail: site.hireEmail,
  hireHref: '/private-hire/',
  bigParty: `For ${BOOKING.maxOnlineParty + 1} or more, talk to us about the room: Josh looks after groups and private hire, up to 35 seated or 60 standing.`,
  dayTill: () => 'till 4',
  menuHref: (s) => (s === 'lunch' ? '/menu/lunch/' : '/menu/breakfast/'),
  refPrefix: 'AAW',
  uid: 'archies-archway',
}

export function Book() {
  return <BookView c={CONFIG} />
}
