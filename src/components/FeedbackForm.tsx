import { useRef, useState } from 'react'
import { postJSON } from '../lib/api'

export default function FeedbackForm() {
  const [rating, setRating] = useState(0)
  const [hover, setHover] = useState(0)
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [error, setError] = useState('')
  const started = useRef(Date.now())

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const message = String(f.get('message') || '').trim()
    if (!rating) { setError('Choose a star rating.'); setStatus('error'); return }
    if (message.length < 3) { setError('Write a short message.'); setStatus('error'); return }
    setStatus('loading'); setError('')
    try {
      await postJSON('/api/feedback', {
        rating, message,
        name: String(f.get('name') || ''), email: String(f.get('email') || ''),
        website: String(f.get('website') || ''), startedAt: started.current,
      })
      setStatus('success')
    } catch (ex) {
      setError(ex instanceof Error ? ex.message : 'Something went wrong.'); setStatus('error')
    }
  }

  if (status === 'success') {
    return <div role="status" className="glass rounded-3xl p-10 text-center"><h3 className="font-display text-xl font-bold">Thank you for your feedback</h3><p className="mt-2 text-mist">It goes straight to our team.</p></div>
  }

  return (
    <form onSubmit={onSubmit} noValidate className="glass grid gap-5 rounded-3xl p-6 sm:p-9">
      <fieldset>
        <legend className="mb-2 text-sm font-medium">How would you rate IS LOOPX?</legend>
        <div className="flex gap-1" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" aria-label={`${n} star${n > 1 ? 's' : ''}`} aria-pressed={rating === n} onMouseEnter={() => setHover(n)} onClick={() => setRating(n)} className="p-1 transition hover:scale-110">
              <svg viewBox="0 0 24 24" className={`h-8 w-8 transition ${(hover || rating) >= n ? 'fill-emerald text-emerald drop-shadow-[0_0_8px_rgba(101,184,137,.7)]' : 'fill-transparent text-mist/50'}`} stroke="currentColor" strokeWidth="1.6" aria-hidden><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" /></svg>
            </button>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-5 sm:grid-cols-2">
        <div><label htmlFor="fb-name" className="mb-2 block text-sm font-medium">Name <span className="text-mist/70">(optional)</span></label><input id="fb-name" name="name" className="field" autoComplete="name" /></div>
        <div><label htmlFor="fb-email" className="mb-2 block text-sm font-medium">Email <span className="text-mist/70">(optional)</span></label><input id="fb-email" name="email" type="email" className="field" autoComplete="email" /></div>
      </div>
      <div><label htmlFor="fb-msg" className="mb-2 block text-sm font-medium">Your feedback</label><textarea id="fb-msg" name="message" rows={4} className="field resize-y" /></div>
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      {status === 'error' && <p role="alert" className="rounded-xl border border-red-300/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">{error}</p>}
      <button type="submit" disabled={status === 'loading'} className="btn btn-primary sm:justify-self-start">{status === 'loading' ? 'Sending…' : 'Send feedback'}</button>
    </form>
  )
}
