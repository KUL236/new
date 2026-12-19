import { useEffect, useRef } from 'react'
import { gsap, ScrollTrigger } from '../lib/gsap'
import { useReveal } from '../hooks/useMotion'

const STEPS = [
  ['01', 'Discover', 'Understand the problem, goals and requirements.'],
  ['02', 'Strategize', 'Design the right technology and development approach.'],
  ['03', 'Engineer', 'Build intelligent, scalable and reliable solutions.'],
  ['04', 'Deliver', 'Launch, test and refine the final product.'],
]

export default function Process() {
  const ref = useReveal<HTMLElement>()
  const wrap = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      wrap.current?.querySelectorAll('[data-node]').forEach((n) => n.classList.add('lit'))
      gsap.set('[data-line]', { scale: 1 })
      return
    }
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia()
      mm.add('(min-width: 768px)', () => {
        gsap.fromTo('[data-line]', { scaleX: 0, transformOrigin: 'left center' }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: wrap.current, start: 'top 70%', end: 'bottom 60%', scrub: true } })
      })
      mm.add('(max-width: 767px)', () => {
        gsap.fromTo('[data-line]', { scaleY: 0, transformOrigin: 'top center' }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: wrap.current, start: 'top 70%', end: 'bottom 70%', scrub: true } })
      })
      gsap.utils.toArray<HTMLElement>('[data-node]').forEach((n) => {
        ScrollTrigger.create({ trigger: n, start: 'top 68%', onEnter: () => n.classList.add('lit'), onLeaveBack: () => n.classList.remove('lit') })
      })
    }, wrap)
    return () => ctx.revert()
  }, [])

  return (
    <section ref={ref} id="approach" className="section">
      <style>{`.lit{background:#65B889!important;box-shadow:0 0 0 6px rgba(101,184,137,.18),0 0 28px rgba(101,184,137,.8)!important;border-color:#65B889!important}`}</style>
      <div className="container-x">
        <div className="max-w-3xl">
          <p data-reveal className="label">Our approach</p>
          <h2 data-reveal className="h2 mt-4">From idea to intelligent solution.</h2>
        </div>
        <div ref={wrap} className="relative mt-16 grid gap-12 md:grid-cols-4 md:gap-6">
          <div aria-hidden className="absolute left-[15px] top-2 h-[calc(100%-1rem)] w-px bg-white/10 md:left-0 md:right-0 md:top-[15px] md:h-px md:w-full">
            <div data-line className="h-full w-full bg-gradient-to-b from-emerald to-forest md:bg-gradient-to-r" style={{ transformOrigin: 'left top' }} />
          </div>
          {STEPS.map(([n, t, d]) => (
            <div key={n} data-reveal className="relative pl-12 md:pl-0 md:pt-14">
              <span data-node className="absolute left-0 top-0 grid h-8 w-8 place-items-center rounded-full border border-emerald/50 bg-ink text-[11px] font-bold text-white transition-all duration-500 md:top-0">{n}</span>
              <h3 className="font-display text-xl font-bold uppercase">{t}</h3>
              <p className="mt-3 max-w-xs text-sm leading-relaxed text-mist">{d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
