import type { EnquiryConfig, HireSpace } from '../../shared/Enquiry'
import type { Weekday } from '../../shared/time'
import { site } from './site'

const EVERY_DAY: Weekday[] = [1, 2, 3, 4, 5, 6, 0]

// From the hire page of archieslondon.co.uk
export const ROOM: HireSpace = {
  id: 'restaurant',
  name: 'The whole restaurant',
  where: '36 Highgate Hill',
  capacity: 'Up to 35 seated for dinner, or 60 standing for drinks',
  availability: 'Monday to Sunday',
  photo: 'aw-window-at-night',
  sittings: [
    { id: 'daytime', label: 'Daytime', days: EVERY_DAY, daysLabel: 'Mon–Sun' },
    { id: 'evening', label: 'Evening', days: EVERY_DAY, daysLabel: 'Mon–Sun' },
  ],
  limits: { seated: 35, standing: 60 },
}

export const FACTS: [string, string][] = [
  ['Guests', 'Up to 35 seated for dinner, or 60 standing for drinks'],
  ['When', 'Monday to Sunday'],
  ['Included', 'A separate cocktail bar, a commercial kitchen and a music system'],
  ['Pricing', 'A minimum spend for exclusive hire, which varies by the day of the week'],
]

export const OCCASIONS = ['Wedding', 'Birthday', 'Supper club', 'Office Christmas dinner', 'Get-together with friends', 'Something else'] as const

export const ENQUIRY: EnquiryConfig = {
  venue: 'Archie’s Archway',
  spaces: [ROOM],
  occasions: OCCASIONS,
  menus: [
    { id: 'dinner', label: 'A sit-down dinner', detail: 'Up to 35 seated', pp: 0 },
    { id: 'drinks', label: 'Drinks and a party', detail: 'Up to 60 standing, with the cocktail bar', pp: 0 },
    { id: 'brunch', label: 'Brunch', detail: 'From the brunch menu', pp: 0 },
    { id: 'supper-club', label: 'A supper club', detail: 'A set menu for the night', pp: 0 },
    { id: 'unsure', label: 'Not sure yet', detail: 'Talk me through it', pp: 0 },
  ],
  menuFits: (id, _space, sitting) => (id === 'brunch' ? sitting === 'daytime' : true),
  hireEmail: site.hireEmail,
  contact: 'Josh',
  spaceHint: '',
  menuTitle: 'What sort of party?',
  menuHint: 'Josh will come back with menus, and the minimum spend for your day.',
  menusLink: { href: '/menu/', text: 'See the menus' },
  startGuests: 20,
}
