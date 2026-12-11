import { daysLabel, weekday, type SpaceContent } from '../../shared/content'
import type { EnquiryConfig, HireMenuOption, HireSpace } from '../../shared/Enquiry'
import type { PhotoName } from '../../shared/media'
import { photoName } from '../../shared/spots'
import { VENUE } from './content'
import { FEASTS } from './menu'

const HIRE = VENUE.hire

export type SpaceId = string

export interface Space extends HireSpace {
  blurb: string
  details: SpaceContent['details']
}

export const SPACES: Space[] = HIRE.spaces.map((s) => ({
  id: s.id,
  name: s.name,
  where: s.where,
  capacity: s.capacity,
  availability: s.availability,
  blurb: s.blurb,
  details: s.details,
  // a photo that hasn't been made yet shows the room upstairs
  photo: photoName(s.photo) ?? ('private-dining-room-mural' as PhotoName),
  sittings: s.sittings.map((x) => ({ id: x.id, label: x.label, days: x.days.map(weekday), daysLabel: daysLabel(x.days, true) })),
  limits: { seated: s.seated, ...(s.standing ? { standing: s.standing } : {}) },
}))

export const OCCASIONS = HIRE.occasions

// the feasting menus come first, priced per person for the estimate
export const MENU_INTEREST: HireMenuOption[] = [
  ...FEASTS.map((f) => ({ id: f.id, label: f.title, detail: f.dessert?.length ? `${f.price} · with dessert` : f.price, pp: f.pp })),
  ...HIRE.food.map((f) => ({ id: f.id, label: f.label, detail: f.detail, pp: 0 })),
]

const small = [...SPACES].sort((a, b) => a.limits.seated - b.limits.seated)
const [smaller, bigger] = [small[0], small[small.length - 1]]

export const ENQUIRY: EnquiryConfig = {
  venue: VENUE.name.replace("'", '’'),
  spaces: SPACES,
  occasions: OCCASIONS,
  menus: MENU_INTEREST,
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
  menusLink: FEASTS.length ? { href: '/menu/feasting/', text: 'See the feasting menus' } : undefined,
  // nearly full upstairs: suggest the whole building
  bigger:
    smaller && bigger && smaller !== bigger
      ? { from: smaller.id, to: bigger.id, at: smaller.limits.seated - 2, text: `for up to ${bigger.limits.seated} seated${bigger.limits.standing ? ` or ${bigger.limits.standing} standing` : ''}.` }
      : undefined,
}
