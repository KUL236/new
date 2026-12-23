import { json, db, dbMessage } from './_lib.mjs'

// Open https://YOUR-SITE/api/health to check the setup (never shows secret values)
export default async () => {
  const env = {
    SUPABASE_URL: !!process.env.SUPABASE_URL,
    SUPABASE_SERVICE_ROLE_KEY: !!process.env.SUPABASE_SERVICE_ROLE_KEY,
    IP_HASH_SALT: !!process.env.IP_HASH_SALT,
    GROQ_API_KEY: !!process.env.GROQ_API_KEY,
  }
  let database = 'not configured'
  const client = db()
  if (client) {
    const tables = {}
    for (const t of ['inquiries', 'feedback', 'chat_logs']) {
      // A real GET: HEAD responses have no body, so the error text would be lost
      const { error } = await client.from(t).select('id').limit(1)
      tables[t] = error ? dbMessage(error) || error.message : 'ok'
    }
    database = tables
  }
  return json({ functions: 'running', env, database })
}
