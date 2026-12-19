import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { PROJECT_TYPES } from '../config'
import { postJSON } from '../lib/api'

type Status = 'idle' | 'loading' | 'success' | 'error'
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export default function ContactForm() {
  const [params] = useSearchParams()
  const [status, setStatus] = useState<Status>('idle')
  const [serverError, setServerError] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [type, setType] = useState('')
  const started = useRef(Date.now())

  useEffect(() => {
    const t = params.get('type')
    if (t && (PROJECT_TYPES as readonly string[]).includes(t)) setType(t)
  }, [params])

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const v = {
      fullName: String(f.get('fullName') || '').trim(),
      email: String(f.get('email') || '').trim(),
      company: String(f.get('company') || '').trim(),
      projectType: String(f.get('projectType') || ''),
      message: String(f.get('message') || '').trim(),
      website: String(f.get('website') || ''),
    }
    const err: Record<string, string> = {}
    if (v.fullName.length < 2) err.fullName = 'Enter your full name.'
    if (!EMAIL_RE.test(v.email)) err.email = 'Enter a valid email address.'
    if (!v.projectType) err.projectType = 'Choose a project type.'
    if (v.message.length < 10) err.message = 'Describe your project in at least 10 characters.'
    setErrors(err)
    if (Object.keys(err).length) return

    setStatus('loading'); setServerError('')
    try {
      await postJSON('/api/contact', { ...v, startedAt: started.current })
      setStatus('success')
    } catch (ex) {
      setServerError(ex instanceof Error ? ex.message : 'Something went wrong.')
      setStatus('error')
    }
  }

  if (status === 'success') {
    return (
      <div role="status" className="glass rounded-3xl p-10 text-center">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-emerald text-ink"><svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden><path d="M5 12l5 5 9-10" /></svg></div>
        <h3 className="mt-6 font-display text-2xl font-bold">Inquiry received</h3>
        <p className="mt-3 text-mist">Thank you. We will review your project details and reply by email.</p>
      </div>
    )
  }

  const Err = ({ k }: { k: string }) => (errors[k] ? <p className="mt-1.5 text-xs text-red-300" role="alert">{errors[k]}</p> : null)

  return (
    <form onSubmit={onSubmit} noValidate className="glass grid gap-5 rounded-3xl p-6 sm:p-9">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="fullName" className="mb-2 block text-sm font-medium">Full name</label>
          <input id="fullName" name="fullName" autoComplete="name" className="field" aria-invalid={!!errors.fullName} />
          <Err k="fullName" />
        </div>
        <div>
          <label htmlFor="email" className="mb-2 block text-sm font-medium">Email address</label>
          <input id="email" name="email" type="email" autoComplete="email" className="field" aria-invalid={!!errors.email} />
          <Err k="email" />
        </div>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="company" className="mb-2 block text-sm font-medium">Company / organization <span className="text-mist/70">(optional)</span></label>
          <input id="company" name="company" autoComplete="organization" className="field" />
        </div>
        <div>
          <label htmlFor="projectType" className="mb-2 block text-sm font-medium">Project type</label>
          <select id="projectType" name="projectType" value={type} onChange={(e) => setType(e.target.value)} className="field" aria-invalid={!!errors.projectType}>
            <option value="">Select a type</option>
            {PROJECT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
          <Err k="projectType" />
        </div>
      </div>
      <div>
        <label htmlFor="message" className="mb-2 block text-sm font-medium">Project description</label>
        <textarea id="message" name="message" rows={5} className="field resize-y" aria-invalid={!!errors.message} />
        <Err k="message" />
      </div>
      {/* honeypot: hidden from people, bots fill it in */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      {status === 'error' && <p role="alert" className="rounded-xl border border-red-300/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">{serverError}</p>}
      <button type="submit" disabled={status === 'loading'} className="btn btn-primary w-full sm:w-auto sm:justify-self-start">
        {status === 'loading' ? <><span className="h-4 w-4 animate-spin rounded-full border-2 border-ink/30 border-t-ink" />Sending…</> : 'Send Project Inquiry'}
      </button>
    </form>
  )
}
