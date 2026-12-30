import { useEffect, useState } from 'react'
import { byId, entries } from '../data/celestialBodies'

export const system = '#/system'
export const portfolio = '#/portfolio'
export const focus = (id: string) => system + '/' + id
export const study = (id: string) => '#/project/' + id

export function go(url: string) {
  if (location.hash === url) return
  history.pushState({ aoki: true }, '', url)
  window.dispatchEvent(new Event('hashchange'))
}

export function back() {
  if (history.state?.aoki) history.back()
  else {
    const [, view, id] = location.hash.split('/')
    const body = byId[id]
    go(view === 'project' ? portfolio : body?.type === 'moon' ? focus(body.parentId!) : system)
  }
}

export function useRoute() {
  const [url, setUrl] = useState(location.hash)
  useEffect(() => {
    const change = () => setUrl(location.hash)
    window.addEventListener('hashchange', change)
    return () => window.removeEventListener('hashchange', change)
  }, [])
  const [, view, id] = url.split('/')
  return {
    url,
    body: view === 'system' ? byId[id] : undefined,
    project: view === 'project' ? entries[id] : undefined,
    conventional: view === 'portfolio',
    section: id,
  }
}
