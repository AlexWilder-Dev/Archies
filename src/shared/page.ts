import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'

export interface PageMeta {
  path: string
  title: string
  description: string
  /** og image path under the site's public folder, defaults to the site's own */
  image?: string
  imageAlt?: string
  /** leave out of the sitemap */
  hidden?: boolean
  /** an old address: the page points search engines and browsers here instead */
  redirect?: string
}

export function normalise(path: string) {
  return path.endsWith('/') ? path : path + '/'
}

export function metaFor(pages: PageMeta[], path: string) {
  const p = normalise(path)
  return pages.find((m) => m.path === p) ?? pages[0]
}

function setMeta(selector: string, attr: string, value: string) {
  document.querySelector(selector)?.setAttribute(attr, value)
}

/** Title, description and canonical follow client-side navigation. */
export function usePageMeta(pages: PageMeta[], siteUrl: (sub: string) => string) {
  const { pathname } = useLocation()
  useEffect(() => {
    const m = metaFor(pages, pathname)
    const url = siteUrl(normalise(pathname))
    document.title = m.title
    setMeta('meta[name="description"]', 'content', m.description)
    setMeta('link[rel="canonical"]', 'href', url)
    setMeta('meta[property="og:title"]', 'content', m.title)
    setMeta('meta[property="og:description"]', 'content', m.description)
    setMeta('meta[property="og:url"]', 'content', url)
  }, [pathname, pages, siteUrl])
}

/** Back to the top on a new page; or to a section when a link asks for one.
    Focus follows, so keyboard and screen reader users start on the new page. */
export function useScrollManagement() {
  const loc = useLocation()
  const first = useRef(true)
  useEffect(() => {
    const st = loc.state as { scrollTo?: string; keepScroll?: boolean } | null
    if (st?.keepScroll) return
    if (!first.current) document.getElementById('main')?.focus({ preventScroll: true })
    first.current = false
    if (st?.scrollTo) {
      const id = st.scrollTo
      const t = window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 380)
      return () => window.clearTimeout(t)
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [loc.pathname, loc.key, loc.state])
}

/** Pages that share a first path segment (menu tabs) don't fade between each other. */
export function sectionKey(pathname: string) {
  return pathname.split('/').filter(Boolean)[0] ?? 'home'
}
