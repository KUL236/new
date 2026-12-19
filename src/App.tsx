import { lazy, Suspense, useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import Nav from './components/Nav'
import Footer from './components/Footer'
import AgentWidget from './components/AgentWidget'
import Home from './pages/Home'
import ContactPage from './pages/ContactPage'
import ProjectPage from './pages/ProjectPage'
import { Privacy, Terms } from './pages/Legal'
import { ScrollTrigger } from './lib/gsap'

const Admin = lazy(() => import('./pages/admin/Admin'))

function ScrollManager() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      const t = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }), 80)
      return () => clearTimeout(t)
    }
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [pathname, hash])
  useEffect(() => {
    const t = setTimeout(() => ScrollTrigger.refresh(), 400)
    return () => clearTimeout(t)
  }, [pathname])
  return null
}

export default function App() {
  const { pathname } = useLocation()
  // cursor spotlight on glass cards
  useEffect(() => {
    const on = (e: PointerEvent) => {
      const t = (e.target as HTMLElement).closest?.('.glass') as HTMLElement | null
      if (!t) return
      const r = t.getBoundingClientRect()
      t.style.setProperty('--mx', `${e.clientX - r.left}px`)
      t.style.setProperty('--my', `${e.clientY - r.top}px`)
    }
    window.addEventListener('pointermove', on, { passive: true })
    return () => window.removeEventListener('pointermove', on)
  }, [])
  const isAdmin = pathname.startsWith('/admin')
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-emerald focus:px-4 focus:py-2 focus:text-ink">Skip to content</a>
      <ScrollManager />
      {!isAdmin && <Nav />}
      <main id="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/work/:slug" element={<ProjectPage />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/admin/*" element={<Suspense fallback={<div className="grid min-h-screen place-items-center text-mist">Loading…</div>}><Admin /></Suspense>} />
          <Route path="*" element={<div className="container-x grid min-h-[70vh] place-items-center pt-24 text-center"><div><h1 className="font-display text-5xl font-extrabold">404</h1><p className="mt-3 text-mist">This page does not exist.</p></div></div>} />
        </Routes>
      </main>
      {!isAdmin && <Footer />}
      {!isAdmin && <AgentWidget />}
    </>
  )
}
