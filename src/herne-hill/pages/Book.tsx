import { BookView, type BookingConfig } from '../../shared/BookView'
import { fmtTime } from '../../shared/time'
import { DINNER_DAYS_TEXT, DINNER_FROM, LATE_CLOSE, SMALL } from '../data/facts'
import { BOOKING, HOURS_ROWS } from '../data/hours'
import { SERVICE_NOTE } from '../data/menu'
import { site } from '../data/site'
import { SERVICE_LABEL, SLOT_RULES } from '../lib/slots'

const CONFIG: BookingConfig = {
  venue: 'Archie’s Herne Hill',
  ground: 'g-board',
  lede: 'Brunch, lunch or dinner, in a few taps. Booking is recommended at weekends.',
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
  bigParty: `For ${BOOKING.maxOnlineParty + 1} or more, let us look after you properly. Our private dining room seats up to ${SMALL.limits.seated}, and the feasting menus are made for groups.`,
  // "till 10" on the date strip
  dayTill: (h) => `till ${fmtTime(h.close).replace(/(am|pm)$/, '')}`,
  lateLegend: `Late nights: open till ${LATE_CLOSE}, ${DINNER_DAYS_TEXT}, with dinner from ${DINNER_FROM}`,
  chargeNote: SERVICE_NOTE.split('. ')[0].replace(/\.?$/, '.'),
  menuHref: (s) => (s === 'brunch' ? '/menu/brunch/' : s === 'lunch' ? '/menu/lunch/' : '/menu/dinner/'),
  refPrefix: 'AHH',
  uid: 'archies-herne-hill',
}

export function Book() {
  return <BookView c={CONFIG} />
}
