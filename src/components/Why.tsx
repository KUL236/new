import { useReveal } from '../hooks/useMotion'

const ITEMS = [
  ['Intelligence first', 'We focus on practical and meaningful applications of AI.'],
  ['Custom engineering', 'Every solution is developed around its actual requirements.'],
  ['Modern technology', 'We use modern development tools and technologies.'],
  ['Purposeful innovation', 'We build technology with a clear objective and real-world value.'],
]

export default function Why() {
  const ref = useReveal<HTMLElement>()
  return (
    <section ref={ref} className="section">
      <div className="container-x">
        <h2 data-reveal className="h2 max-w-3xl">Why build with IS LOOPX?</h2>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {ITEMS.map(([t, d]) => (
            <article key={t} data-reveal className="glass rounded-2xl p-7 transition duration-300 hover:border-emerald/40 hover:bg-emerald/[0.06]">
              <h3 className="font-display text-lg font-bold uppercase leading-snug">{t}</h3>
              <p className="mt-4 text-sm leading-relaxed text-mist">{d}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
