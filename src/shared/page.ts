import { useEffect, useRef, useCallback } from 'react'
import { useLocation } from 'react-router-dom'
import { jumpTo } from './a11y'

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
  /** the same content lives at another address (e.g. /menu/ shows /menu/brunch/): search engines are pointed there */
  canonical?: string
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
    const url = siteUrl(m.canonical ?? normalise(pathname))
    document.title = m.title
    setMeta('meta[name="description"]', 'content', m.description)
    setMeta('link[rel="canonical"]', 'href', url)
    setMeta('meta[property="og:title"]', 'content', m.title)
    setMeta('meta[property="og:description"]', 'content', m.description)
    setMeta('meta[property="og:url"]', 'content', url)
  }, [pathname, pages, siteUrl])
}

/** Moves the keyboard (and screen readers) to the page's main content. */
export function focusMain() {
  document.getElementById('main')?.focus({ preventScroll: true })
}

/** For a <main> that's replaced when the section changes: the keyboard starts on the
    new one as it arrives (not on first load, when the visitor hasn't moved yet). */
export function useMainRef() {
  const ready = useRef(false)
  useEffect(() => {
    ready.current = true
  }, [])
  return useCallback((el: HTMLElement | null) => {
    if (el && ready.current) el.focus({ preventScroll: true })
  }, [])
}

/** Back to the top on a new page; or to a section when a link asks for one.
    Focus follows, so keyboard and screen reader users start on the new page. */
export function useScrollManagement() {
  const loc = useLocation()
  const first = useRef(true)
  useEffect(() => {
    const st = loc.state as { scrollTo?: string; keepScroll?: boolean } | null
    if (st?.keepScroll) return
    if (first.current) {
      first.current = false
      // the first load stays where the browser put it: a #link, a reload, a search result's highlight
      if (!st?.scrollTo) return
    } else focusMain()
    const id = st?.scrollTo ?? (loc.hash ? decodeURIComponent(loc.hash.slice(1)) : '')
    if (id) {
      const t = window.setTimeout(() => jumpTo(id), 380)
      return () => window.clearTimeout(t)
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [loc.pathname, loc.key, loc.state, loc.hash])
}

/** Pages that share a first path segment (menu tabs) don't fade between each other. */
export function sectionKey(pathname: string) {
  return pathname.split('/').filter(Boolean)[0] ?? 'home'
}
