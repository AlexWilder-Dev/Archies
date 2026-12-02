import { Link, Navigate, useParams } from 'react-router-dom'
import { useLive } from '../../shared/clock'
import { MenuView, type Pin } from '../../shared/MenuView'
import { FEAST_PRICES } from '../data/facts'
import { SERVICE } from '../data/hours'
import { DIET_LINE, FEASTS, MENUS, SERVICE_NOTE } from '../data/menu'
import { useMode } from '../lib/mode'

// the feasting tab gives both prices beside where they're served
const SERVED: Record<string, string> = Object.fromEntries(MENUS.map((m) => [m.id, m.feasts ? `${m.served} · ${FEAST_PRICES}` : m.served]))

/* prints pinned either side of the menu on wide screens */
const PINS: Record<string, [Pin, Pin]> = {
  brunch: [
    { name: 'eggs-green-red-salsa', caption: 'Eggs, green and red salsa' },
    { name: 'brunch-eggs-bloody-mary', caption: 'Eggs in the pan, and a Bloody Mary' },
  ],
  lunch: [
    { name: 'choclitos-corn-ribs', caption: 'Choclitos, fried corn ribs' },
    { name: 'tacos-pickled-onion', caption: 'Tacos, with pickled onion' },
  ],
  dinner: [
    { name: 'steak-over-flames', caption: 'From the grill' },
    { name: 'banquette-candlelight', caption: 'After dark' },
  ],
  feasting: [
    { name: 'sharing-plates-spread', caption: 'For the middle of the table' },
    { name: 'party-table-dahlias', caption: 'Set for a party' },
  ],
  drinks: [
    { name: 'cocktail-tajin-pineapple', caption: 'From the bar' },
    { name: 'banquette-candlelight', caption: 'After dark' },
  ],
  dessert: [
    { name: 'arched-roof-dining-room', caption: 'Downstairs, under the arched roof' },
    { name: 'banquette-candlelight', caption: 'After dark' },
  ],
  kids: [
    { name: 'fascia-awning', caption: '319–321 Railton Rd' },
    { name: 'eggs-green-red-salsa', caption: 'Morning' },
  ],
}

export function Menu() {
  const { tab } = useParams()
  const { mode, now } = useMode()
  const live = useLive()
  // the lunch and dinner menu used to be one page: the prerendered page sends
  // browsers on with a meta refresh; in the app, the router does it
  if (tab === 'lunch-dinner') return live ? <Navigate to="/menu/dinner/" replace /> : null
  const fallback = mode === 'evening' ? 'dinner' : live && now.mins >= SERVICE.lunchFrom ? 'lunch' : 'brunch'
  const active = MENUS.find((m) => m.id === tab) ?? MENUS.find((m) => m.id === fallback)!
  return (
    <MenuView
      venue="Archie’s Herne Hill"
      menus={MENUS}
      active={active}
      tabHref={(id) => `/menu/${id}/`}
      ground={mode === 'evening' ? 'g-night' : 'g-feast'}
      served={SERVED}
      pins={PINS}
      serviceNote={SERVICE_NOTE}
      dietKey={DIET_LINE}
      bookHref={(id) => (id === 'brunch' ? '/book/?service=brunch' : id === 'lunch' ? '/book/?service=lunch' : id === 'dinner' ? '/book/?service=dinner' : '/book/')}
      hireHref="/private-hire/"
      feasts={{
        tab: 'feasting',
        menus: FEASTS,
        note: (
          <>
            <p>Both feasting menus are available in the private dining room upstairs and for hire of the whole building.</p>
            <div className="actions">
              <Link to="/private-hire/" state={{ scrollTo: 'enquire' }} className="btn btn--ink">
                Plan a party
              </Link>
              <Link to="/book/" className="link">
                Book a table
              </Link>
            </div>
          </>
        ),
      }}
    />
  )
}
