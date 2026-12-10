// Herne Hill's menus, from the content file: brunch, lunch, dinner, the
// feasting menus, drinks, dessert and kids, kept as printed.

import { findIn, type FeastMenu, type Menu, type MenuItem, type MenuSection, menuOf } from '../../shared/menu'
import { CONTENT } from './content'

export type { Diet, FeastMenu, Menu, MenuItem, MenuSection } from '../../shared/menu'
export { DIET_KEY, itemPrice } from '../../shared/menu'

export const SERVICE_NOTE = CONTENT.menus!.serviceNote
export const DIET_LINE = CONTENT.menus!.dietKey

export const FEASTS: FeastMenu[] = CONTENT.feasts ?? []

function feastSections(f: FeastMenu): MenuSection[] {
  const s: MenuSection[] = [
    { id: `${f.id}-start`, title: `${f.title} · ${f.price}`, note: 'To start', items: f.starters },
    { id: `${f.id}-mains`, note: 'To follow', items: f.mains, footer: [f.sidesLead, f.sides.join(' | ')] },
  ]
  if (f.dessert?.length) s.push({ id: `${f.id}-dessert`, note: 'To finish', items: f.dessert })
  return s
}

// the feasting tab holds the feasting menus
export const MENUS: Menu[] = CONTENT.menus!.list.map((m) => (m.feasts ? { ...m, sections: FEASTS.flatMap(feastSections) } : m))

export function findItem(id: string): MenuItem | undefined {
  return findIn(MENUS, id)
}

/** The menu page a dish is on, e.g. /menu/drinks/ for a cocktail: the board's own menu
    (`prefer`, e.g. /menu/dinner/) when the dish is on it, otherwise the first that has it. */
export function menuPathOf(id: string, prefer: string) {
  const own = MENUS.find((m) => `/menu/${m.id}/` === prefer)
  if (own && findIn([own], id)) return prefer
  const m = menuOf(MENUS, id)
  return m ? `/menu/${m}/` : prefer
}
