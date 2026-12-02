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
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { basename, type SiteId } from './sites'

/* Each page is prerendered for search engines and first paint; the app then
   renders over it with the visitor's own time of day. */
export function mount(site: SiteId, App: ComponentType) {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <BrowserRouter basename={basename(site)} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <App />
      </BrowserRouter>
    </StrictMode>,
  )
}
