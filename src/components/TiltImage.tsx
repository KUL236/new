import { useRef } from 'react'
import { usePrefersReducedMotion } from '../hooks/useMotion'

// Turns a flat image into a 3D, mouse-reactive layered panel
export default function TiltImage({ src, alt, w, h, chips = [], className = '', tone = true }: {
  src: string; alt: string; w: number; h: number; chips?: string[]; className?: string; tone?: boolean
}) {
  const box = useRef<HTMLDivElement>(null)
  const reduced = usePrefersReducedMotion()
  const move = (e: React.PointerEvent) => {
    const el = box.current
    if (!el || reduced || e.pointerType === 'touch') return
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5
    const y = (e.clientY - r.top) / r.height - 0.5
    el.style.setProperty('--ry', `${x * 12}deg`)
    el.style.setProperty('--rx', `${-y * 10}deg`)
    el.style.setProperty('--gx', `${(x + 0.5) * 100}%`)
    el.style.setProperty('--gy', `${(y + 0.5) * 100}%`)
  }
  const leave = () => {
    const el = box.current
    if (!el) return
    el.style.setProperty('--ry', '0deg'); el.style.setProperty('--rx', '0deg')
  }
  return (
    <div className={`[perspective:1100px] ${className}`} onPointerMove={move} onPointerLeave={leave}>
      <div
        ref={box}
        className="relative overflow-hidden rounded-3xl border border-emerald/20 shadow-[0_30px_80px_-30px_rgba(0,0,0,.8)] transition-transform duration-300 ease-out [transform-style:preserve-3d] [transform:rotateX(var(--rx,0deg))_rotateY(var(--ry,0deg))]"
      >
        <img src={src} alt={alt} width={w} height={h} loading="lazy" decoding="async" className={`block h-full w-full object-cover ${tone ? 'tone-emerald' : ''}`} />
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_var(--gx,50%)_var(--gy,30%),rgba(101,184,137,.28),transparent_55%)]" />
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent" />
        {chips.length > 0 && (
          <div className="absolute bottom-4 left-4 right-4 flex flex-wrap gap-2 [transform:translateZ(50px)]">
            {chips.map((c) => (
              <span key={c} className="glass rounded-full px-3 py-1 text-xs font-medium text-white">{c}</span>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
