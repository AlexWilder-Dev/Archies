import { Link, useParams } from 'react-router-dom'
import { MenuView, type Pin } from '../../shared/MenuView'
import { FEASTS, MENUS, SERVICE_NOTE } from '../data/menu'
import { useMode } from '../lib/mode'

const SERVED: Record<string, string> = {
  brunch: 'Served from 9am, every day',
  'lunch-dinner': 'Served from 12pm & 5:30pm',
  feasting: 'Two sharing menus · £45pp and £55pp',
  drinks: 'Cocktails, wine, beer and coffee, all day',
}

/* prints pinned either side of the menu on wide screens */
const PINS: Record<string, [Pin, Pin]> = {
  brunch: [
    { name: 'eggs-green-red-salsa', caption: 'Eggs, green and red salsa' },
    { name: 'brunch-eggs-bloody-mary', caption: 'Eggs in the pan, and a Bloody Mary' },
  ],
  'lunch-dinner': [
    { name: 'choclitos-corn-ribs', caption: 'Choclitos 5' },
    { name: 'tacos-pickled-onion', caption: 'Tacos, with pickled onion' },
  ],
  feasting: [
    { name: 'sharing-plates-spread', caption: 'For the middle of the table' },
    { name: 'party-table-dahlias', caption: 'Set for a party' },
  ],
  drinks: [
    { name: 'cocktail-tajin-pineapple', caption: 'From the bar' },
    { name: 'banquette-candlelight', caption: 'After dark' },
  ],
}

export function Menu() {
  const { tab } = useParams()
  const { mode } = useMode()
  const fallback = mode === 'evening' ? 'lunch-dinner' : 'brunch'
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
      dietKey="v = vegetarian, vg = vegan, gf = gluten free, gf* = gluten free option available"
      bookHref={(id) => (id === 'brunch' ? '/book/?service=brunch' : id === 'lunch-dinner' ? '/book/?service=dinner' : '/book/')}
      hireHref="/private-hire/"
      feasts={{
        tab: 'feasting',
        menus: FEASTS,
        note: (
          <>
            <p>Both feasting menus are served in the private dining room upstairs and for hire of the whole building.</p>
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
