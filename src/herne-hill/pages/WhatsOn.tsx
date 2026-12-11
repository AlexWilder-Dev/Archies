import { WhatsOn as WhatsOnView, type WhatsOnConfig } from '../../shared/WhatsOn'
import { CONTENT } from '../data/content'
import { site } from '../data/site'
import { useMode } from '../lib/mode'

const CONFIG: Omit<WhatsOnConfig, 'ground'> = {
  events: CONTENT.events,
  place: 'Herne Hill',
  intro: 'Supper clubs, parties and nights out at Archie’s on Railton Road, soonest first.',
  endGround: 'g-wall',
  // the room by candlelight, a drink, a party table: for events without a photo of their own
  photos: ['banquette-candlelight', 'cocktail-tajin-pineapple', 'party-table-dahlias', 'sharing-plates-spread'],
  hire: { to: '/private-hire/', title: 'A party of your own', text: 'Birthdays, weddings and work dos, in the private dining room upstairs or across the whole building.', label: 'Private hire' },
  follow: { href: site.instagram, title: 'Hear about the next one', text: 'New dates go up on Instagram.', label: `Follow ${site.instagramHandle}` },
}

export function WhatsOn() {
  const { mode } = useMode()
  return <WhatsOnView c={{ ...CONFIG, ground: mode === 'evening' ? 'g-night' : 'g-cream' }} />
}
