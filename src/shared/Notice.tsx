import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useLive, useNow } from './clock'
import { BUILD_DAY, inWindow, type Announcement } from './content'

const KEY = 'archies-notice'
// layout effects only run in the browser
const useBrowserLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

/** A strip along the top of every page, set in the CMS (e.g. Christmas hours). */
export function Notice({ notice }: { notice?: Announcement | null }) {
  const now = useNow()
  const live = useLive()
  const today = live ? now.key : BUILD_DAY
  const [hidden, setHidden] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  // dismissed for this visit
  useEffect(() => {
    try {
      if (notice && sessionStorage.getItem(KEY) === notice.text) setHidden(true)
    } catch {
      /* storage unavailable */
    }
  }, [notice])

  const show = !!notice?.text && !hidden && inWindow(notice, today)

  // the bar grows by the strip's height, so pages start below both
  useBrowserLayoutEffect(() => {
    const root = document.documentElement
    if (!show || !ref.current) {
      root.style.removeProperty('--notice-h')
      return
    }
    const el = ref.current
    const set = () => root.style.setProperty('--notice-h', `${el.offsetHeight}px`)
    set()
    const ro = new ResizeObserver(set)
    ro.observe(el)
    return () => {
      ro.disconnect()
      root.style.removeProperty('--notice-h')
    }
  }, [show])

  if (!show || !notice) return null
  const internal = notice.link?.startsWith('/')
  return (
    <div className="notice" ref={ref} role="region" aria-label="Announcement">
      <p className="notice__text">
        {notice.text}
        {notice.link && (
          <>
            {' '}
            {internal ? (
              <Link to={notice.link} className="notice__link">
                {notice.linkText || 'More'}
              </Link>
            ) : (
              <a href={notice.link} className="notice__link" target="_blank" rel="noreferrer">
                {notice.linkText || 'More'}
              </a>
            )}
          </>
        )}
      </p>
      <button
        type="button"
        className="notice__close"
        aria-label="Dismiss the announcement"
        onClick={() => {
          setHidden(true)
          // the notice goes, and the keyboard carries on from the start of the page
          requestAnimationFrame(() => document.querySelector<HTMLElement>('.top__brand')?.focus())
          try {
            sessionStorage.setItem(KEY, notice.text)
          } catch {
            /* storage unavailable */
          }
        }}
      >
        <span aria-hidden="true">×</span>
      </button>
    </div>
  )
}
