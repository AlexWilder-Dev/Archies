import { useParams } from 'react-router-dom'
import { useLive, useNow } from '../../shared/clock'
import { MenuView, type Pin } from '../../shared/MenuView'
import { partOfDay } from '../data/hours'
import { DIET_LINE, MENUS, SERVICE_NOTE } from '../data/menu'

const SERVED: Record<string, string> = Object.fromEntries(MENUS.map((m) => [m.id, m.served]))

const PINS: Record<string, [Pin, Pin]> = {
  breakfast: [
    { name: 'aw-huevos-rancheros', caption: 'Huevos rancheros' },
    { name: 'aw-french-toast-blackberry', caption: 'Crumble French toast' },
  ],
  lunch: [
    { name: 'aw-burger-yellow-wall', caption: 'Lunch' },
    { name: 'aw-steak-club-focaccia', caption: 'The steak club' },
  ],
  drinks: [
    { name: 'aw-spritzes-on-the-bar', caption: 'Spritzes on the bar' },
    { name: 'aw-matcha-latte', caption: 'A matcha latte' },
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
      serviceNote={SERVICE_NOTE}
      dietKey={DIET_LINE}
      bookHref={(id) => (id === 'lunch' ? '/book/?service=lunch' : '/book/?service=morning')}
      hireHref="/private-hire/"
    />
  )
}
