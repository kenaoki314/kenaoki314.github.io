import { lazy, Suspense, Component, useEffect, useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { Navigation } from './components/ui/Navigation'
import { CaseStudy } from './components/ui/Details'
import { Starfield } from './components/scene/Starfield'
import { SystemView } from './pages/SystemView'
import { PortfolioView } from './pages/PortfolioView'
import { back, useRoute } from './hooks/useRoute'
import type { Category } from './types'
import '@fontsource-variable/inter'
import '@fontsource-variable/space-grotesk'
import { Mission } from './pages/Mission'
import '@fontsource/ibm-plex-mono/400.css'
import './styles/theme.css'
import './styles/global.css'

const Remote = lazy(() => import('./pages/Remote'))
class SceneBoundary extends Component<{ children: ReactNode; fail: () => void }, { error: boolean }> {
  state = { error: false }
  static getDerivedStateFromError() {
    return { error: true }
  }
  componentDidCatch() {
    this.props.fail()
  }
  render() {
    return this.state.error ? null : this.props.children
  }
}

function canRender() {
  try {
    const gl = document.createElement('canvas').getContext('webgl2')
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
    return !!gl
  } catch {
    return false
  }
}

function App() {
  const { url, body, conventional, section, project } = useRoute()
  const [webgl, setWebgl] = useState(canRender)
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [paused, setPaused] = useState(reduced)
  const [filter, setFilter] = useState<Category | 'All'>('All')
  const mission = url === '#/mission'
  const inScene = !mission && !project && !conventional && webgl
  useEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)')
    const change = () => {
      setReduced(preference.matches)
      if (preference.matches) setPaused(true)
    }
    preference.addEventListener('change', change)
    return () => preference.removeEventListener('change', change)
  }, [])
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && (body || mission || conventional || project || !url)) back()
    }
    window.addEventListener('keydown', key)
    document.title =
      (project?.title ?? body?.name ?? (conventional ? 'Portfolio' : 'Ken Aoki')) + ' · The Aoki System'
    if (conventional && section) document.getElementById(section)?.scrollIntoView()
    else window.scrollTo(0, 0)
    return () => window.removeEventListener('keydown', key)
  }, [url, body, conventional, section, project])
  const fail = () => setWebgl(false)
  if (webgl && /^#\/(deep|dock)(\/|$)/.test(url))
    return (
      <SceneBoundary fail={fail}>
        <Suspense
          fallback={
            <a className="loading" href="#/system">
              Return to system
            </a>
          }
        >
          <Remote {...{ url, reduced, paused, setPaused }} />
        </Suspense>
      </SceneBoundary>
    )
  return (
    <>
      <Starfield />
      <Navigation webgl={webgl} inScene={inScene} />
      {mission ? (
        <Mission webgl={webgl} />
      ) : project ? (
        <CaseStudy entry={project} webgl={webgl} />
      ) : inScene ? (
        <SceneBoundary fail={fail}>
          <SystemView
            body={body}
            welcome={!url || url === '#/'}
            paused={paused}
            setPaused={setPaused}
            reduced={reduced}
            fail={fail}
          />
        </SceneBoundary>
      ) : (
        <PortfolioView webgl={webgl} filter={filter} setFilter={setFilter} />
      )}
    </>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
