import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { londonNow, type LondonNow } from './time'

interface Clock {
  now: LondonNow
  /** false while prerendering and during the browser's first render, so both match */
  live: boolean
}

const Ctx = createContext<Clock | null>(null)

/** London time for the whole page, refreshed every half minute. */
export function ClockProvider({ children }: { children: ReactNode }) {
  const [now, setNow] = useState(() => londonNow())
  const [live, setLive] = useState(false)
  useEffect(() => {
    setNow(londonNow())
    setLive(true)
    const id = window.setInterval(() => setNow(londonNow()), 30_000)
    return () => window.clearInterval(id)
  }, [])
  return <Ctx.Provider value={{ now, live }}>{children}</Ctx.Provider>
}

/** Whether the page knows the visitor's own time yet. Anything that depends on it
    (open now, day or evening, today's date) waits for this, so the prerendered
    page and the browser's first render are identical and React can take the page
    over without redrawing it. */
export function useLive() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useLive outside ClockProvider')
  return v.live
}

export function useNow() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useNow outside ClockProvider')
  return v.now
}

/** The year for the footer: the build's until the page is live. */
export function useYear() {
  const live = useLive()
  const now = useNow()
  return live ? now.y : Number(BUILD_YEAR)
}

declare const __BUILD_DAY__: string | undefined
const BUILD_YEAR = (typeof __BUILD_DAY__ === 'string' ? __BUILD_DAY__ : new Date().toISOString()).slice(0, 4)
