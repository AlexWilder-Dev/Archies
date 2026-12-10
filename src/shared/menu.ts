// The shape of a printed menu, shared by every Archie's.

export type Diet = 'v' | 'vg' | 'gf' | 'gf*' | 'v*'

export interface Price {
  label?: string
  price: string
}

export interface MenuItem {
  id: string
  name: string
  price?: string
  prices?: Price[]
  /** an italic line printed before the description, e.g. a cocktail's tasting note */
  note?: string
  desc?: string
  descItalic?: boolean
  diet?: Diet[]
  extras?: string[] // printed in italics below the description
}

export interface MenuSection {
  id: string
  title?: string
  note?: string
  columns?: string[] // e.g. 125ml / Bottle
  items: MenuItem[]
  footer?: string[]
}

export interface Menu {
  id: string
  title: string
  tab: string
  served: string
  intro?: string
  sections: MenuSection[]
  footnote?: string
  food: boolean
  /** this tab shows the feasting menus */
  feasts?: boolean
}

export interface FeastMenu {
  id: string
  /** printed above the title, e.g. the season */
  kicker?: string
  title: string
  price: string
  pp: number
  starters: MenuItem[]
  mains: MenuItem[]
  sidesLead: string
  sides: string[]
  dessert?: MenuItem[]
}

export const DIET_KEY: Record<Diet, string> = {
  v: 'vegetarian',
  vg: 'vegan',
  gf: 'gluten free',
  'gf*': 'gluten free option available',
  'v*': 'vegetarian option available',
}

export function findIn(menus: Menu[], id: string): MenuItem | undefined {
  for (const m of menus) for (const s of m.sections) for (const i of s.items) if (i.id === id) return i
  return undefined
}

/** The id of the menu a dish is on, e.g. "drinks" for a cocktail. */
export function menuOf(menus: Menu[], id: string): string | undefined {
  return menus.find((m) => m.sections.some((s) => s.items.some((i) => i.id === id)))?.id
}

export function itemPrice(i: MenuItem): string {
  if (i.price) return i.price
  if (i.prices) return i.prices.filter((p) => p.price).map((p) => (p.label ? `${p.label} – ${p.price}` : p.price)).join(' | ')
  return ''
}
