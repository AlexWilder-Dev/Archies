import { daysLabel, weekday } from '../../shared/content'
import type { EnquiryConfig, HireSpace } from '../../shared/Enquiry'
import type { PhotoName } from '../../shared/media'
import { photoName } from '../../shared/spots'
import { VENUE } from './content'

const HIRE = VENUE.hire
const s = HIRE.spaces[0]

export const ROOM: HireSpace = {
  id: s.id,
  name: s.name,
  where: s.where,
  capacity: s.capacity,
  availability: s.availability,
  // a photo that hasn't been made yet shows the dining room
  photo: photoName(s.photo) ?? ('aw-dining-room-hanging-plants' as PhotoName),
  sittings: s.sittings.map((x) => ({ id: x.id, label: x.label, days: x.days.map(weekday), daysLabel: daysLabel(x.days, true) })),
  limits: { seated: s.seated, ...(s.standing ? { standing: s.standing } : {}) },
}

export const ROOM_BLURB = s.blurb
export const FACTS: [string, string][] = s.details.map((d) => [d.label, d.value])
export const OCCASIONS = HIRE.occasions

export const ENQUIRY: EnquiryConfig = {
  venue: VENUE.name.replace("'", '’'),
  spaces: [ROOM],
  occasions: OCCASIONS,
  menus: HIRE.food.map((f) => ({ id: f.id, label: f.label, detail: f.detail, pp: 0 })),
  menuFits: (id, space, sitting) => {
    const f = HIRE.food.find((x) => x.id === id)
    if (!f) return true
    if (f.spaces?.length && !f.spaces.includes(space ?? '')) return false
    if (f.sittings?.length && !f.sittings.includes(sitting ?? '')) return false
    return true
  },
  hireEmail: HIRE.email,
  subject: HIRE.subject,
  contact: HIRE.contact,
  spaceHint: HIRE.spaceHint,
  menuTitle: HIRE.foodTitle,
  menuHint: HIRE.foodHint,
  menusLink: { href: '/menu/', text: 'See the menus' },
  startGuests: Math.min(20, s.seated),
}
