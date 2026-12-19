import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { gsap } from '../lib/gsap'
import { useReveal } from '../hooks/useMotion'
import TiltImage from './TiltImage'

const SERVICES = [
  {
    n: '01', name: 'Artificial Intelligence', title: 'Intelligence Beyond Limits.',
    desc: 'We develop intelligent AI solutions, AI agents and custom AI-powered systems designed to simplify complex tasks and unlock new possibilities.',
    features: ['AI Agent Development', 'AI Integration', 'Custom AI Applications', 'Intelligent Systems'],
    img: '/assets/neural.webp', w: 1123, h: 560, alt: 'Neural network of glowing emerald connections', type: 'AI Development',
  },
  {
    n: '02', name: 'Software Development', title: 'Engineering Digital Experiences.',
    desc: 'We transform ideas into modern websites, powerful applications and scalable custom software.',
    features: ['Website Development', 'Web Applications', 'Android Applications', 'Custom Software', 'Dashboard Development'],
    img: '/assets/code-ai.webp', w: 1185, h: 546, alt: 'Holographic interface panels showing code, local files and a database linked by AI', type: 'Software Development',
  },
  {
    n: '03', name: 'Business Automation', title: 'Make Every Process Smarter.',
    desc: 'We connect business systems and automate repetitive workflows to help businesses operate more efficiently.',
    features: ['Workflow Automation', 'Business Process Automation', 'API Integrations', 'AI-powered Workflows', 'System Integration'],
    img: '/assets/workflow.webp', w: 1063, h: 550, alt: 'Interconnected workflow nodes with data pathways around a central AI core', type: 'Business Automation',
  },
]

export default function Services() {
  const ref = useReveal<HTMLElement>()
  const rows = useRef<HTMLDivElement>(null)

  // Scroll-linked depth: each visual drifts slightly against the page
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('[data-drift]').forEach((el) => {
        gsap.fromTo(el, { yPercent: 6 }, { yPercent: -6, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } })
      })
    }, rows)
    return () => ctx.revert()
  }, [])

  return (
    <section ref={ref} id="services" className="section">
      <div className="container-x">
        <div className="max-w-2xl">
          <p data-reveal className="label">What we do</p>
          <h2 data-reveal className="h2 mt-4">Our services</h2>
        </div>
        <div ref={rows} className="mt-14 space-y-8">
          {SERVICES.map((s, i) => (
            <article key={s.n} className="glass group grid items-center gap-10 overflow-hidden rounded-[28px] p-6 transition duration-500 hover:border-emerald/40 sm:p-10 lg:grid-cols-2">
              <div className={i % 2 ? 'lg:order-2' : ''}>
                <p className="font-display text-sm font-semibold text-emerald">Service {s.n}</p>
                <h3 className="mt-2 font-display text-xs font-semibold uppercase tracking-[0.2em] text-mist">{s.name}</h3>
                <p className="mt-5 font-display text-3xl font-bold leading-tight sm:text-4xl">{s.title}</p>
                <p className="mt-5 leading-relaxed text-mist">{s.desc}</p>
                <ul className="mt-6 grid gap-x-6 gap-y-2.5 text-sm sm:grid-cols-2">
                  {s.features.map((f) => (
                    <li key={f} className="flex items-center gap-3"><span className="h-1.5 w-1.5 rounded-full bg-emerald shadow-[0_0_10px_#65B889]" />{f}</li>
                  ))}
                </ul>
                <Link to={`/contact?type=${encodeURIComponent(s.type)}`} className="btn btn-ghost mt-8">Learn More</Link>
              </div>
              <div data-drift className={i % 2 ? 'lg:order-1' : ''}>
                <TiltImage src={s.img} alt={s.alt} w={s.w} h={s.h} />
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
