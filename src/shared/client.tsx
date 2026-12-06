import '@fontsource/comfortaa/latin-300.css'
import '@fontsource/comfortaa/latin-700.css'
import '@fontsource/alegreya-sans/latin-400.css'
import '@fontsource/alegreya-sans/latin-400-italic.css'
import '@fontsource/alegreya-sans/latin-500.css'
import '@fontsource/alegreya-sans/latin-700.css'
import '@fontsource/alegreya-sans/latin-900.css'
import './styles/base.css'
import './styles/layout.css'
import './styles/sections.css'
import './styles/print.css'
import './styles/hire.css'
import './styles/book.css'
import { StrictMode, type ComponentType } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { basename, type SiteId } from './sites'

/* Each page is prerendered for search engines and a fast first paint. React
   takes that page over in place (hydration) rather than redrawing it, then
   brings in the visitor's own time of day. */
export function mount(site: SiteId, App: ComponentType) {
  const root = document.getElementById('root')!
  // a home page reached without its trailing slash (/herne-hill) takes it on,
  // so the router, whose base path ends in a slash, still finds the page
  const home = basename(site)
  if (location.pathname + '/' === home) history.replaceState(history.state, '', home + location.search + location.hash)
  const app = (
    <StrictMode>
      <BrowserRouter basename={basename(site)} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <App />
      </BrowserRouter>
    </StrictMode>
  )
  const start = () => {
    // the dev server sends an empty page; built pages arrive drawn
    if (root.firstElementChild && !root.hasAttribute('data-fresh')) hydrateRoot(root, app)
    else createRoot(root).render(app)
  }
  // the browser paints the prerendered page first, then React takes it over,
  // so a slow phone shows the page without waiting for the script to run
  if (document.visibilityState === 'visible') requestAnimationFrame(() => setTimeout(start, 0))
  else start()
}
