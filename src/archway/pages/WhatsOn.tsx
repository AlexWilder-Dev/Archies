import { WhatsOn as WhatsOnView, type WhatsOnConfig } from '../../shared/WhatsOn'
import { CONTENT } from '../data/content'
import { site } from '../data/site'

const CONFIG: WhatsOnConfig = {
  events: CONTENT.events,
  place: 'Archway',
  intro: 'Supper clubs, pop-ups and parties on Highgate Hill, soonest first.',
  // the chalkboard, as for the supper clubs on the private hire page
  ground: 'g-chalk',
  endGround: 'g-plaster',
  // the café after dark: for events without a photo of their own
  photos: ['aw-taco-night-candles', 'aw-window-at-night', 'aw-bartender-shaking', 'aw-spritzes-on-the-bar', 'aw-espresso-martini-yellow'],
  hire: { to: '/private-hire/', title: 'Host your own', text: 'The whole café for a party, or a supper club of your own once we close.', label: 'Private hire' },
  follow: { href: site.instagram, title: 'Hear about the next one', text: 'Dates go up on Instagram first.', label: `Follow ${site.instagramHandle}` },
}

export function WhatsOn() {
  return <WhatsOnView c={CONFIG} />
}
