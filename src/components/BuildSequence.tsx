import { useEffect, useRef, useState } from 'react'
import { gsap, ScrollTrigger } from '../lib/gsap'

const STEPS = [
  ['Idea', 'Every project starts with a real problem and a clear goal.'],
  ['Code', 'The logic takes shape: AI, backend and data, written line by line.'],
  ['Interface', 'Websites, apps and dashboards appear around the core.'],
  ['Automate', 'Systems connect and workflows begin to run on their own.'],
  ['Launch', 'Built, tested and deployed live for real users.'],
]

const CODE = `// agent.ts
import { plan, run } from './core'

export async function handleTask(goal) {
  const steps = await plan(goal)

  for (const step of steps) {
    const result = await run(step)
    await saveProgress(step, result)
  }

  return { status: 'completed' }
}`

const LOGS: [string, string][] = [
  ['$ npm run build', 'text-white'],
  ['✓ compiled successfully', 'text-emerald'],
  ['✓ optimized for production', 'text-emerald'],
  ['$ deploy --prod', 'text-white'],
  ['→ uploading files...', 'text-mist'],
  ['✓ your site is live', 'text-emerald font-semibold'],
]
const LOG_TOTAL = LOGS.reduce((a, [t]) => a + t.length + 1, 0)
function renderLogs(n: number) {
  let left = n
  let html = ''
  for (const [t, cls] of LOGS) {
    if (left <= 0) break
    html += `<div class="${cls}">${t.slice(0, Math.max(0, left))}</div>`
    left -= t.length + 1
  }
  return html
}

const bars = [38, 62, 48, 80, 58, 92, 70]
const PANEL = 'absolute rounded-xl border border-emerald/25 bg-[#0B2118]/90 shadow-[0_20px_50px_-15px_rgba(0,0,0,.8)]'

// Pinned, scroll-scrubbed 3D sequence: an idea becomes code, interface, automation and a live deployment
export default function BuildSequence() {
  const root = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const [step, setStep] = useState(0)

  useEffect(() => {
    const el = root.current
    const st = stage.current
    if (!el || !st) return
    const q = gsap.utils.selector(el)
    const pinEl = q('[data-pin]')[0] as HTMLElement
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const k = window.innerWidth < 700 ? 0.45 : 1

    const ctx = gsap.context(() => {
      const brain = q('[data-brain]')
      const win = q('[data-codewin]')
      const text = q('[data-codetext]')[0] as HTMLElement
      const term = q('[data-term]')
      const termText = q('[data-termtext]')[0] as HTMLElement
      const panels = q('[data-panel]')
      const links = q('[data-link]')
      const wf = q('[data-wf]')
      const frame = q('[data-frame]')
      const deploy = q('[data-deploy]')
      const pctEl = q('[data-pct]')[0] as HTMLElement
      const barEls = q('[data-bar]')
      const cam = q('[data-cam]')

      gsap.set(cam, { rotateY: -16 * k, rotateX: 9 * k })
      gsap.set(frame, { z: -120 })
      gsap.set(wf, { z: -90, opacity: 0, scale: 1.1 })
      gsap.set(links, { strokeDashoffset: 1 })
      gsap.set(brain, { xPercent: -50, yPercent: -50, opacity: 0, scale: 0.6, z: 30 })
      gsap.set(win, { opacity: 0, y: 30, z: 60, transformOrigin: 'left bottom' })
      gsap.set(panels, { opacity: 0, y: 40, scale: 0.92, z: 80 })
      gsap.set(term, { opacity: 0, y: 30, z: 100 })
      gsap.set(deploy, { opacity: 0, y: 12, z: 120 })
      gsap.set(barEls, { scaleY: 0, transformOrigin: 'bottom' })

      const type = { n: 0 }
      const logs = { n: 0 }
      const pct = { n: 0 }
      const W = () => st.offsetWidth
      const H = () => st.offsetHeight

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: reduced ? undefined : {
          trigger: pinEl, start: 'top top', end: '+=450%', pin: pinEl, scrub: 0.6,
          anticipatePin: 1, invalidateOnRefresh: true,
          onUpdate: (self) => setStep(Math.min(4, Math.floor(self.progress * 5))),
        },
      })

      // camera slowly swings around the whole scene
      tl.to(cam, { rotateY: 7 * k, rotateX: 2 * k, duration: 5 }, 0)
      // 1 Idea
      tl.to(brain, { opacity: 1, scale: 1, duration: 1 }, 0)
      // 2 Code
      tl.to(brain, { x: () => W() * 0.27, scale: 0.62, duration: 1 }, 1)
      tl.to(win, { opacity: 1, y: 0, duration: 0.5 }, 1.05)
      tl.to(type, { n: CODE.length, duration: 1.2, onUpdate: () => { text.textContent = CODE.slice(0, Math.floor(type.n)) + (type.n < CODE.length ? '▌' : '') } }, 1.2)
      // 3 Interface
      tl.to(win, { scale: 0.5, y: () => H() * 0.22, duration: 0.7 }, 2.35)
      tl.to(brain, { x: () => -W() * 0.05, y: () => H() * 0.28, scale: 0.45, duration: 0.8 }, 2.35)
      tl.to(panels, { opacity: 1, y: 0, scale: 1, duration: 0.6, stagger: 0.25 }, 2.4)
      tl.to(barEls, { scaleY: 1, duration: 0.5, stagger: 0.06 }, 2.9)
      // 4 Automate
      tl.to(links, { strokeDashoffset: 0, duration: 0.7, stagger: 0.2 }, 3)
      tl.to(wf, { opacity: 0.45, scale: 1, duration: 1 }, 3)
      // 5 Launch: terminal runs the build and deploys
      tl.to(term, { opacity: 1, y: 0, duration: 0.25 }, 4)
      tl.to(deploy, { opacity: 1, y: 0, duration: 0.25 }, 4)
      tl.to(logs, { n: LOG_TOTAL, duration: 0.8, onUpdate: () => { termText.innerHTML = renderLogs(Math.floor(logs.n)) } }, 4.05)
      tl.to(pct, { n: 100, duration: 0.8, onUpdate: () => { pctEl.textContent = pct.n >= 99.5 ? 'Live' : `Deploying ${Math.round(pct.n)}%` } }, 4.05)
      tl.to({}, { duration: 0.15 }, 4.85)

      if (reduced) { tl.progress(1); setStep(4) }
    }, el)

    const refresh = () => ScrollTrigger.refresh()
    window.addEventListener('load', refresh)
    return () => { window.removeEventListener('load', refresh); ctx.revert() }
  }, [])

  return (
    // React owns this wrapper, so GSAP's pin-spacer lives inside it and route changes never break
    <div ref={root} id="build">
      <section data-pin aria-label="How an idea becomes software" className="relative bg-ink">
        <div className="circuit-bg flex min-h-[100svh] items-center py-20 lg:py-8">
          <div className="container-x grid items-center gap-6 lg:grid-cols-[300px_1fr] lg:gap-12">
            <div>
              <p className="label">How it comes together</p>
              <h2 className="h2 mt-3 !text-2xl sm:!text-4xl">Watch an idea become software.</h2>
              <ol className="mt-8 hidden space-y-4 lg:block">
                {STEPS.map(([t, d], i) => (
                  <li key={t} className={`border-l-2 pl-4 transition-all duration-500 ${i === step ? 'border-emerald opacity-100' : i < step ? 'border-emerald/40 opacity-60' : 'border-white/10 opacity-35'}`}>
                    <p className="font-display text-sm font-bold uppercase tracking-wide">{t}</p>
                    {i === step && <p className="mt-1 text-sm text-mist">{d}</p>}
                  </li>
                ))}
              </ol>
              <div className="mt-4 lg:hidden" aria-live="polite">
                <p className="font-display text-sm font-bold uppercase tracking-wide text-emerald">{step + 1}/5 · {STEPS[step][0]}</p>
                <p className="mt-1 text-sm text-mist">{STEPS[step][1]}</p>
              </div>
            </div>

            <div className="[perspective:1500px]">
              <div ref={stage} data-cam className="relative aspect-[16/11] max-h-[68svh] w-full [transform-style:preserve-3d]">
                <div data-frame className="absolute inset-0 rounded-3xl border border-emerald/25 bg-[#04120C] shadow-[0_50px_140px_-40px_rgba(101,184,137,.45)]" />
                <img data-wf src="/assets/workflow.webp" alt="" aria-hidden className="tone-emerald absolute inset-0 h-full w-full rounded-3xl object-cover" />

                <svg aria-hidden className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" fill="none">
                  {['M45 72 C 40 62, 32 52, 26 45', 'M47 71 L 60 51', 'M50 74 C 70 70, 80 50, 83 33'].map((d) => (
                    <path key={d} data-link d={d} pathLength={1} strokeDasharray={1} stroke="#65B889" strokeWidth="1.8" vectorEffect="non-scaling-stroke" strokeLinecap="round" style={{ filter: 'drop-shadow(0 0 5px #65B889)' }} />
                  ))}
                </svg>

                <img data-brain src="/assets/brain.webp" alt="Glowing digital brain" width={1120} height={538} className="tone-emerald absolute left-1/2 top-1/2 w-[62%] mix-blend-screen" />

                <div data-codewin className={`${PANEL} left-[4%] top-[10%] h-[62%] w-[48%] overflow-hidden !bg-ink/95`}>
                  <div className="flex items-center gap-1.5 border-b border-white/10 px-3 py-2"><i className="h-2 w-2 rounded-full bg-forest" /><i className="h-2 w-2 rounded-full bg-forest" /><i className="h-2 w-2 rounded-full bg-emerald/70" /><span className="ml-2 text-[10px] text-mist">agent.ts</span></div>
                  <pre data-codetext aria-hidden className="m-0 whitespace-pre-wrap p-3 font-mono text-[9px] leading-[1.5] text-emerald sm:text-[11px]" />
                </div>

                <div data-panel className={`${PANEL} left-[4%] top-[6%] h-[38%] w-[44%] p-3`}>
                  <div className="flex gap-1"><i className="h-1.5 w-1.5 rounded-full bg-emerald/70" /><i className="h-1.5 w-1.5 rounded-full bg-white/30" /><i className="h-1.5 w-1.5 rounded-full bg-white/30" /></div>
                  <div className="mt-2 h-[38%] rounded bg-gradient-to-r from-forest to-emerald/60" />
                  <div className="mt-2 grid grid-cols-3 gap-1.5"><i className="h-6 rounded bg-white/10 sm:h-10" /><i className="h-6 rounded bg-white/10 sm:h-10" /><i className="h-6 rounded bg-white/10 sm:h-10" /></div>
                </div>
                <div data-panel className={`${PANEL} !rounded-2xl left-[52%] top-[6%] h-[44%] w-[16%] p-1.5`}>
                  <div className="mx-auto h-1 w-6 rounded bg-white/30" />
                  <div className="mt-2 space-y-1.5"><i className="block h-4 rounded bg-emerald/60" /><i className="block h-3 rounded bg-white/10" /><i className="block h-3 rounded bg-white/10" /><i className="block h-3 rounded bg-white/10" /></div>
                </div>
                <div data-panel className={`${PANEL} left-[71%] top-[6%] h-[28%] w-[25%] p-3`}>
                  <div className="flex h-full items-end gap-1">{bars.map((h, i) => <i key={i} data-bar className="block flex-1 rounded-sm bg-emerald" style={{ height: `${h}%`, opacity: 0.45 + h / 180 }} />)}</div>
                </div>

                <div data-term className={`${PANEL} left-[54%] top-[53%] h-[34%] w-[42%] overflow-hidden !bg-black/90`}>
                  <div className="flex items-center gap-1.5 border-b border-white/10 px-3 py-1.5"><i className="h-2 w-2 rounded-full bg-forest" /><i className="h-2 w-2 rounded-full bg-forest" /><i className="h-2 w-2 rounded-full bg-emerald/70" /><span className="ml-2 text-[10px] text-mist">terminal</span></div>
                  <div data-termtext aria-hidden className="p-3 font-mono text-[8px] leading-[1.7] sm:text-[11px]" />
                </div>

                <div data-deploy className="absolute bottom-[3%] left-[54%] flex w-[42%] items-center gap-2 rounded-full border border-emerald/40 bg-ink px-4 py-2 text-xs font-medium">
                  <span className="pulse-dot h-2 w-2 rounded-full bg-emerald shadow-[0_0_10px_#65B889]" />
                  <span data-pct>Deploying 0%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
