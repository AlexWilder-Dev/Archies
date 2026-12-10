import { Navigate, Route, Routes } from 'react-router-dom'
import { ClockProvider } from '../shared/clock'
import { Motion } from '../shared/Motion'
import { usePageMeta, useScrollManagement } from '../shared/page'
import { siteUrl } from '../shared/sites'
import { Footer, Header, HubBar } from './Chrome'
import { Careers } from './Careers'
import { Privacy } from './Privacy'
import { Home } from './Home'
import { PAGES } from './pages'

const url = (sub: string) => siteUrl('hub', sub)

export function App() {
  return (
    <Motion>
      <ClockProvider>
        <Shell />
      </ClockProvider>
    </Motion>
  )
}

function Shell() {
  useScrollManagement()
  usePageMeta(PAGES, url)
  return (
    <>
      <Header />
      <main id="main" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/careers" element={<Careers />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
      <HubBar />
    </>
  )
}
