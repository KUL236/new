import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { gsap } from '../lib/gsap'
import Scene3D from './Scene3D'

export default function Hero() {
  const root = useRef<HTMLElement>(null)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const ctx = gsap.context(() => {
      gsap.from('[data-hero]', { opacity: 0, y: 30, duration: 1, ease: 'power3.out', stagger: 0.12, delay: 0.15 })
    }, root)
    return () => ctx.revert()
  }, [])
  return (
    <section ref={root} id="home" className="circuit-bg relative isolate flex min-h-[100svh] items-center overflow-hidden pt-24">
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(50%_60%_at_75%_50%,rgba(20,92,59,.55),transparent_70%)]" />
      <div className="container-x grid items-center gap-6 lg:grid-cols-[1.05fr_1fr]">
        <div className="relative z-10 order-2 pb-16 lg:order-1 lg:pb-0">
          <p data-hero className="label">AI | SOFTWARE | AUTOMATION</p>
          <h1 data-hero className="glow-text mt-6 font-display text-[clamp(2.4rem,6.2vw,5.4rem)] font-extrabold uppercase leading-[0.98]">
            Building the future<br />with intelligence.
          </h1>
          <p data-hero className="lead mt-7 max-w-xl">
            We engineer intelligent AI solutions, powerful software and advanced automation systems to transform ambitious ideas into real-world technology.
          </p>
          <div data-hero className="mt-10 flex flex-wrap gap-4">
            <Link to="/#work" className="btn btn-primary">Explore Our Work</Link>
            <Link to="/#contact" className="btn btn-ghost">Let's Build Together</Link>
          </div>
        </div>
        <div data-hero className="relative order-1 h-[46svh] min-h-[320px] lg:order-2 lg:h-[78svh]">
          <Scene3D kind="hero" className="absolute inset-0" />
          {[['AI Agents', 'left-[2%] top-[18%]', '0s'], ['Automation', 'right-[2%] top-[34%]', '1.2s'], ['Software', 'left-[8%] bottom-[14%]', '2.1s']].map(([t, pos, d]) => (
            <span key={t} aria-hidden style={{ animationDelay: d }} className={`floaty glass pointer-events-none absolute hidden items-center gap-2 rounded-full px-4 py-2 text-xs font-medium sm:flex ${pos}`}>
              <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-emerald" />{t}
            </span>
          ))}
        </div>
      </div>
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-ink to-transparent" />
    </section>
  )
}
