import type { KeyboardEvent } from 'react'

/** Arrow keys move through a group of radio buttons (or tabs) and choose the one they land on. */
export function arrowKeys(e: KeyboardEvent<HTMLElement>) {
  const keys: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }
  const step = keys[e.key]
  if (!step && e.key !== 'Home' && e.key !== 'End') return
  const items = [...e.currentTarget.querySelectorAll<HTMLElement>('[role="radio"]:not(:disabled), [role="tab"]:not(:disabled)')]
  const at = items.indexOf(document.activeElement as HTMLElement)
  if (at < 0 || !items.length) return
  e.preventDefault()
  const next = e.key === 'Home' ? 0 : e.key === 'End' ? items.length - 1 : (at + step + items.length) % items.length
  items[next].focus()
  items[next].click()
}
