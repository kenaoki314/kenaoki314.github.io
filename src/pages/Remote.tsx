import { lazy, Suspense, useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Starfield } from '../components/scene/Starfield'
import { Transfer } from '../components/scene/Transfer'
import { go, system, portfolio, study } from '../hooks/useRoute'
import { registry, interactive } from '../engineering/data/registry'
import { entries } from '../data/celestialBodies'
import { horizon } from '../data/ambitions'
import '../styles/remote.css'
const Worlds = lazy(() => import('../components/scene/Worlds'))
const Surface = lazy(() => import('../components/scene/LunarView'))
const home = '#/deep'
function replace(url: string) {
  history.replaceState(history.state, '', url)
  window.dispatchEvent(new Event('hashchange'))
}
export default function Remote({
  url,
  reduced,
  paused,
  setPaused,
}: {
  url: string
  reduced: boolean
  paused: boolean
  setPaused: (b: boolean) => void
}) {
  const [, view, id, scene] = url.split('/'),
    dock = view === 'dock',
    transfer = dock || id === 'transfer'
  const [phase, report] = useState('AOKI-01')
  const goal = horizon.goals.find((g) => g.id === id),
    landed = goal?.celestialAppearance.landing && scene === 'surface'
  const finish = () => {
    if (location.hash === url) replace(dock && registry[id] ? interactive(id) : home)
  }
  useEffect(() => {
    if (transfer && reduced) finish()
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') go(goal ? home : system)
    }
    window.addEventListener('keydown', key)
    document.title =
      (dock ? (registry[id]?.station ?? 'Docking') : (goal?.name ?? horizon.title)) +
      ' · The Aoki System'
    return () => window.removeEventListener('keydown', key)
  }, [url, reduced])
  const loading = (
    <a href={home} className="loading">
      Return to orbit
    </a>
  )
  return (
    <main className={'remote ' + (landed ? 'landed' : '')}>
      {!landed && <Starfield />}
      {transfer ? (
        <>
          <Transfer {...{ finish, report, dock }} />
          <div className="crossTitle">
            <h1>{dock ? registry[id]?.station : horizon.title}</h1>
            <p>{dock ? 'AOKI-01' : horizon.motto}</p>
          </div>
          <div className="crossSkip">
            <small>
              {phase} · {dock ? 'Rendezvous' : 'Time-compressed illustration'}
            </small>
            <button onClick={finish}>
              Skip {dock ? 'docking' : 'transfer'} <ArrowRight />
            </button>
          </div>
        </>
      ) : landed ? (
        <Suspense fallback={loading}>
          <Surface />
        </Suspense>
      ) : (
        <>
          <Suspense fallback={loading}>
            <Worlds
              system={horizon}
              {...{ goal, reduced, paused }}
              choose={(id) => go(home + '/' + id)}
            />
          </Suspense>
          {!goal ? (
            <>
              <div className="remoteTitle">
                <h1>{horizon.title}</h1>
                <p>{horizon.motto}</p>
              </div>
              <div className="remoteOptions">
                <button onClick={() => setPaused(!paused)}>
                  {paused ? 'Resume orbits' : 'Pause orbits'}
                </button>
                <button onClick={() => go(portfolio)}>Portfolio ↗</button>
              </div>
            </>
          ) : (
            <aside className="goal" key={id}>
              <button onClick={() => go(home)}>
                <ArrowLeft /> All orbits
              </button>
              <div className="eyebrow">
                {goal.name} / {goal.status}
              </div>
              <h1>{goal.title}</h1>
              {goal.status === 'Achieved' && goal.achievedDate && (
                <time dateTime={goal.achievedDate}>✦ {goal.achievedDate}</time>
              )}
              <p>{goal.description}</p>
              <p>{goal.motivation}</p>
              <h2>Engineering interests</h2>
              <p>{goal.interests}</p>
              {goal.progress && (
                <>
                  <h2>Progress</h2>
                  <p>{goal.progress}</p>
                </>
              )}
              <h2>{goal.status === 'Achieved' ? 'Milestones' : 'Future milestones'}</h2>
              {goal.milestones.map((m) => (
                <p key={m}>{m}</p>
              ))}
              {goal.relatedProjectIds.length > 0 && (
                <>
                  <h2>Related work</h2>
                  {goal.relatedProjectIds.map(
                    (p) =>
                      entries[p] && (
                        <button key={p} onClick={() => go(study(p))}>
                          {entries[p].title} ↗
                        </button>
                      ),
                  )}
                </>
              )}
            </aside>
          )}
        </>
      )}
      <div className="deepBack">
        {landed && (
          <button onClick={() => go(home)}>
            <ArrowLeft /> Horizon
          </button>
        )}
        <button onClick={() => go(system)}>
          <ArrowLeft /> Aoki System
        </button>
      </div>
    </main>
  )
}
