import { LazyMotion, MotionConfig, type FeatureBundle } from 'framer-motion'
import type { ReactNode } from 'react'

// The animation engine arrives in its own file. The page shows and works
// before it lands; anything waiting to animate starts once it has.
let loading: Promise<FeatureBundle> | undefined
const features = () => (loading ??= import('./motion-features').then((r) => r.default))
// start fetching straight away in the browser, alongside the page's own script
if (typeof window !== 'undefined') void features()

/** Animation for a whole site, following the visitor's "reduce motion" setting. */
export function Motion({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={features} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  )
}
