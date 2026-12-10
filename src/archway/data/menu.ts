// Archway's menus, from the content file (transcribed from archieslondon.co.uk)
import { findIn, type Menu, type MenuItem, menuOf } from '../../shared/menu'
import { CONTENT } from './content'

export const DIET_LINE = CONTENT.menus!.dietKey
export const SERVICE_NOTE = CONTENT.menus!.serviceNote

export const MENUS: Menu[] = CONTENT.menus!.list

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
