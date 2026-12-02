import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useLive, useNow } from '../../shared/clock'
import type { LondonNow } from '../../shared/time'
import { isEvening } from '../data/hours'

export type Mode = 'day' | 'evening'

interface ModeCtx {
  mode: Mode
  auto: Mode
  manual: boolean
  now: LondonNow
  toggle: () => void
  reset: () => void
}

const Ctx = createContext<ModeCtx | null>(null)
const KEY = 'archies-mode'

function readStored(): Mode | null {
  try {
    const v = sessionStorage.getItem(KEY)
    return v === 'day' || v === 'evening' ? v : null
  } catch {
    return null
  }
}

/** Day or evening at Herne Hill: set by London time, overridable for the visit. */
export function ModeProvider({ children }: { children: ReactNode }) {
  const now = useNow()
  const live = useLive()
  const [override, setOverride] = useState<Mode | null>(null)

  // a choice made earlier in the visit, read once the page is live
  useEffect(() => setOverride(readStored()), [])

  // prerendered pages, and the first render over them, are in the daytime state
  const auto: Mode = live && isEvening(now) ? 'evening' : 'day'
  const mode = override ?? auto

  useEffect(() => {
    const root = document.documentElement
    root.dataset.mode = mode
    const meta = document.querySelector('meta[name="theme-color"]')
    meta?.setAttribute('content', mode === 'evening' ? '#15100b' : '#3b4229')
  }, [mode])

  const toggle = useCallback(() => {
    const next: Mode = mode === 'day' ? 'evening' : 'day'
    const value = next === auto ? null : next
    setOverride(value)
    try {
      if (value) sessionStorage.setItem(KEY, value)
      else sessionStorage.removeItem(KEY)
    } catch {
      /* storage unavailable */
    }
  }, [mode, auto])

  const reset = useCallback(() => {
    setOverride(null)
    try {
      sessionStorage.removeItem(KEY)
    } catch {
      /* storage unavailable */
    }
  }, [])

  const value = useMemo(() => ({ mode, auto, manual: override !== null, now, toggle, reset }), [mode, auto, override, now, toggle, reset])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useMode() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useMode outside provider')
  return v
}
