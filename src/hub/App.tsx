import { MotionConfig } from 'framer-motion'
import { Navigate, Route, Routes } from 'react-router-dom'
import { ClockProvider } from '../shared/clock'
import { usePageMeta, useScrollManagement } from '../shared/page'
import { siteUrl } from '../shared/sites'
import { Footer, Header, HubBar } from './Chrome'
import { Home } from './Home'
import { PAGES } from './pages'

const url = (sub: string) => siteUrl('hub', sub)

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ClockProvider>
        <Shell />
      </ClockProvider>
    </MotionConfig>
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
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
      <HubBar />
    </>
  )
}
