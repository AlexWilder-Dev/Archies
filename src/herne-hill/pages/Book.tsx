import { BookView, type BookingConfig } from '../../shared/BookView'
import { BOOKING } from '../data/hours'
import { site } from '../data/site'
import { SERVICE_LABEL, SLOT_RULES } from '../lib/slots'

const CONFIG: BookingConfig = {
  venue: 'Archie’s Herne Hill',
  ground: 'g-board',
  lede: 'Brunch, lunch or dinner, in a few taps. Booking is recommended at weekends.',
  walkIn: 'No booking needed for the lounge and the outside tables: first come, first served. Dogs and families welcome.',
  rules: SLOT_RULES,
  serviceLabel: SERVICE_LABEL,
  maxOnlineParty: BOOKING.maxOnlineParty,
  address: site.address.oneLine,
  nearby: 'A minute from Herne Hill station',
  maps: site.maps,
  hireEmail: site.hireEmail,
  hireHref: '/private-hire/',
  bigParty: `For ${BOOKING.maxOnlineParty + 1} or more, let us look after you properly. Our private dining room seats up to 20, and the feasting menus are made for groups.`,
  dayTill: (h) => (h.late ? 'till 10' : 'till 4'),
  lateLegend: 'Late nights: open till 10pm, Wednesday to Saturday, with dinner from 5:30pm',
  chargeNote: 'A discretionary 12.5% service charge is added to the bill.',
  menuHref: (s) => (s === 'brunch' ? '/menu/brunch/' : s === 'lunch' ? '/menu/lunch/' : '/menu/dinner/'),
  refPrefix: 'AHH',
  uid: 'archies-herne-hill',
}

export function Book() {
  return <BookView c={CONFIG} />
}
