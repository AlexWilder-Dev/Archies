import { useReducedMotion } from 'framer-motion'
import { useCallback, useEffect, useRef, type KeyboardEvent, type RefObject, useMemo } from 'react'

/** Arrow keys move through a group of radio buttons (or tabs) and choose the one they land on. */
/** 'smooth', or 'auto' for anyone who has asked their device for less motion */
export const smooth = (): ScrollBehavior => (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth')

/** Scrolls to a section of the page and moves the keyboard there too, so the next
    Tab carries on from it rather than from wherever focus was before. */
export function jumpTo(id: string) {
  const el = document.getElementById(id)
  if (!el) return
  el.scrollIntoView({ behavior: smooth(), block: 'start' })
  if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1')
  el.focus({ preventScroll: true })
}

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

/** Neon switching on: a short flicker, or a plain fade for people who've asked for less motion. */
export function useFlicker() {
  const reduce = useReducedMotion()
  return reduce
    ? { on: { opacity: 1 }, transition: { duration: 0.4 } }
    : { on: { opacity: [0, 0.9, 0.2, 1, 0.5, 1] }, transition: { duration: 1.4, times: [0, 0.1, 0.18, 0.3, 0.38, 1] } }
}

/**
 * One Tab stop per group of radio buttons: the chosen one, or the first
 * that can be chosen. Arrow keys (above) move within the group.
 */
export function useRoving(root: RefObject<HTMLElement | null>, again?: unknown) {
  useEffect(() => {
    const el = root.current
    if (!el) return
    const apply = () => {
      el.querySelectorAll('[role="radiogroup"]').forEach((g) => {
        const items = [...g.querySelectorAll<HTMLElement>('[role="radio"]')]
        const open = items.filter((i) => !i.matches(':disabled'))
        const on = open.find((i) => i.getAttribute('aria-checked') === 'true') ?? open[0]
        for (const i of items) {
          const t = i === on ? '0' : '-1'
          if (i.getAttribute('tabindex') !== t) i.setAttribute('tabindex', t)
        }
      })
    }
    apply()
    const watch = new MutationObserver(apply)
    watch.observe(el, { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-checked', 'disabled'] })
    return () => watch.disconnect()
  }, [root, again])
}

/**
 * After moving to another step of a form, focus goes to the new step's
 * heading, so screen readers announce it and Tab carries on from there.
 * `arm()` when moving; put `ref` (with tabIndex -1) on each step's heading.
 */
export function useStepFocus() {
  const armed = useRef(false)
  const arm = useCallback(() => {
    armed.current = true
  }, [])
  const ref = useCallback((el: HTMLElement | null) => {
    if (el && armed.current) {
      armed.current = false
      el.focus({ preventScroll: true })
    }
  }, [])
  // the same object every render, so effects can depend on it without running again
  return useMemo(() => ({ arm, ref }), [arm, ref])
}
