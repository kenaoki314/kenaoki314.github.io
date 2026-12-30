import { lazy, Suspense, type ReactNode } from 'react'
import { go, study } from '../hooks/useRoute'
import type { Entry } from '../types'
import { registry, publicPath, interactive } from './data/registry'
import { Boundary } from './Stage'
import { Timeline } from './Timeline'
import './engineering.css'
const Assembly = lazy(() => import('./viewer/Assembly'))
const Operate = lazy(() => import('./simulations/Operate'))
const Magnetic = lazy(() => import('./simulations/Magnetic'))
const OrbitLab = lazy(() => import('./simulations/OrbitLab'))
const Results = lazy(() => import('./simulations/Results'))
const Venus = lazy(() => import('./simulations/Venus'))
const mode = () => location.hash.split('/')[3]
export function ProjectModes({ entry }: { entry: Entry }) {
  const id = entry.id,
    exp = registry[id]
  return (
    <div className="modes">
      {['Overview', 'Interactive', ...(exp.timeline ? ['Development'] : [])].map((label, i) => (
        <button
          key={label}
          aria-pressed={i ? mode() === label.toLowerCase() : !mode()}
          onClick={() => go(study(id) + (i ? '/' + label.toLowerCase() : ''))}
        >
          {i === 1 ? 'Demo' : label}
        </button>
      ))}
    </div>
  )
}
export function LabView({
  entry,
  webgl,
  overview,
}: {
  entry: Entry
  webgl: boolean
  overview: ReactNode
}) {
  const exp = registry[entry.id],
    which = mode()
  if (which === 'development' && exp.timeline) return <Timeline items={exp.timeline} />
  if (which !== 'interactive') return overview
  const fallback = (
    <>
      <p>3D inspection unavailable. Review the project below.</p>
      {overview}
    </>
  )
  return (
    <>
      <div className="labTitle">
        <h1>{entry.title}</h1>
        {exp.operation && (
          <div className="tools">
            {['Inspect', 'Operate'].map((v, i) => (
              <button
                key={v}
                aria-pressed={Number(location.hash.endsWith('/operate')) === i}
                onClick={() => go(interactive(entry.id) + (i ? '/operate' : ''))}
              >
                {v}
              </button>
            ))}
          </div>
        )}
      </div>
      <p className="demoNotice">
        Illustrative demo ·{' '}
        {exp.operation
          ? 'The model and course are reconstructions. The official time comes from the competition.'
          : exp.type === 'descent'
            ? 'This educational scene is independent of the incoming internship.'
            : 'The example below illustrates the subject. It uses no project measurements.'}
        <button onClick={() => go(study(entry.id))}>
          {entry.figures ? 'See my project figures' : 'View project overview'}
        </button>
      </p>
      <Boundary fallback={fallback}>
        <Suspense fallback={<p role="status">Opening workspace…</p>}>
          {exp.type === 'cfd' || exp.type === 'topology' ? (
            <Results exp={exp} />
          ) : !webgl ? (
            fallback
          ) : exp.type === 'descent' ? (
            <Venus />
          ) : exp.type === 'magnetic' ? (
            <Magnetic exp={exp} />
          ) : exp.type === 'orbit' ? (
            <OrbitLab exp={exp} />
          ) : exp.assembly && publicPath(exp.assembly.source) ? (
            exp.operation && location.hash.endsWith('/operate') ? (
              <Operate url={publicPath(exp.assembly.source)!} />
            ) : (
              <Assembly assembly={exp.assembly} />
            )
          ) : (
            overview
          )}
        </Suspense>
      </Boundary>
    </>
  )
}
