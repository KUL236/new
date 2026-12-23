import { createClient } from '@supabase/supabase-js'
import { createHash } from 'node:crypto'

export const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  })

export function db() {
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) return null
  return createClient(url, key, { auth: { persistSession: false } })
}

export function ipHash(req) {
  const ip =
    req.headers.get('x-nf-client-connection-ip') ||
    (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() ||
    'unknown'
  return createHash('sha256').update(ip + (process.env.IP_HASH_SALT || 'is-loopx')).digest('hex').slice(0, 32)
}

export const clean = (v, max) =>
  typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max) : ''

export const validEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e) && e.length <= 200

// Returns true when this visitor has made `limit`+ requests in the last `minutes`
export async function rateLimited(client, table, hash, limit, minutes) {
  const since = new Date(Date.now() - minutes * 60_000).toISOString()
  const { count } = await client
    .from(table)
    .select('id', { count: 'exact', head: true })
    .eq('ip_hash', hash)
    .gte('created_at', since)
  return (count ?? 0) >= limit
}

// Shared anti-spam checks: honeypot + a human-speed check
export function looksLikeBot(body) {
  if (body.website) return true // honeypot field must stay empty
  const started = Number(body.startedAt)
  if (!started || Date.now() - started < 2500) return true // submitted faster than a human could
  return false
}

// Turns common Supabase setup mistakes into a message the site owner can act on
export function dbMessage(error) {
  const c = error?.code || ''
  const m = (error?.message || '').toLowerCase()
  if (c === '42P01' || c === 'PGRST205' || m.includes('could not find the table')) return 'Database tables are missing. Run 01_schema.sql in the Supabase SQL Editor.'
  if (m.includes('permission denied')) return 'Database permissions are missing. Run 04_grants.sql in the Supabase SQL Editor.'
  if (c === '42501' || m.includes('row-level security')) return 'Wrong Supabase key on the server. Use the service_role key in SUPABASE_SERVICE_ROLE_KEY.'
  if (m.includes('invalid api key') || m.includes('jwt')) return 'Invalid Supabase key on the server. Check SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.'
  if (m.includes('fetch failed') || m.includes('enotfound')) return 'Cannot reach Supabase. Check SUPABASE_URL.'
  return null
}
