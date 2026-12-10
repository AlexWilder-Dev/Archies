/** The day the pages were built, in London: what prerendered pages, and the browser's
    first render (which has to match them), treat as today. The prerender writes it on
    <html data-build-day>, so it isn't baked into the scripts, and their file names stay
    the same from one daily build to the next. Once a page is live it uses the visitor's
    own date. BUILD_DAY=2026-12-24 builds as if it were that day. */
const fromPage = typeof document !== 'undefined' ? document.documentElement.dataset.buildDay : undefined
const fromEnv = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env?.BUILD_DAY

export const BUILD_DAY: string = fromPage || fromEnv || new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London' }).format(new Date())
