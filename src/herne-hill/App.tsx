import { AnimatePresence, m as motion } from 'framer-motion'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { ClockProvider } from '../shared/clock'
import { Motion } from '../shared/Motion'
import { MobileBar } from '../shared/MobileBar'
import { sectionKey, useMainRef, usePageMeta, useScrollManagement } from '../shared/page'
import { siteUrl } from '../shared/sites'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { site } from './data/site'
import { ModeProvider } from './lib/mode'
import { PAGES } from './pages'
import { Book } from './pages/Book'
import { Home } from './pages/Home'
import { Menu } from './pages/Menu'
import { Order } from './pages/Order'
import { PrivateHire } from './pages/PrivateHire'
import { WhatsOn } from './pages/WhatsOn'

const url = (sub: string) => siteUrl('herne-hill', sub)

export function App() {
  return (
    <Motion>
      <ClockProvider>
        <ModeProvider>
          <Shell />
        </ModeProvider>
      </ClockProvider>
    </Motion>
  )
}

function Shell() {
  const loc = useLocation()
  useScrollManagement()
  const mainRef = useMainRef()
  usePageMeta(PAGES, url)
  return (
    <>
      <Header />
      <AnimatePresence mode="wait" initial={false}>
        {/* the new section arrives once the old one has faded: the keyboard starts on it */}
        <motion.main ref={mainRef} id="main" tabIndex={-1} key={sectionKey(loc.pathname)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.28 }}>
          <Routes location={loc}>
            <Route path="/" element={<Home />} />
            <Route path="/menu/:tab?" element={<Menu />} />
            <Route path="/private-hire" element={<PrivateHire />} />
            <Route path="/book" element={<Book key={loc.key} />} />
            {site.orders && <Route path="/order" element={<Order />} />}
            {/* only while there's something on: otherwise it goes home */}
            <Route path="/whats-on" element={<WhatsOn />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </motion.main>
      </AnimatePresence>
      <Footer />
      <MobileBar hirePath="/private-hire" />
    </>
  )
}
