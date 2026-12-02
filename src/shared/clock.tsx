import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { londonNow, type LondonNow } from './time'

const Ctx = createContext<LondonNow | null>(null)

/** London time for the whole page, refreshed every half minute. */
export function ClockProvider({ children }: { children: ReactNode }) {
  const [now, setNow] = useState(() => londonNow())
  useEffect(() => {
    const id = window.setInterval(() => setNow(londonNow()), 30_000)
    return () => window.clearInterval(id)
  }, [])
  return <Ctx.Provider value={now}>{children}</Ctx.Provider>
}

/** False while the page is prerendered at build time: anything that depends on
    the visitor's clock (open now, day or evening) waits for the browser. */
export function useLive() {
  return typeof window !== 'undefined'
}

export function useNow() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useNow outside ClockProvider')
  return v
}
