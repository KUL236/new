import { useReveal } from '../hooks/useMotion'
import Scene3D from './Scene3D'
import TiltImage from './TiltImage'

const VALUES = [
  ['Innovation', 'Building modern solutions for evolving challenges.'],
  ['Intelligence', 'Using AI and technology to create smarter systems.'],
  ['Impact', 'Turning ideas into practical digital experiences.'],
]

export default function About() {
  const ref = useReveal<HTMLElement>()
  return (
    <section ref={ref} id="about" className="section">
      <div className="container-x grid items-center gap-16 lg:grid-cols-2">
        <div>
          <p data-reveal className="label">Who we are</p>
          <h2 data-reveal className="h2 mt-4">Beyond technology.<br />Into the future.</h2>
          <div className="mt-8 space-y-5">
            <p data-reveal className="lead">At IS LOOPX, we believe technology should do more than solve problems. It should create possibilities.</p>
            <p data-reveal className="lead">We combine artificial intelligence, software engineering and intelligent automation to build meaningful digital solutions.</p>
            <p data-reveal className="lead">Our mission is to turn ambitious ideas into powerful technology that creates real-world impact.</p>
          </div>
        </div>
        <div data-reveal className="relative">
          <TiltImage src="/assets/brain.webp" alt="Glowing emerald digital brain surrounded by data lines" w={1120} h={538} chips={['Intelligence', 'Engineering', 'Innovation']} />
          <Scene3D kind="geometry" className="pointer-events-none absolute -bottom-10 -right-4 h-44 w-44 sm:h-56 sm:w-56 lg:-right-8" />
        </div>
      </div>
      <div className="container-x mt-20 grid gap-5 md:grid-cols-3">
        {VALUES.map(([t, d]) => (
          <article key={t} data-reveal className="glass rounded-2xl p-7 transition duration-300 hover:border-emerald/40 hover:bg-emerald/[0.06]">
            <h3 className="font-display text-lg font-bold uppercase tracking-wide">{t}</h3>
            <p className="mt-3 text-sm leading-relaxed text-mist">{d}</p>
          </article>
        ))}
      </div>
    </section>
  )
}
