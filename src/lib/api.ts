export async function postJSON<T = { ok?: boolean; error?: string; reply?: string }>(url: string, body: unknown): Promise<T> {
  let res: Response
  try {
    res = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
  } catch {
    throw new Error('Network error. Check your connection and try again.')
  }
  const text = await res.text()
  let data: any = {}
  try { data = JSON.parse(text) } catch { /* not JSON */ }
  if (!res.ok && (res.status === 404 || res.status === 405 || !text.trim().startsWith('{'))) throw new Error('The server function is not running. Deploy with GitHub or Netlify CLI (not drag-and-drop), then open /api/health to check.')
  if (!res.ok) throw new Error(data?.error || 'Something went wrong. Please try again.')
  return data as T
}
