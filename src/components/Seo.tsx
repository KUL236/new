import { useEffect } from 'react'

const DEFAULT_DESC = 'IS LOOPX builds intelligent AI solutions, custom software, modern websites, mobile applications and business automation systems.'

function setMeta(sel: string, attr: string, key: string, value: string) {
  let el = document.head.querySelector<HTMLMetaElement>(sel)
  if (!el) { el = document.createElement('meta'); el.setAttribute(attr, key); document.head.appendChild(el) }
  el.setAttribute('content', value)
}

export default function Seo({ title, description = DEFAULT_DESC, noindex = false }: { title: string; description?: string; noindex?: boolean }) {
  useEffect(() => {
    document.title = title
    setMeta('meta[name="description"]', 'name', 'description', description)
    setMeta('meta[property="og:title"]', 'property', 'og:title', title)
    setMeta('meta[property="og:description"]', 'property', 'og:description', description)
    setMeta('meta[name="robots"]', 'name', 'robots', noindex ? 'noindex,nofollow' : 'index,follow')
  }, [title, description, noindex])
  return null
}
