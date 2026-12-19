import { json, db, ipHash, clean, rateLimited } from './_lib.mjs'

const SYSTEM = `You are the website assistant for IS LOOPX, an AI and technology company.
Tagline: "Building the Future with Intelligence."
Services: AI development (AI agents, AI integration, custom AI apps, intelligent systems); software development (websites, web apps, Android apps, custom software, dashboards); business automation (workflow automation, API integrations, AI-powered workflows, system integration).
Projects: Karewa Honey (client website), Goonj (own entertainment app: songs, movies, live TV, chat rooms), Pixi / Agent OS (own autonomous AI agent and automation platform), AI Privacy Auditor (concept, in development).
Contact: contactishvitainnovations@gmail.com, or the contact form on the website.
Rules: be concise, friendly, professional. Never invent prices, timelines, clients, statistics or testimonials. If asked about pricing or timelines, say it depends on the project and invite them to send an inquiry through the contact form. Only discuss IS LOOPX and general questions about its services. Reply in the visitor's language (English, Hindi or Hinglish).`

const FAQ = [
  [/price|cost|quote|budget|charge|rate/i, 'Pricing depends on the scope of the project. Tell us what you want to build using the contact form on this page and we will respond with a proper estimate.'],
  [/ai|agent|automation|automate|workflow/i, 'We build AI agents, AI integrations, custom AI apps and business automation, including API integrations and AI-powered workflows. Our own Agent OS / Pixi platform is an example. What would you like to automate?'],
  [/website|web|app|android|mobile|software|dashboard/i, 'We develop websites, web applications, Android apps, dashboards and custom software. Share a short description in the contact form and we will get back to you.'],
  [/goonj/i, 'Goonj is our own entertainment app for songs, movies, live TV and chat rooms with friends. You can find it in the Our Work section.'],
  [/karewa|honey/i, 'Karewa Honey is a client website project we developed. See it in Our Work, with a link to the live site.'],
  [/contact|email|reach|talk|hire|start/i, 'You can reach us at contactishvitainnovations@gmail.com or use the contact form at the bottom of the page.'],
]
const fallback = (q) => (FAQ.find(([re]) => re.test(q)) || [null, 'I can tell you about IS LOOPX services, our projects, or help you start an inquiry. What would you like to know?'])[1]

export default async (req) => {
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405)
  let body
  try { body = await req.json() } catch { return json({ error: 'Invalid request' }, 400) }

  const msgs = (Array.isArray(body.messages) ? body.messages : [])
    .slice(-10)
    .map((m) => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: clean(m.content, 1200) }))
    .filter((m) => m.content)
  const last = msgs[msgs.length - 1]
  if (!last || last.role !== 'user') return json({ error: 'No message' }, 400)

  const client = db()
  const hash = ipHash(req)
  if (client && (await rateLimited(client, 'chat_logs', hash, 20, 10))) {
    return json({ reply: 'You are sending messages very quickly. Please wait a moment and try again.' }, 429)
  }

  let reply = ''
  const key = process.env.GROQ_API_KEY
  if (key) {
    try {
      const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${key}` },
        body: JSON.stringify({
          model: process.env.AGENT_MODEL || 'openai/gpt-oss-20b',
          temperature: 0.4,
          max_tokens: 350,
          messages: [{ role: 'system', content: SYSTEM }, ...msgs],
        }),
      })
      const data = await r.json()
      reply = clean(data?.choices?.[0]?.message?.content || '', 1500)
    } catch (e) { console.error('agent llm error', e) }
  }
  if (!reply) reply = fallback(last.content)

  if (client) {
    const sid = clean(body.sessionId, 64) || 'anon'
    await client.from('chat_logs').insert({ session_id: sid, user_message: last.content, agent_reply: reply, ip_hash: hash })
  }
  return json({ reply })
}
