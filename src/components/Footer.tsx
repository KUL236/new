import { Link } from 'react-router-dom'
import { CONFIG, NAV } from '../config'
import { Logo } from './Nav'

export default function Footer() {
  const socials = [
    ...Object.entries(CONFIG.social).filter(([, url]) => url).map(([name, url]) => ({ name, url })),
    { name: 'Email', url: `mailto:${CONFIG.email}` },
  ]
  return (
    <footer className="relative border-t border-white/10 bg-deep/60">
      <div className="container-x grid gap-12 py-16 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-5 max-w-xs text-sm text-mist">Building the Future with Intelligence.</p>
          <ul className="mt-6 flex flex-wrap gap-3">
            {socials.map((s) => (
              <li key={s.name}>
                <a href={s.url} target={s.url.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer" className="rounded-full border border-white/15 px-4 py-2 text-xs font-medium text-mist transition hover:border-emerald hover:text-white">{s.name}</a>
              </li>
            ))}
          </ul>
        </div>
        <nav aria-label="Footer">
          <h3 className="text-sm font-semibold">Navigation</h3>
          <ul className="mt-4 space-y-3 text-sm text-mist">
            {NAV.map((n) => <li key={n.label}><Link className="hover:text-white" to={n.to}>{n.label}</Link></li>)}
          </ul>
        </nav>
        <div>
          <h3 className="text-sm font-semibold">Services</h3>
          <ul className="mt-4 space-y-3 text-sm text-mist">
            <li><Link className="hover:text-white" to="/contact?type=AI%20Development">AI Development</Link></li>
            <li><Link className="hover:text-white" to="/contact?type=Software%20Development">Software Development</Link></li>
            <li><Link className="hover:text-white" to="/contact?type=Business%20Automation">Business Automation</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-semibold">Contact</h3>
          <ul className="mt-4 space-y-3 text-sm text-mist">
            <li><a className="break-all hover:text-white" href={`mailto:${CONFIG.email}`}>{CONFIG.email}</a></li>
            <li><Link className="hover:text-white" to="/privacy">Privacy Policy</Link></li>
            <li><Link className="hover:text-white" to="/terms">Terms of Service</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-6 text-center text-xs text-mist/80">
        © {new Date().getFullYear()} IS LOOPX. All rights reserved.
      </div>
    </footer>
  )
}
