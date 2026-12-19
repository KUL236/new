import { useCallback, useEffect, useMemo, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../../lib/supabase'
import Seo from '../../components/Seo'

type Inquiry = { id: string; created_at: string; full_name: string; email: string; company: string | null; project_type: string; message: string; status: string; admin_notes: string | null }
type Feedback = { id: string; created_at: string; name: string | null; email: string | null; rating: number; message: string; status: string; admin_notes: string | null }
type Chat = { id: string; created_at: string; session_id: string; user_message: string; agent_reply: string }
type Tab = 'overview' | 'inquiries' | 'feedback' | 'chats'

const fmt = (d: string) => new Date(d).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })

function toCSV(rows: Record<string, unknown>[]) {
  if (!rows.length) return ''
  const keys = Object.keys(rows[0])
  const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`
  return [keys.join(','), ...rows.map((r) => keys.map((k) => esc(r[k])).join(','))].join('\n')
}
function download(name: string, rows: Record<string, unknown>[]) {
  const url = URL.createObjectURL(new Blob([toCSV(rows)], { type: 'text/csv' }))
  const a = document.createElement('a'); a.href = url; a.download = name; a.click(); URL.revokeObjectURL(url)
}

function Login({ onDone }: { onDone: () => void }) {
  const [email, setEmail] = useState(''); const [pw, setPw] = useState('')
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false)
  async function submit(e: React.FormEvent) {
    e.preventDefault(); if (!supabase) return
    setBusy(true); setErr('')
    const { data, error } = await supabase.auth.signInWithPassword({ email, password: pw })
    if (error || !data.user) { setErr(error?.message || 'Sign in failed'); setBusy(false); return }
    const { data: row } = await supabase.from('admin_users').select('user_id').eq('user_id', data.user.id).maybeSingle()
    if (!row) { await supabase.auth.signOut(); setErr('This account is not an administrator.'); setBusy(false); return }
    onDone()
  }
  return (
    <div className="circuit-bg grid min-h-screen place-items-center px-5">
      <form onSubmit={submit} className="glass w-full max-w-sm space-y-5 rounded-3xl p-8">
        <img src="/assets/logo-256.png" alt="IS LOOPX" width={64} height={64} className="mx-auto h-16 w-16 rounded-full" />
        <h1 className="text-center font-display text-xl font-bold">Admin sign in</h1>
        <div><label htmlFor="a-email" className="mb-2 block text-sm">Email</label><input id="a-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="field" autoComplete="username" /></div>
        <div><label htmlFor="a-pw" className="mb-2 block text-sm">Password</label><input id="a-pw" type="password" required value={pw} onChange={(e) => setPw(e.target.value)} className="field" autoComplete="current-password" /></div>
        {err && <p role="alert" className="text-sm text-red-300">{err}</p>}
        <button disabled={busy} className="btn btn-primary w-full">{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
    </div>
  )
}

function Stat({ label, value, hint }: { label: string; value: string | number; hint?: string }) {
  return <div className="glass rounded-2xl p-6"><p className="text-sm text-mist">{label}</p><p className="mt-2 font-display text-4xl font-bold">{value}</p>{hint && <p className="mt-1 text-xs text-emerald">{hint}</p>}</div>
}

function Stars({ n }: { n: number }) {
  return <span aria-label={`${n} out of 5`} className="text-emerald">{'★'.repeat(n)}<span className="text-white/20">{'★'.repeat(5 - n)}</span></span>
}

export default function Admin() {
  const [session, setSession] = useState<Session | null>(null)
  const [ready, setReady] = useState(false)
  const [isAdmin, setIsAdmin] = useState(false)
  const [tab, setTab] = useState<Tab>('overview')
  const [inq, setInq] = useState<Inquiry[]>([])
  const [fb, setFb] = useState<Feedback[]>([])
  const [chats, setChats] = useState<Chat[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('all')
  const [openId, setOpenId] = useState<string | null>(null)

  const checkAdmin = useCallback(async (s: Session | null) => {
    setSession(s)
    if (!s || !supabase) { setIsAdmin(false); setReady(true); return }
    const { data } = await supabase.from('admin_users').select('user_id').eq('user_id', s.user.id).maybeSingle()
    setIsAdmin(!!data); setReady(true)
  }, [])

  useEffect(() => {
    if (!supabase) { setReady(true); return }
    supabase.auth.getSession().then(({ data }) => checkAdmin(data.session))
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => { checkAdmin(s) })
    return () => sub.subscription.unsubscribe()
  }, [checkAdmin])

  const load = useCallback(async () => {
    if (!supabase) return
    setLoading(true); setError('')
    const [a, b, c] = await Promise.all([
      supabase.from('inquiries').select('*').order('created_at', { ascending: false }).limit(500),
      supabase.from('feedback').select('*').order('created_at', { ascending: false }).limit(500),
      supabase.from('chat_logs').select('*').order('created_at', { ascending: false }).limit(1000),
    ])
    const e = a.error || b.error || c.error
    if (e) setError(e.message)
    setInq((a.data as Inquiry[]) || []); setFb((b.data as Feedback[]) || []); setChats((c.data as Chat[]) || [])
    setLoading(false)
  }, [])
  useEffect(() => { if (isAdmin) load() }, [isAdmin, load])

  async function update(table: 'inquiries' | 'feedback', id: string, patch: Record<string, unknown>) {
    if (!supabase) return
    const { error: e } = await supabase.from(table).update(patch).eq('id', id)
    if (e) { setError(e.message); return }
    if (table === 'inquiries') setInq((r) => r.map((x) => (x.id === id ? { ...x, ...patch } as Inquiry : x)))
    else setFb((r) => r.map((x) => (x.id === id ? { ...x, ...patch } as Feedback : x)))
  }
  async function remove(table: 'inquiries' | 'feedback' | 'chat_logs', ids: string[]) {
    if (!supabase || !window.confirm('Delete permanently? This cannot be undone.')) return
    const { error: e } = await supabase.from(table).delete().in('id', ids)
    if (e) { setError(e.message); return }
    if (table === 'inquiries') setInq((r) => r.filter((x) => !ids.includes(x.id)))
    if (table === 'feedback') setFb((r) => r.filter((x) => !ids.includes(x.id)))
    if (table === 'chat_logs') setChats((r) => r.filter((x) => !ids.includes(x.id)))
  }

  const sessions = useMemo(() => {
    const m = new Map<string, Chat[]>()
    ;[...chats].reverse().forEach((c) => m.set(c.session_id, [...(m.get(c.session_id) || []), c]))
    return [...m.entries()].sort((a, b) => b[1][b[1].length - 1].created_at.localeCompare(a[1][a[1].length - 1].created_at))
  }, [chats])

  if (!supabase) {
    return <div className="grid min-h-screen place-items-center px-6 text-center"><div className="max-w-md"><Seo title="Admin | IS LOOPX" noindex /><h1 className="font-display text-2xl font-bold">Supabase is not configured</h1><p className="mt-3 text-mist">Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your Netlify environment variables, then redeploy.</p></div></div>
  }
  if (!ready) return <div className="grid min-h-screen place-items-center text-mist">Loading…</div>
  if (!session || !isAdmin) return <><Seo title="Admin | IS LOOPX" noindex /><Login onDone={() => supabase!.auth.getSession().then(({ data }) => checkAdmin(data.session))} /></>

  const newInq = inq.filter((i) => i.status === 'new').length
  const avg = fb.length ? (fb.reduce((s, f) => s + f.rating, 0) / fb.length).toFixed(1) : '–'
  const inqShown = inq.filter((i) => filter === 'all' || i.status === filter)
  const fbShown = fb.filter((f) => filter === 'all' || f.status === filter)

  const TABS: [Tab, string, number?][] = [['overview', 'Overview'], ['inquiries', 'Inquiries', newInq], ['feedback', 'Feedback'], ['chats', 'Agent chats']]

  return (
    <div className="min-h-screen bg-ink">
      <Seo title="Admin | IS LOOPX" noindex />
      <header className="sticky top-0 z-20 border-b border-white/10 bg-ink/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-3">
          <div className="flex items-center gap-3"><img src="/assets/logo-256.png" alt="" width={36} height={36} className="h-9 w-9 rounded-full" /><span className="font-display font-bold tracking-widest">IS LOOPX <span className="text-emerald">ADMIN</span></span></div>
          <div className="flex items-center gap-2 text-sm">
            <span className="hidden text-mist sm:inline">{session.user.email}</span>
            <button onClick={load} className="btn btn-ghost !px-4 !py-2">{loading ? 'Refreshing…' : 'Refresh'}</button>
            <button onClick={() => supabase!.auth.signOut()} className="btn btn-ghost !px-4 !py-2">Sign out</button>
          </div>
        </div>
        <nav className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-5" aria-label="Admin sections">
          {TABS.map(([k, label, badge]) => (
            <button key={k} onClick={() => { setTab(k); setFilter('all'); setOpenId(null) }} className={`whitespace-nowrap border-b-2 px-4 py-3 text-sm font-medium transition ${tab === k ? 'border-emerald text-white' : 'border-transparent text-mist hover:text-white'}`}>
              {label}{badge ? <span className="ml-2 rounded-full bg-emerald px-2 py-0.5 text-xs text-ink">{badge}</span> : null}
            </button>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-8">
        {error && <p role="alert" className="mb-6 rounded-xl border border-red-300/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">{error}</p>}

        {tab === 'overview' && (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Stat label="Total inquiries" value={inq.length} hint={`${newInq} new`} />
              <Stat label="Feedback entries" value={fb.length} />
              <Stat label="Average rating" value={avg} hint={fb.length ? 'out of 5' : undefined} />
              <Stat label="Agent conversations" value={sessions.length} hint={`${chats.length} messages`} />
            </div>
            <h2 className="mt-10 font-display text-lg font-bold">Latest inquiries</h2>
            <div className="mt-4 space-y-3">
              {inq.slice(0, 5).map((i) => (
                <button key={i.id} onClick={() => { setTab('inquiries'); setOpenId(i.id) }} className="glass flex w-full items-center justify-between gap-4 rounded-xl p-4 text-left hover:border-emerald/40">
                  <span><span className="block font-medium">{i.full_name} <span className="text-mist">· {i.project_type}</span></span><span className="line-clamp-1 text-sm text-mist">{i.message}</span></span>
                  <span className="shrink-0 text-xs text-mist">{fmt(i.created_at)}</span>
                </button>
              ))}
              {!inq.length && <p className="text-mist">No inquiries yet. New project inquiries appear here.</p>}
            </div>
          </>
        )}

        {tab === 'inquiries' && (
          <>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <select value={filter} onChange={(e) => setFilter(e.target.value)} className="field !w-auto" aria-label="Filter by status">
                <option value="all">All statuses</option><option value="new">New</option><option value="in_progress">In progress</option><option value="done">Done</option><option value="spam">Spam</option>
              </select>
              <button className="btn btn-ghost !py-2" onClick={() => download('inquiries.csv', inqShown as unknown as Record<string, unknown>[])}>Export CSV</button>
            </div>
            <div className="space-y-3">
              {inqShown.map((i) => (
                <div key={i.id} className={`glass rounded-2xl ${openId === i.id ? 'border-emerald/50' : ''}`}>
                  <button className="flex w-full flex-wrap items-center justify-between gap-3 p-5 text-left" onClick={() => setOpenId(openId === i.id ? null : i.id)} aria-expanded={openId === i.id}>
                    <span><span className="block font-semibold">{i.full_name}{i.company ? <span className="font-normal text-mist"> · {i.company}</span> : null}</span><span className="text-sm text-mist">{i.project_type} · {fmt(i.created_at)}</span></span>
                    <span className={`rounded-full px-3 py-1 text-xs ${i.status === 'new' ? 'bg-emerald text-ink' : 'border border-white/15 text-mist'}`}>{i.status.replace('_', ' ')}</span>
                  </button>
                  {openId === i.id && (
                    <div className="space-y-4 border-t border-white/10 p-5">
                      <p><a className="text-emerald underline" href={`mailto:${i.email}`}>{i.email}</a></p>
                      <p className="whitespace-pre-wrap text-mist">{i.message}</p>
                      <div className="grid gap-4 sm:grid-cols-[200px_1fr]">
                        <div><label className="mb-2 block text-xs text-mist">Status</label>
                          <select value={i.status} onChange={(e) => update('inquiries', i.id, { status: e.target.value })} className="field">
                            <option value="new">New</option><option value="in_progress">In progress</option><option value="done">Done</option><option value="spam">Spam</option>
                          </select></div>
                        <div><label className="mb-2 block text-xs text-mist">Private notes</label>
                          <textarea defaultValue={i.admin_notes || ''} rows={2} className="field" onBlur={(e) => e.target.value !== (i.admin_notes || '') && update('inquiries', i.id, { admin_notes: e.target.value })} /></div>
                      </div>
                      <button onClick={() => remove('inquiries', [i.id])} className="text-sm text-red-300 hover:text-red-200">Delete inquiry</button>
                    </div>
                  )}
                </div>
              ))}
              {!inqShown.length && <p className="text-mist">Nothing here.</p>}
            </div>
          </>
        )}

        {tab === 'feedback' && (
          <>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <select value={filter} onChange={(e) => setFilter(e.target.value)} className="field !w-auto" aria-label="Filter by status">
                <option value="all">All</option><option value="new">New</option><option value="reviewed">Reviewed</option><option value="archived">Archived</option>
              </select>
              <button className="btn btn-ghost !py-2" onClick={() => download('feedback.csv', fbShown as unknown as Record<string, unknown>[])}>Export CSV</button>
            </div>
            <div className="space-y-3">
              {fbShown.map((f) => (
                <div key={f.id} className="glass rounded-2xl p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2"><Stars n={f.rating} /><span className="text-xs text-mist">{fmt(f.created_at)}</span></div>
                  <p className="mt-3 whitespace-pre-wrap">{f.message}</p>
                  <p className="mt-2 text-sm text-mist">{f.name || 'Anonymous'}{f.email ? <> · <a className="text-emerald underline" href={`mailto:${f.email}`}>{f.email}</a></> : null}</p>
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <select value={f.status} onChange={(e) => update('feedback', f.id, { status: e.target.value })} className="field !w-auto !py-2" aria-label="Status"><option value="new">New</option><option value="reviewed">Reviewed</option><option value="archived">Archived</option></select>
                    <button onClick={() => remove('feedback', [f.id])} className="text-sm text-red-300 hover:text-red-200">Delete</button>
                  </div>
                </div>
              ))}
              {!fbShown.length && <p className="text-mist">No feedback yet.</p>}
            </div>
          </>
        )}

        {tab === 'chats' && (
          <div className="space-y-3">
            {sessions.map(([sid, items]) => (
              <details key={sid} className="glass rounded-2xl p-5">
                <summary className="cursor-pointer text-sm"><span className="font-medium">{items[0].user_message.slice(0, 80)}</span> <span className="text-mist">· {items.length} message{items.length > 1 ? 's' : ''} · {fmt(items[items.length - 1].created_at)}</span></summary>
                <div className="mt-4 space-y-3 text-sm">
                  {items.map((c) => (<div key={c.id}><p><span className="text-emerald">Visitor:</span> {c.user_message}</p><p className="text-mist"><span className="text-white">Agent:</span> {c.agent_reply}</p></div>))}
                </div>
                <button onClick={() => remove('chat_logs', items.map((c) => c.id))} className="mt-4 text-sm text-red-300 hover:text-red-200">Delete conversation</button>
              </details>
            ))}
            {!sessions.length && <p className="text-mist">No agent conversations yet.</p>}
          </div>
        )}
      </main>
    </div>
  )
}
