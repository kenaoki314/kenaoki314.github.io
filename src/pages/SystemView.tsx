import { Photo } from '../components/scene/Photo'
import { lazy, Suspense, useEffect, useState } from 'react'
import {
  ArrowUpRight,
  ArrowRight,
  ChevronRight,
  Home,
  Maximize,
  Minimize,
  Pause,
  Play,
  RotateCcw,
  SlidersHorizontal,
  EyeOff,
  Eye,
  Volume2,
  VolumeX,
  X,
  MapPin,
} from 'lucide-react'
import { bodies, byId } from '../data/celestialBodies'
import { focus, go, portfolio, system } from '../hooks/useRoute'
import type { Body } from '../types'
import { Panel } from '../components/ui/Details'
import { initial, type Settings } from '../config/flight'
import type { Phase } from '../spacecraft/FlightController'
import { volume, tick } from '../spacecraft/sound'

const SolarSystem = lazy(() => import('../components/scene/SolarSystem'))
const planets = bodies.filter((b) => b.type === 'planet')

function Welcome({ tour }: { tour: () => void }) {
  return (
    <section className="welcome">
      <div className="eyebrow">Engineering portfolio</div>
      <h1>
        The Aoki
        <br />
        System<span>.</span>
      </h1>
      <p>Explore my work in robotics, propulsion, and computational fluid dynamics.</p>
      <div className="actions">
        <button className="action primary" onClick={() => go(system)}>
          Explore system <ArrowRight />
        </button>
        <button className="tour" onClick={tour}>
          <Play /> Guided tour
        </button>
      </div>
    </section>
  )
}
type Props = {
  body?: Body
  welcome: boolean
  paused: boolean
  setPaused: (p: boolean) => void
  reduced: boolean
  fail: () => void
}
export function SystemView({ body, welcome, paused, setPaused, reduced, fail }: Props) {
  const [options, setOptions] = useState<Settings>(initial)
  const [status, setStatus] = useState<{ phase: Phase; id?: string }>({
    phase: body ? 'PARKING_ORBIT' : 'IDLE_ORBIT',
    id: body?.id,
  })
  const report = (phase: Phase) => setStatus({ phase, id: body?.id })
  const phase = status.phase
  const [reset, setReset] = useState(0),
    [skip, setSkip] = useState(0)
  const [menu, setMenu] = useState(''),
    [hidden, hide] = useState(false),
    [sound, setSound] = useState(false)
  const [tour, setTour] = useState(false),
    [full, setFull] = useState(false)
  const manual = options.manual
  const busy =
    !welcome &&
    !manual &&
    !options.instant &&
    !reduced &&
    (status.id !== body?.id || !['IDLE_ORBIT', 'PARKING_ORBIT', 'MANUAL_CONTROL'].includes(phase))
  const parent = body?.type === 'moon' ? byId[body.parentId!] : undefined
  const tourIndex = planets.findIndex((p) => p === body)
  function update(patch: Partial<Settings>) {
    setOptions((o) => ({ ...o, ...patch }))
  }
  function select(id: string, guided = false) {
    setMenu('')
    setTour(guided)
    update({ manual: false, camera: 'Auto' })
    if (id !== body?.id) go(focus(id))
  }
  function home() {
    setTour(false)
    setMenu('')
    update({ manual: false, camera: 'Auto' })
    setReset((r) => r + 1)
    go(system)
  }
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.key === 'Escape' && (manual || menu || hidden)) || (manual && e.code === 'KeyR')) {
        e.stopImmediatePropagation()
        update({ manual: false, camera: 'Auto' })
        setMenu('')
        hide(false)
      }
    }
    const fs = () => setFull(!!document.fullscreenElement)
    window.addEventListener('keydown', key, true)
    document.addEventListener('fullscreenchange', fs)
    return () => {
      window.removeEventListener('keydown', key, true)
      document.removeEventListener('fullscreenchange', fs)
    }
  }, [manual, menu, hidden])
  useEffect(() => {
    if (welcome) {
      setTour(false)
      setOptions((o) => ({ ...o, camera: 'Auto', manual: false }))
    }
  }, [welcome])
  useEffect(() => {
    if (!sound) return
    volume(true)
    window.addEventListener('click', tick)
    return () => {
      volume(false)
      window.removeEventListener('click', tick)
    }
  }, [sound])
  useEffect(() => {
    if (busy || !tour || !body || phase !== 'PARKING_ORBIT' || tourIndex === -1) return
    const timer = setTimeout(() => {
      if (tourIndex === planets.length - 1) setTour(false)
      else select(planets[tourIndex + 1].id, true)
    }, 11000)
    return () => clearTimeout(timer)
  }, [body, tour, phase, tourIndex, busy])
  const actions = [
    { title: 'Return home', icon: Home, click: home, show: !welcome },
    {
      title: paused ? 'Resume orbital motion' : 'Pause orbital motion',
      icon: paused ? Play : Pause,
      click: () => setPaused(!paused),
      active: paused,
    },
    {
      title: sound ? 'Mute sound' : 'Enable sound',
      icon: sound ? Volume2 : VolumeX,
      click: () => setSound(!sound),
      active: sound,
    },
    {
      title: 'Flight settings',
      icon: SlidersHorizontal,
      click: () => setMenu(menu === 'settings' ? '' : 'settings'),
      active: menu === 'settings',
    },
    {
      title: full ? 'Exit fullscreen' : 'Fullscreen',
      icon: full ? Minimize : Maximize,
      click: () => {
        void (full ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(
          () => {},
        )
      },
      show: !!document.fullscreenEnabled,
    },
    {
      title: 'Hide interface',
      icon: EyeOff,
      click: () => {
        hide(true)
        setMenu('')
      },
    },
  ]
  const settings = (
    key: 'camera' | 'speed' | 'rate' | 'quality',
    name: string,
    choices: (string | number)[],
  ) => (
    <label>
      {name}
      <select
        aria-label={name}
        value={options[key]}
        onChange={(e) => {
          const value = e.target.value
          update({ [key]: typeof options[key] === 'number' ? Number(value) : value })
          if (key === 'camera' && welcome) go(system)
        }}
      >
        {choices.map((val) => (
          <option key={val} value={val}>
            {typeof val === 'number' ? val + '×' : val}
          </option>
        ))}
      </select>
    </label>
  )
  return (
    <main
      className={
        'system ' + (hidden ? 'hidden-ui ' : '') + (welcome ? 'intro' : body ? 'detail' : 'overview')
      }
    >
      <div className="stage">
        <Suspense fallback={<div className="loading">Loading system…</div>}>
          <SolarSystem
            {...{ body, select, options, reset, skip, paused, reduced, fail, report, welcome }}
            free={() => update({ camera: 'Free' })}
          />
        </Suspense>
      </div>
      {hidden ? (
        <>
          <Photo />
          <button className="restore" aria-label="Show interface" onClick={() => hide(false)}>
            <Eye />
          </button>
        </>
      ) : (
        <>
          {welcome && (
            <>
              <Welcome tour={() => select(planets[0].id, true)} />
              <button className="ship-link" onClick={() => go('#/mission')}>
                AOKI-01 <ArrowUpRight />
              </button>
            </>
          )}
          {body && !busy && !manual && options.camera !== 'System' && (
            <Panel body={body} instant={reduced || options.instant} />
          )}
          {busy && (
            <div className="flight" aria-live="polite">
              <div className="eyebrow">{phase.replaceAll('_', ' ')}</div>
              <h2>{body?.name ?? 'System overview'}</h2>
              <button onClick={() => setSkip((v) => v + 1)}>
                Skip transfer <ArrowRight />
              </button>
            </div>
          )}
          {manual && (
            <div className="flight">
              <div className="eyebrow">Manual flight</div>
              <p>
                W thrust · Shift boost · S brake · A / D yaw · Q / E roll
                <br />
                Drag to steer · Space stabilize · R / Esc autopilot
              </p>
              <button onClick={() => update({ manual: false })}>
                Resume autopilot <ArrowRight />
              </button>
            </div>
          )}
          {tour && (
            <div className="tourBar">
              <button onClick={() => setTour(false)}>
                End tour <X />
              </button>
              {tourIndex < planets.length - 1 && (
                <button onClick={() => select(planets[tourIndex + 1].id, true)}>
                  Next destination <ArrowRight />
                </button>
              )}
            </div>
          )}
          <footer>
            {welcome ? (
              <button className="folio" onClick={() => go(portfolio + '/projects')}>
                View projects <ArrowUpRight />
              </button>
            ) : (
              <div className="trail">
                <button onClick={() => setMenu(menu === 'destinations' ? '' : 'destinations')}>
                  <MapPin />
                  Destinations
                </button>
                {parent && (
                  <button onClick={() => select(parent.id)}>
                    <ChevronRight />
                    {parent.name}
                  </button>
                )}
                {body && (
                  <span>
                    <ChevronRight />
                    {body.name}
                  </span>
                )}
                {!body && !busy && !manual && <small>Drag to rotate · Scroll to zoom</small>}
              </div>
            )}
            <div className="controls">
              {actions
                .filter((a) => a.show !== false)
                .map(({ title, icon: Icon, click, active }) => (
                  <button
                    key={title}
                    aria-label={title}
                    title={title}
                    aria-pressed={active}
                    onClick={click}
                  >
                    <Icon />
                  </button>
                ))}
            </div>
          </footer>
          {menu && (
            <>
              <button className="scrim" aria-label="Dismiss" onClick={() => setMenu('')} />
              <section className={'drawer ' + menu}>
                <div className="panelnav">
                  <h3>{menu === 'settings' ? 'Flight settings' : 'Autopilot'}</h3>
                  <button aria-label="Close" onClick={() => setMenu('')}>
                    <X />
                  </button>
                </div>
                {menu === 'settings' ? (
                  <>
                    {settings('camera', 'Camera', ['Auto', 'Chase', 'System', 'Free'])}
                    {settings('quality', 'Visual quality', ['auto', 'low', 'medium', 'high'])}
                    {settings('speed', 'Transfer speed', [0.5, 1, 1.5, 2, 4])}
                    {settings('rate', 'Orbit speed', [0.25, 0.5, 1, 2, 4])}
                    {(['instant', 'cinematic', 'paths', 'labels'] as const).map((key, i) => (
                      <label key={key}>
                        {['Instant travel', 'Cinematic camera', 'Orbit lines', 'Labels'][i]}
                        <input
                          type="checkbox"
                          checked={options[key]}
                          onChange={() => update({ [key]: !options[key] })}
                        />
                      </label>
                    ))}
                    {reduced && <small>Reduced motion is active. Travel is instant.</small>}
                    <button
                      className="row"
                      onClick={() => {
                        setReset((r) => r + 1)
                        update({ camera: 'Auto' })
                        setMenu('')
                      }}
                    >
                      Reset camera
                      <RotateCcw />
                    </button>
                    <button
                      className="row"
                      onClick={() => {
                        update({ manual: !manual, camera: 'Auto' })
                        setMenu('')
                        setTour(false)
                        if (welcome) go(system)
                      }}
                    >
                      {manual ? 'Resume autopilot' : 'Manual flight'} <ArrowRight />
                    </button>
                    <button className="row" onClick={() => select(planets[0].id, true)}>
                      Guided tour
                      <Play />
                    </button>
                    <button className="row" onClick={() => go('#/mission')}>
                      Mission objectives
                      <ArrowUpRight />
                    </button>
                  </>
                ) : (
                  <>
                    {bodies
                      .filter((b) => b.type !== 'moon')
                      .map((b) => (
                        <div key={b.id}>
                          <button className="row" onClick={() => select(b.id)}>
                            {b.name}
                            <ArrowRight />
                          </button>
                          {bodies
                            .filter((m) => m.type === 'moon' && m.parentId === b.id)
                            .map((m) => (
                              <button className="sub" key={m.id} onClick={() => select(m.id)}>
                                {m.name}
                              </button>
                            ))}
                        </div>
                      ))}
                  </>
                )}
              </section>
            </>
          )}
        </>
      )}
    </main>
  )
}
