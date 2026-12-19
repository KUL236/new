import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { NAV } from '../config'

export function Logo({ className = '' }: { className?: string }) {
  return (
    <Link to="/" className={`flex items-center gap-3 ${className}`} aria-label="IS LOOPX home">
      <img src="/assets/logo-256.png" width={40} height={40} alt="" className="h-10 w-10 rounded-full ring-1 ring-emerald/40" />
      <span className="font-display text-lg font-bold tracking-[0.12em]">IS LOOPX</span>
    </Link>
  )
}

export default function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const loc = useLocation()

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  useEffect(() => setOpen(false), [loc.pathname, loc.hash])
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${scrolled || open ? 'border-b border-white/10 bg-ink/75 backdrop-blur-xl' : 'border-b border-transparent bg-transparent'}`}>
      <div className="container-x flex h-[72px] items-center justify-between">
        <Logo />
        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {NAV.map((n) => (
            <Link key={n.label} to={n.to} className="group relative rounded-full px-4 py-2 text-sm font-medium text-mist transition hover:text-white">
              {n.label}
              <span className="absolute inset-x-4 bottom-1 h-px origin-left scale-x-0 bg-emerald transition-transform duration-300 group-hover:scale-x-100" />
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <Link to="/#contact" className="btn btn-primary hidden !py-2.5 md:inline-flex">Let's Talk</Link>
          <button className="grid h-11 w-11 place-items-center rounded-full border border-white/15 md:hidden" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)}>
            <span className="relative block h-3.5 w-5">
              <span className={`absolute left-0 h-0.5 w-5 bg-white transition-all ${open ? 'top-1.5 rotate-45' : 'top-0'}`} />
              <span className={`absolute left-0 top-1.5 h-0.5 w-5 bg-white transition-opacity ${open ? 'opacity-0' : ''}`} />
              <span className={`absolute left-0 h-0.5 w-5 bg-white transition-all ${open ? 'top-1.5 -rotate-45' : 'top-3'}`} />
            </span>
          </button>
        </div>
      </div>
      {open && (
        <nav aria-label="Mobile" className="container-x flex h-[calc(100dvh-72px)] flex-col gap-1 pt-6 md:hidden">
          {NAV.map((n) => (
            <Link key={n.label} to={n.to} className="border-b border-white/10 py-4 font-display text-2xl font-semibold">{n.label}</Link>
          ))}
          <Link to="/#contact" className="btn btn-primary mt-6">Let's Talk</Link>
        </nav>
      )}
    </header>
  )
}
