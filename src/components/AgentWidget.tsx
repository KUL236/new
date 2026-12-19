import { useEffect, useRef, useState } from 'react'
import { postJSON } from '../lib/api'

type Msg = { role: 'user' | 'assistant'; content: string }
const GREETING: Msg = { role: 'assistant', content: 'Hi, I am the IS LOOPX assistant. Ask me about our AI, software and automation services, or our projects.' }
const SUGGEST = ['What services do you offer?', 'Tell me about Agent OS', 'How do I start a project?']

function sessionId() {
  try {
    let id = localStorage.getItem('isloopx-sid')
    if (!id) { id = crypto.randomUUID(); localStorage.setItem('isloopx-sid', id) }
    return id
  } catch { return 'anon' }
}

export default function AgentWidget() {
  const [open, setOpen] = useState(false)
  const [msgs, setMsgs] = useState<Msg[]>([GREETING])
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const end = useRef<HTMLDivElement>(null)
  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }) }, [msgs, busy, open])

  async function send(raw: string) {
    const content = raw.trim()
    if (!content || busy) return
    const next: Msg[] = [...msgs, { role: 'user', content }]
    setMsgs(next); setText(''); setBusy(true)
    try {
      const r = await postJSON<{ reply: string }>('/api/agent', { messages: next.slice(1), sessionId: sessionId() })
      setMsgs([...next, { role: 'assistant', content: r.reply }])
    } catch (e) {
      setMsgs([...next, { role: 'assistant', content: e instanceof Error ? e.message : 'The assistant is unavailable right now. You can use the contact form below.' }])
    } finally { setBusy(false) }
  }

  return (
    <div className="fixed bottom-5 right-5 z-40 sm:bottom-7 sm:right-7">
      {open && (
        <section aria-label="IS LOOPX assistant" className="glass mb-4 flex h-[min(520px,calc(100dvh-7rem))] w-[min(380px,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-3xl bg-deep/95 shadow-[0_30px_80px_-20px_rgba(0,0,0,.8)]">
          <header className="flex items-center justify-between border-b border-white/10 px-5 py-4">
            <div className="flex items-center gap-3">
              <img src="/assets/logo-256.png" alt="" width={32} height={32} className="h-8 w-8 rounded-full" />
              <div><p className="text-sm font-semibold">IS LOOPX Assistant</p><p className="text-xs text-emerald">AI agent · online</p></div>
            </div>
            <button onClick={() => setOpen(false)} aria-label="Close assistant" className="grid h-8 w-8 place-items-center rounded-full hover:bg-white/10">✕</button>
          </header>
          <div className="scroll-thin flex-1 space-y-3 overflow-y-auto px-4 py-4" aria-live="polite">
            {msgs.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : ''}`}>
                <p className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${m.role === 'user' ? 'bg-emerald text-ink' : 'bg-white/[0.07] text-white'}`}>{m.content}</p>
              </div>
            ))}
            {busy && <div className="flex gap-1.5 px-2 py-3" aria-label="Assistant is typing">{[0, 1, 2].map((d) => <span key={d} className="pulse-dot h-2 w-2 rounded-full bg-emerald" style={{ animationDelay: `${d * 0.25}s` }} />)}</div>}
            {msgs.length === 1 && (
              <div className="flex flex-wrap gap-2 pt-2">{SUGGEST.map((s) => <button key={s} onClick={() => send(s)} className="rounded-full border border-emerald/40 px-3 py-1.5 text-xs text-mist transition hover:bg-emerald/10 hover:text-white">{s}</button>)}</div>
            )}
            <div ref={end} />
          </div>
          <form onSubmit={(e) => { e.preventDefault(); send(text) }} className="flex gap-2 border-t border-white/10 p-3">
            <label className="sr-only" htmlFor="agent-input">Message</label>
            <input id="agent-input" value={text} onChange={(e) => setText(e.target.value)} maxLength={600} placeholder="Type your question…" className="field !py-2.5" />
            <button disabled={busy || !text.trim()} className="btn btn-primary !px-4 !py-2.5" aria-label="Send message">Send</button>
          </form>
        </section>
      )}
      <button onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? 'Close assistant' : 'Open IS LOOPX assistant'} className="ml-auto grid h-14 w-14 place-items-center rounded-full bg-emerald text-ink shadow-[0_0_40px_-4px_rgba(101,184,137,.8)] transition hover:scale-105">
        <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" /><path d="M9 11h.01M12 11h.01M15 11h.01" /></svg>
      </button>
    </div>
  )
}
