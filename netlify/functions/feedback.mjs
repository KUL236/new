import { dbMessage, json, db, ipHash, clean, validEmail, rateLimited, looksLikeBot } from './_lib.mjs'

export default async (req) => {
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405)
  let body
  try { body = await req.json() } catch { return json({ error: 'Invalid request' }, 400) }
  if (looksLikeBot(body)) return json({ ok: true })

  const rating = Number(body.rating)
  const email = clean(body.email, 200).toLowerCase()
  const row = {
    name: clean(body.name, 120) || null,
    email: email || null,
    rating,
    message: clean(body.message, 3000),
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return json({ error: 'Please choose a rating.' }, 400)
  if (row.message.length < 3) return json({ error: 'Please write a short message.' }, 400)
  if (email && !validEmail(email)) return json({ error: 'That email address looks invalid.' }, 400)

  const client = db()
  if (!client) return json({ error: 'Server not configured: add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Netlify environment variables, then redeploy.' }, 500)
  const hash = ipHash(req)
  if (await rateLimited(client, 'feedback', hash, 5, 60)) return json({ error: 'Too many requests. Please try again later.' }, 429)

  const { error } = await client.from('feedback').insert({ ...row, ip_hash: hash })
  if (error) { console.error(error); return json({ error: dbMessage(error) || 'Could not save your feedback.' }, 500) }
  return json({ ok: true })
}
