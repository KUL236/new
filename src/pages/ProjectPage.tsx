import { Link, useParams } from 'react-router-dom'
import Seo from '../components/Seo'
import { ProjectImage } from '../components/Work'
import { PROJECTS, getProject } from '../data/projects'

export default function ProjectPage() {
  const { slug } = useParams()
  const p = getProject(slug)
  if (!p) {
    return (
      <div className="container-x grid min-h-[70vh] place-items-center pt-24 text-center">
        <div><h1 className="font-display text-4xl font-bold">Project not found</h1><Link to="/#work" className="btn btn-primary mt-8">Back to Our Work</Link></div>
      </div>
    )
  }
  const i = PROJECTS.findIndex((x) => x.slug === p.slug)
  const next = PROJECTS[(i + 1) % PROJECTS.length]
  const concept = p.status.toLowerCase().includes('concept')

  return (
    <article className="circuit-bg pb-24 pt-32">
      <Seo title={`${p.title} | IS LOOPX`} description={p.summary} />
      <div className="container-x">
        <Link to="/#work" className="text-sm text-mist hover:text-white">← Our Work</Link>
        <div className="mt-6 flex flex-wrap gap-2 text-xs">
          <span className="rounded-full bg-emerald/15 px-3 py-1 font-medium text-emerald">{p.category}</span>
          <span className={`rounded-full border px-3 py-1 ${concept ? 'border-white/30' : 'border-white/10 text-mist'}`}>{p.status}</span>
          <span className="rounded-full border border-white/10 px-3 py-1 text-mist">{p.group === 'client' ? 'Client project' : 'IS LOOPX product'}</span>
        </div>
        <h1 className="mt-5 font-display text-4xl font-extrabold uppercase sm:text-6xl">{p.title}</h1>
        <p className="lead mt-5 max-w-2xl">{p.summary}</p>
        {p.links.length > 0 && (
          <div className="mt-8 flex flex-wrap gap-4">
            {p.links.map((l, k) => (
              <a key={l.label} href={l.url} target="_blank" rel="noopener noreferrer" className={`btn ${k === 0 ? 'btn-primary' : 'btn-ghost'}`}>{l.label}</a>
            ))}
          </div>
        )}
        {concept && <p className="mt-6 max-w-xl rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-mist">This is a concept in development, not a finished product.</p>}

        <div className="mt-12"><ProjectImage p={p} tall /></div>

        <div className="mt-14 grid gap-12 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <h2 className="font-display text-xl font-bold uppercase">Project overview</h2>
            {p.overview.map((t) => <p key={t} className="lead mt-4">{t}</p>)}
          </div>
          <div>
            <h2 className="font-display text-xl font-bold uppercase">{p.slug === 'karewa-honey' ? 'On the live site' : 'What it includes'}</h2>
            <ul className="mt-4 space-y-3 text-sm text-mist">
              {p.highlights.map((h) => <li key={h} className="flex gap-3"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald" />{h}</li>)}
            </ul>
          </div>
        </div>

        <Link to={`/work/${next.slug}`} className="glass mt-20 flex items-center justify-between rounded-2xl p-6 transition hover:border-emerald/40">
          <span><span className="block text-xs text-mist">Next project</span><span className="font-display text-xl font-bold uppercase">{next.title}</span></span>
          <span aria-hidden className="text-2xl text-emerald">→</span>
        </Link>
      </div>
    </article>
  )
}
