// Archway's menus, from the content file (transcribed from archieslondon.co.uk)
import { findIn, type Menu, type MenuItem } from '../../shared/menu'
import { CONTENT } from './content'

export const DIET_LINE = CONTENT.menus!.dietKey
export const SERVICE_NOTE = CONTENT.menus!.serviceNote

export const MENUS: Menu[] = CONTENT.menus!.list

export function findItem(id: string): MenuItem | undefined {
  return findIn(MENUS, id)
}
