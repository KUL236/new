import { useEffect, useRef, useState } from 'react'
import { CONFIG } from '../config'
import { useReveal, usePrefersReducedMotion } from '../hooks/useMotion'

const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden><path d={d} /></svg>
const PLAY = 'M8 5v14l11-7z'
const PAUSE = 'M6 5h4v14H6zM14 5h4v14h-4z'
const SOUND_ON = 'M3 9v6h4l5 4V5L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 8v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z'
const SOUND_OFF = 'M16.5 12A4.5 4.5 0 0 0 14 8v2.2l2.4 2.4c.1-.2.1-.4.1-.6zM19 12c0 .9-.2 1.8-.5 2.600l1.500 1.500A9 9 0 0 0 21 12a9 9 0 0 0-7-8.800v2.100A7 7 0 0 1 19 12zM4.300 3L3 4.300 7.700 9H3v6h4l5 5v-6.700l4.300 4.300c-.7.500-1.400.9-2.300 1.100v2.100a9 9 0 0 0 3.600-1.800l2 2 1.300-1.300L4.300 3zM12 4L9.900 6.100 12 8.200V4z'
const FULL = 'M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z'

export default function VideoSection() {
  const ref = useReveal<HTMLElement>()
  const frame = useRef<HTMLDivElement>(null)
  const vid = useRef<HTMLVideoElement>(null)
  const userPaused = useRef(false)
  const reduced = usePrefersReducedMotion()
  const [load, setLoad] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(true)
  const [progress, setProgress] = useState(0)
  const url = CONFIG.COMPANY_VIDEO_URL
  const isEmbed = /youtube\.com\/embed|player\.vimeo\.com/.test(url)

  // Only download the video when the section is close to the screen
  useEffect(() => {
    const el = frame.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setLoad(true); io.disconnect() } }, { rootMargin: '400px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // Play silently when the video is on screen, pause when it leaves
  useEffect(() => {
    const el = frame.current
    if (!el || isEmbed) return
    const io = new IntersectionObserver(([e]) => {
      const v = vid.current
      if (!v) return
      if (e.intersectionRatio >= 0.5) {
        if (!userPaused.current && !reduced) v.play().catch(() => {})
      } else if (e.intersectionRatio < 0.2) v.pause()
    }, { threshold: [0, 0.2, 0.5, 0.75] })
    io.observe(el)
    return () => io.disconnect()
  }, [isEmbed, reduced, load])

  const toggleSound = () => {
    const v = vid.current
    if (!v) return
    v.muted = !v.muted
    setMuted(v.muted)
    if (!v.muted && v.paused) { userPaused.current = false; v.play().catch(() => {}) }
  }
  const togglePlay = () => {
    const v = vid.current
    if (!v) return
    if (v.paused) { userPaused.current = false; v.play().catch(() => {}) } else { userPaused.current = true; v.pause() }
  }
  const seek = (e: React.MouseEvent<HTMLDivElement>) => {
    const v = vid.current
    if (!v || !v.duration) return
    const r = e.currentTarget.getBoundingClientRect()
    v.currentTime = ((e.clientX - r.left) / r.width) * v.duration
  }
  const fullscreen = () => {
    const f = frame.current
    if (!f) return
    if (document.fullscreenElement) document.exitFullscreen()
    else f.requestFullscreen?.()
  }

  const btn = 'grid h-10 w-10 place-items-center rounded-full bg-ink/70 text-white backdrop-blur transition hover:bg-emerald hover:text-ink'

  return (
    <section ref={ref} id="video" className="section">
      <div className="container-x">
        <div className="mx-auto max-w-2xl text-center">
          <p data-reveal className="label">Company introduction</p>
          <h2 data-reveal className="h2 mt-4">Discover IS LOOPX</h2>
          <p data-reveal className="lead mt-4">Innovation Begins With Intelligence.</p>
        </div>
        <div data-reveal ref={frame} className="relative mx-auto mt-12 aspect-video w-full max-w-5xl overflow-hidden rounded-[28px] border border-emerald/25 bg-black shadow-[0_40px_120px_-40px_rgba(101,184,137,.35)]">
          <img src="/assets/video-poster.webp" alt="" aria-hidden className="absolute inset-0 h-full w-full scale-125 object-cover opacity-40 blur-2xl" />
          {isEmbed ? (
            load && <iframe className="absolute inset-0 h-full w-full" src={`${url}${url.includes('?') ? '&' : '?'}mute=1&autoplay=${reduced ? 0 : 1}&loop=1`} title="IS LOOPX company introduction" allow="autoplay; fullscreen; picture-in-picture" allowFullScreen />
          ) : (
            <>
              <video
                ref={vid}
                className="absolute inset-0 h-full w-full object-contain"
                src={load ? url : undefined}
                poster="/assets/video-poster.webp"
                muted
                loop
                playsInline
                preload="auto"
                aria-label="IS LOOPX company introduction video"
                onPlay={() => setPlaying(true)}
                onPause={() => setPlaying(false)}
                onTimeUpdate={(e) => setProgress(e.currentTarget.duration ? e.currentTarget.currentTime / e.currentTarget.duration : 0)}
                onClick={togglePlay}
              />
              {!playing && (
                <button onClick={togglePlay} aria-label="Play video" className="absolute inset-0 grid place-items-center bg-ink/25 transition hover:bg-ink/10">
                  <span className="grid h-20 w-20 place-items-center rounded-full bg-emerald/90 text-ink shadow-[0_0_60px_rgba(101,184,137,.7)] [&_svg]:h-9 [&_svg]:w-9"><Icon d={PLAY} /></span>
                </button>
              )}
              {muted && playing && (
                <button onClick={toggleSound} className="absolute right-4 top-4 flex items-center gap-2 rounded-full bg-ink/80 px-4 py-2 text-xs font-semibold backdrop-blur transition hover:bg-emerald hover:text-ink">
                  <span className="pulse-dot h-2 w-2 rounded-full bg-emerald" />Sound off · tap to listen
                </button>
              )}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-4 pb-3 pt-10">
                <div role="slider" aria-label="Seek" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)} onClick={seek} className="group h-3 cursor-pointer py-1">
                  <div className="h-1 rounded-full bg-white/25 transition-all group-hover:h-1.5"><div className="h-full rounded-full bg-emerald" style={{ width: `${progress * 100}%` }} /></div>
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <button onClick={togglePlay} aria-label={playing ? 'Pause' : 'Play'} className={btn}><Icon d={playing ? PAUSE : PLAY} /></button>
                  <button onClick={toggleSound} aria-label={muted ? 'Turn sound on' : 'Turn sound off'} aria-pressed={!muted} className={btn}><Icon d={muted ? SOUND_OFF : SOUND_ON} /></button>
                  <button onClick={fullscreen} aria-label="Fullscreen" className={`${btn} ml-auto`}><Icon d={FULL} /></button>
                </div>
              </div>
            </>
          )}
        </div>
        {!isEmbed && <p className="mt-4 text-center text-xs text-mist/80">Plays silently as you scroll. Tap the speaker to hear it.</p>}
      </div>
    </section>
  )
}
