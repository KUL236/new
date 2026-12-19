import { dbMessage, json, db, ipHash, clean, validEmail, rateLimited, looksLikeBot } from './_lib.mjs'

const TYPES = ['AI Development', 'Software Development', 'Website Development', 'Mobile Application', 'Business Automation', 'Other']

export default async (req) => {
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405)
  let body
  try { body = await req.json() } catch { return json({ error: 'Invalid request' }, 400) }

  // Bots get a fake success so they learn nothing
  if (looksLikeBot(body)) return json({ ok: true })

  const row = {
    full_name: clean(body.fullName, 120),
    email: clean(body.email, 200).toLowerCase(),
    company: clean(body.company, 160) || null,
    project_type: clean(body.projectType, 60),
    message: clean(body.message, 5000),
  }
  if (row.full_name.length < 2) return json({ error: 'Please enter your full name.' }, 400)
  if (!validEmail(row.email)) return json({ error: 'Please enter a valid email address.' }, 400)
  if (!TYPES.includes(row.project_type)) return json({ error: 'Please choose a project type.' }, 400)
  if (row.message.length < 10) return json({ error: 'Please describe your project in at least 10 characters.' }, 400)

  const client = db()
  if (!client) return json({ error: 'Server not configured: add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Netlify environment variables, then redeploy.' }, 500)
  const hash = ipHash(req)
  if (await rateLimited(client, 'inquiries', hash, 5, 60)) return json({ error: 'Too many requests. Please try again later.' }, 429)

  const { error } = await client.from('inquiries').insert({ ...row, ip_hash: hash })
  if (error) { console.error(error); return json({ error: dbMessage(error) || 'Could not save your inquiry. Please email us directly.' }, 500) }
  return json({ ok: true })
}
