import { useParams } from 'react-router-dom'
import { useLive, useNow } from '../../shared/clock'
import { MenuView, type Pin } from '../../shared/MenuView'
import { partOfDay } from '../data/hours'
import { DIET_LINE, MENUS } from '../data/menu'

const SERVED: Record<string, string> = {
  breakfast: '‘Til 3pm daily · all day brunch',
  lunch: 'From twelve o’clock',
  drinks: 'Coffee, juice, cocktails, beer and wine',
}

const PINS: Record<string, [Pin, Pin]> = {
  breakfast: [
    { name: 'aw-brunch-for-two-tea', caption: 'Brunch for two' },
    { name: 'aw-brunch-table-bloody-mary', caption: 'With a Bloody Mary' },
  ],
  lunch: [
    { name: 'aw-burger-yellow-wall', caption: 'Lunch' },
    { name: 'aw-salad-crispy-shallots', caption: 'A salad with crispy shallots' },
  ],
  drinks: [
    { name: 'aw-spritzes-on-the-bar', caption: 'Spritzes on the bar' },
    { name: 'aw-pink-drink-green-sill', caption: 'By the window' },
  ],
}

export function Menu() {
  const { tab } = useParams()
  const now = useNow()
  const fallback = useLive() && partOfDay(now) === 'lunch' ? 'lunch' : 'breakfast'
  const active = MENUS.find((m) => m.id === tab) ?? MENUS.find((m) => m.id === fallback)!
  return (
    <MenuView
      venue="Archie’s Archway"
      menus={MENUS}
      active={active}
      tabHref={(id) => `/menu/${id}/`}
      ground="g-green"
      served={SERVED}
      pins={PINS}
      serviceNote=""
      dietKey={DIET_LINE}
      bookHref={(id) => (id === 'lunch' ? '/book/?service=lunch' : '/book/?service=morning')}
      hireHref="/private-hire/"
    />
  )
}
