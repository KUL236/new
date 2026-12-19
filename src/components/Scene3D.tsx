import { Component, lazy, Suspense, type ReactNode } from 'react'
import { useInView, usePrefersReducedMotion } from '../hooks/useMotion'

class Boundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? this.props.fallback : this.props.children }
}

const Hero = lazy(() => import('./HeroScene'))
const Geometry = lazy(() => import('./GeometryScene'))

// Lazy-loads the 3D bundle, pauses rendering off-screen, and falls back to the logo if WebGL fails
export default function Scene3D({ kind, className = '' }: { kind: 'hero' | 'geometry'; className?: string }) {
  const [ref, inView] = useInView<HTMLDivElement>('150px')
  const reduced = usePrefersReducedMotion()
  const Cmp = kind === 'hero' ? Hero : Geometry
  const fallback = (
    <div className="grid h-full w-full place-items-center">
      <img src="/assets/logo-medallion.webp" alt="IS LOOPX emblem" width={320} height={320} className="h-56 w-56 rounded-full shadow-[0_0_80px_-10px_rgba(101,184,137,.6)] sm:h-72 sm:w-72" />
    </div>
  )
  return (
    <div ref={ref} className={className}>
      <Boundary fallback={fallback}>
        <Suspense fallback={<div className="grid h-full w-full place-items-center"><span className="h-10 w-10 animate-spin rounded-full border-2 border-emerald/30 border-t-emerald" aria-label="Loading 3D scene" /></div>}>
          {(inView || kind === 'hero') && <Cmp reduced={reduced} active={inView} />}
        </Suspense>
      </Boundary>
    </div>
  )
}
