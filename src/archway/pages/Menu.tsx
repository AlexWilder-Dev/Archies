import { useParams } from 'react-router-dom'
import { useLive, useNow } from '../../shared/clock'
import { MenuView, type Pin } from '../../shared/MenuView'
import { hasSpot } from '../../shared/spots'
import { spot } from '../data/spots'
import { partOfDay } from '../data/hours'
import { DIET_LINE, MENUS, SERVICE_NOTE } from '../data/menu'

const SERVED: Record<string, string> = Object.fromEntries(MENUS.map((m) => [m.id, m.served]))

// the prints pinned either side of each menu are editable photo spots (data/spots.ts)
const pinOf = (key: string): Pin => {
  const p = spot(key)
  return { name: p.name!, caption: p.caption }
}
const PINS: Record<string, [Pin, Pin]> = Object.fromEntries(
  MENUS.filter((m) => hasSpot('archway', `menu_${m.id}_left`)).map((m) => [m.id, [pinOf(`menu_${m.id}_left`), pinOf(`menu_${m.id}_right`)]]),
)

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
