import { Link } from 'react-router-dom'
import { PROJECTS, type Project } from '../data/projects'
import { useReveal } from '../hooks/useMotion'

export function ProjectImage({ p, tall = false }: { p: Project; tall?: boolean }) {
  // Karewa's screenshot is a full-length page: show it inside a browser frame that scrolls on hover
  if (p.scrollPreview) {
    return (
      <div className={`group/frame overflow-hidden rounded-2xl border border-white/10 bg-deep ${tall ? 'h-[520px]' : 'h-72 sm:h-80'}`}>
        <div className="flex items-center gap-1.5 border-b border-white/10 bg-ink/80 px-4 py-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-forest" /><span className="h-2.5 w-2.5 rounded-full bg-forest" /><span className="h-2.5 w-2.5 rounded-full bg-emerald/70" />
          <span className="ml-3 truncate rounded-full bg-white/5 px-3 py-0.5 text-[11px] text-mist">karewahoney.com</span>
        </div>
        <div className="h-full overflow-hidden">
          <img src={p.image} alt={p.imageAlt} width={1100} height={1330} loading="lazy" className="w-full transition-transform duration-[6s] ease-in-out [transform:translateY(0)] group-hover/frame:[transform:translateY(-62%)]" />
        </div>
      </div>
    )
  }
  return <img src={p.image} alt={p.imageAlt} loading="lazy" className={`w-full rounded-2xl border border-white/10 object-cover ${p.slug === 'goonj' ? 'object-top' : ''} ${tall ? 'max-h-[640px]' : 'h-72 sm:h-80'} ${p.slug === 'ai-privacy-auditor' ? 'tone-emerald opacity-70' : ''}`} />
}

function Card({ p }: { p: Project }) {
  const concept = p.status.toLowerCase().includes('concept')
  return (
    <article data-reveal className="glass group relative flex flex-col rounded-[26px] p-4 transition duration-500 hover:-translate-y-1 hover:border-emerald/45">
      <Link to={`/work/${p.slug}`} aria-label={`${p.title}: view project`} className="absolute inset-0 z-10 rounded-[26px]" />
      <ProjectImage p={p} />
      <div className="flex flex-1 flex-col px-3 pb-3 pt-6">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full bg-emerald/15 px-3 py-1 font-medium text-emerald">{p.category}</span>
          <span className={`rounded-full border px-3 py-1 ${concept ? 'border-white/25 text-white' : 'border-white/10 text-mist'}`}>{p.status}</span>
        </div>
        <h3 className="mt-4 font-display text-2xl font-bold uppercase tracking-tight">{p.title}</h3>
        <p className="mt-3 flex-1 text-sm leading-relaxed text-mist">{p.summary}</p>
        <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-emerald transition group-hover:gap-3">View project <span aria-hidden>→</span></span>
      </div>
    </article>
  )
}

export default function Work() {
  const ref = useReveal<HTMLElement>()
  const client = PROJECTS.filter((p) => p.group === 'client')
  const own = PROJECTS.filter((p) => p.group === 'own')
  return (
    <section ref={ref} id="work" className="section">
      <div className="container-x">
        <div className="max-w-2xl">
          <p data-reveal className="label">Our work</p>
          <h2 data-reveal className="h2 mt-4">Ideas into reality.</h2>
          <p data-reveal className="lead mt-5">Explore the digital experiences and technology solutions developed by IS LOOPX.</p>
        </div>

        <h3 data-reveal className="mt-16 font-display text-xl font-semibold">Client projects</h3>
        <div className="mt-6 grid gap-6 md:grid-cols-2">{client.map((p) => <Card key={p.slug} p={p} />)}</div>

        <h3 data-reveal className="mt-16 font-display text-xl font-semibold">Our own products and AI</h3>
        <div className="mt-6 grid gap-6 md:grid-cols-2 xl:grid-cols-3">{own.map((p) => <Card key={p.slug} p={p} />)}</div>
      </div>
    </section>
  )
}
