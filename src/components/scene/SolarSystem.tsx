import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import * as T from 'three'
import { bodies, entries, byId } from '../../data/celestialBodies'
import type { Body } from '../../types'
import { scene } from '../../config/scene'
import { BodyMesh, AssetBoundary } from './BodyMesh'
import { Orbit, Asteroids } from './Orbit'
import { CameraController } from './CameraController'
import { FlightController, type Phase } from '../../spacecraft/FlightController'
import { position, origin, parking } from '../../spacecraft/TrajectoryPlanner'
import { Model, Spacecraft } from '../../spacecraft/Spacecraft'
import { presets, type Settings, type Quality } from '../../config/flight'
import { go } from '../../hooks/useRoute'
import { Keepsakes, Outpost } from './Discoveries'
import { registry } from '../../engineering/data/registry'
import { vibrate } from '../../spacecraft/sound'

export type Props = {
  body?: Body
  select: (id: string) => void
  paused: boolean
  reduced: boolean
  reset: number
  fail: () => void
  options: Settings
  welcome: boolean
  skip: number
  report: (phase: Phase) => void
  free: () => void
}
function TransferPath({ ship }: { ship: FlightController }) {
  const path = useMemo(() => {
    const geometry = new T.BufferGeometry()
    geometry.setAttribute('position', new T.BufferAttribute(new Float32Array(81 * 3), 3))
    return new T.Line(
      geometry,
      new T.LineBasicMaterial({ color: '#efb978', transparent: true, opacity: 0.56, depthWrite: false }),
    )
  }, [])
  useEffect(
    () => () => {
      path.geometry.dispose()
      path.material.dispose()
    },
    [path],
  )
  const previous = useRef(ship.plan)
  useFrame(() => {
    path.visible = !!ship.plan
    if (!ship.plan) return
    if (previous.current !== ship.plan || !path.geometry.boundingSphere) {
      const attr = path.geometry.attributes.position
      for (let i = 0; i <= 80; i++) ship.plan.sample(i / 80).toArray(attr.array, i * 3)
      attr.needsUpdate = true
      path.geometry.computeBoundingSphere()
      previous.current = ship.plan
    }
    const first = Math.floor(ship.t * 80)
    path.geometry.setDrawRange(first, 81 - first)
  })
  return <primitive object={path} />
}
function Satellite({ b, time, select }: { b: Body; time: { current: number }; select: () => void }) {
  const ref = useRef<T.Group>(null!)
  useFrame(() => {
    const t = time.current * 0.15 + 1.9
    ref.current.position
      .set(Math.cos(t) * 1.67, 0.56 * Math.sin(t), Math.sin(t) * 1.6)
      .multiplyScalar(b.radius)
    ref.current.rotation.y = t
  })
  const fallback = (
    <mesh>
      <octahedronGeometry />
      <meshStandardMaterial color="#d9b484" />
    </mesh>
  )
  return (
    <group
      ref={ref}
      scale={b.radius * 0.12}
      onClick={(e) => {
        e.stopPropagation()
        if (e.delta < 6) select()
      }}
    >
      <AssetBoundary fallback={fallback}>
        <Suspense fallback={fallback}>
          <Model path={b.satellite!} />
        </Suspense>
      </AssetBoundary>
    </group>
  )
}
function World({
  body,
  select,
  paused,
  reduced,
  reset,
  hover,
  setHover,
  elements,
  fail,
  ready,
  welcome,
  options,
  report,
  free,
  skip,
  quality,
  adapt,
}: Props & {
  hover: string
  setHover: (id: string) => void
  elements: Record<string, HTMLButtonElement>
  ready: () => void
  quality: Quality
  adapt: (q: Quality) => void
}) {
  const range = useRef(0)
  const labs = bodies.filter((b) => b.parentId === body?.id && registry[b.contentId]?.station)
  const ship = useMemo(() => new FlightController(), [])
  const time = useRef(0)
  const groups = useRef<Record<string, T.Group>>({}),
    paths = useRef<Record<string, T.Group>>({})
  const positions = useMemo(() => Object.fromEntries(bodies.map((b) => [b.id, new T.Vector3()])), [])
  const screen = useMemo(() => new T.Vector3(), [])
  const gl = useThree((s) => s.gl)
  const setDpr = useThree((s) => s.setDpr)
  useEffect(() => {
    setDpr(Math.min(devicePixelRatio, presets[quality].ratio))
  }, [quality, setDpr])
  const prev = useRef({ id: '', manual: false, skip, phase: '', frames: 0, duration: 0 })
  useEffect(() => {
    const pilot = ship.pilot
    function down(e: KeyboardEvent) {
      if (options.manual && !['INPUT', 'SELECT', 'TEXTAREA'].includes((e.target as Element)?.tagName)) {
        if (e.code === 'Space') e.preventDefault()
        pilot.keys.add(e.code)
      }
    }
    function up(e: KeyboardEvent) {
      pilot.keys.delete(e.code)
    }
    function move(e: PointerEvent) {
      if (options.manual && e.buttons === 1) {
        pilot.dx += e.movementX
        pilot.dy += e.movementY
      }
    }
    function clear() {
      pilot.keys.clear()
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', clear)
    gl.domElement.addEventListener('pointermove', move)
    gl.domElement.addEventListener('webglcontextlost', fail)
    return () => {
      clear()
      vibrate(0)
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', clear)
      gl.domElement.removeEventListener('pointermove', move)
      gl.domElement.removeEventListener('webglcontextlost', fail)
    }
  }, [gl, options.manual, ship, fail])
  const family = body?.type === 'moon' ? byId[body.parentId!] : body
  const map = !body || options.camera === 'System'
  const fallback = <Asteroids fallback />
  useFrame((_, delta) => {
    const s = prev.current,
      id = body?.id ?? 'home',
      rate = paused ? 0 : options.rate
    if (s.id !== id || s.manual !== options.manual) {
      if (!options.manual) {
        if (s.id || body) ship.fly(body, rate)
        if (!s.id || reduced || options.instant || welcome) ship.arrive()
      }
      s.id = id
      s.manual = options.manual
      s.phase = ''
    }
    if (skip !== s.skip || options.instant || reduced) {
      s.skip = skip
      if (ship.plan) ship.arrive()
    }
    const dt = Math.min(delta, 0.22) * (ship.plan ? options.speed : 1)
    const steps = Math.ceil(dt / 0.022)
    for (let i = 0; i < steps; i++) ship.step(dt / steps, rate, options.manual)
    if (welcome && !ship.plan && !options.manual) {
      // A gentle locked establishing shot even if the visitor stays on the cover.
      ship.angle = 0.022 * Math.sin(ship.time * 0.09)
      ship.pos.copy(parking(undefined, ship.time, ship.angle))
      ship.vel.set(0, 0, 0)
    }
    if (s.phase !== ship.phase) {
      s.phase = ship.phase
      report(ship.phase)
    }
    vibrate(ship.burn)
    if (s.frames === 1 || (!s.frames && ship.plan)) requestAnimationFrame(ready)
    if (!ship.plan || s.frames < 12) s.frames++
    if (s.frames > 12 && options.quality === 'auto' && !ship.plan) {
      s.duration += delta
      if (s.frames >= 60) {
        const average = s.duration / (s.frames - 12)
        adapt(average > 0.033 ? 'low' : average < 0.019 && innerWidth > 900 ? 'high' : 'medium')
        s.frames = 12
        s.duration = 0
      }
    }
    time.current = ship.time
    for (const b of bodies) {
      const p = position(b, ship.time, positions[b.id])
      const group = groups.current[b.id]
      if (group) {
        group.position.copy(p)
        group.visible = welcome
          ? b.id === origin().id
          : !!ship.plan || options.manual || map || b.id === family?.id || b.parentId === family?.id
        if (b.type === 'moon') group.scale.setScalar(map ? 0.53 : 1)
      }
      if (b.parentId && paths.current[b.id]) paths.current[b.id].position.copy(positions[b.parentId])
    }
  }, -2)
  useFrame(({ camera, size }) => {
    const star = elements.signal
    const d = range.current,
      opacity = T.MathUtils.smoothstep(d, 1.6, 4.2)
    if (star?.isConnected) {
      const active = d >= scene.camera.discovery
      star.disabled = !active
      star.style.visibility = opacity ? 'visible' : 'hidden'
      star.style.opacity = String(Math.min(1, opacity * 1.65))
      star.style.transform = 'translate(-50%,-50%) scale(' + (0.25 + opacity * 0.86) + ')'
      star.style.left = 84 - opacity * 9 + '%'
      star.parentElement!.style.setProperty('--depth', String(opacity))
    }
    const fade = 1 - T.MathUtils.smoothstep(d, 1.36, 2.42)
    const used: { x: number; y: number; w: number }[] = []
    for (const b of bodies) {
      const el = elements[b.id]
      if (!el?.isConnected) continue
      const p = screen.copy(positions[b.id]).project(camera)
      const x = ((p.x + 1) * size.width) / 2,
        y = ((1 - p.y) * size.height) / 2
      el.style.opacity = fade < 1 ? String(fade) : ''
      const visible =
        fade > 0 &&
        Math.abs(p.z) < 1 &&
        Math.abs(p.x) < 1 &&
        Math.abs(p.y) < 1 &&
        (!ship.plan || options.camera === 'System') &&
        !options.manual
      el.style.visibility = visible ? 'visible' : 'hidden'
      if (!visible) continue
      const radius =
        (b.radius * size.height) /
        (2 *
          Math.tan(T.MathUtils.degToRad(scene.camera.fov / 2)) *
          camera.position.distanceTo(positions[b.id]))
      const w = el.offsetWidth
      const left = !map && size.width >= 760 ? 0.403 * size.width : 0
      const dx = T.MathUtils.clamp(x, left + w / 2 + 5, size.width - w / 2 - 5)
      const sign = y < size.height * (map ? 0.49 : size.width < 760 ? 0.28 : 0.5) ? -1 : 1
      const gap = radius * (b.hasRings ? 1.62 : 1) + el.offsetHeight / 2 + 6
      let dy = y + sign * gap
      const top = size.width < 760 ? 72 : 94,
        bottom = size.height - (size.width < 760 && !map ? size.height * 0.48 : 85)
      if (dy > bottom || dy < top) dy = y - sign * gap
      for (const prev of used)
        if (Math.abs(prev.x - dx) < (prev.w + w) / 2 + 6 && Math.abs(prev.y - dy) < 31)
          dy = prev.y + (dy > prev.y ? 34 : -34)
      dy = T.MathUtils.clamp(dy, top, bottom)
      used.push({ x: dx, y: dy, w })
      el.style.transform = 'translate3d(' + dx + 'px,' + dy + 'px,0) translate(-50%,-50%)'
    }
  })
  return (
    <>
      <hemisphereLight intensity={scene.ambientLight} color="#e4eaff" groundColor="#525065" />
      <directionalLight position={[3, 5, -2]} intensity={scene.keyLight} color="#fff0dc" />
      <directionalLight position={[-3, 4, 5]} intensity={scene.fillLight} color="#b7d4ff" />
      <pointLight intensity={welcome ? 0 : scene.sunlight} decay={0} />
      <CameraController {...{ range, ship, positions, options, reset, welcome, reduced, free }} />
      <Spacecraft
        ship={ship}
        low={options.quality === 'low' || (options.quality === 'auto' && innerWidth < 760 && !welcome)}
        mission={() => go('#/mission')}
      />
      {!welcome && !body && !options.manual && <Keepsakes clock={time} />}
      {!welcome && options.paths && <TransferPath ship={ship} />}
      {!welcome && map && (
        <AssetBoundary fallback={fallback}>
          <Suspense fallback={fallback}>
            <Asteroids />
          </Suspense>
        </AssetBoundary>
      )}
      {bodies.map((b) => {
        const moon = b.type === 'moon',
          local = family?.id === b.parentId
        return (
          <group key={b.id}>
            {!welcome && options.paths && b.parentId && (map ? !moon : moon && local) && (
              <group
                ref={(g) => {
                  if (g) paths.current[b.id] = g
                }}
              >
                <Orbit body={b} selected={b.id === hover || body === b} />
              </group>
            )}
            <group
              ref={(g) => {
                if (g) groups.current[b.id] = g
              }}
              onPointerOver={(e) => {
                if (!welcome && groups.current[b.id]?.visible) {
                  e.stopPropagation()
                  setHover(b.id)
                }
              }}
              onPointerOut={() => setHover('')}
              onClick={(e) => {
                if (!groups.current[b.id]?.visible) return
                e.stopPropagation()
                if (e.delta < 6 && e.button === 0 && !welcome) select(b.id)
              }}
            >
              <BodyMesh
                body={b}
                time={time}
                quality={quality}
                hero={welcome}
                hover={hover === b.id || (!!ship.plan && body === b)}
              />
              {body === b && !map && b.type === 'planet' && (
                <group scale={b.radius}>
                  {labs.map((target, index) => (
                    <Outpost
                      key={target.id}
                      {...{ target, index }}
                      clock={time}
                      instant={reduced || options.instant}
                    />
                  ))}
                </group>
              )}
              {body === b && !map && b.type === 'star' && (
                <group scale={b.radius}>
                  <Keepsakes clock={time} resume />
                </group>
              )}
              {b.satellite && body === b && (
                <Satellite
                  b={b}
                  time={time}
                  select={() => select(bodies.find((m) => m.parentId === b.id)?.id ?? b.id)}
                />
              )}
            </group>
          </group>
        )
      })}
    </>
  )
}
export default function SolarSystem(props: Props) {
  const { body, select, options, welcome } = props
  const [hover, setHover] = useState(''),
    [ready, setReady] = useState(false)
  const [auto, adapt] = useState<Quality>(innerWidth < 760 ? 'low' : 'medium')
  const quality = options.quality === 'auto' ? auto : options.quality
  useEffect(() => setHover(''), [body])
  const elements = useRef<Record<string, HTMLButtonElement>>({})
  const hovered = byId[hover],
    info = hovered && entries[hovered.contentId]
  return (
    <div className={'scene ' + (hover ? 'over' : '')} onPointerLeave={() => setHover('')}>
      <Canvas
        dpr={[0.85, presets[quality].ratio]}
        camera={{
          near: scene.camera.near,
          far: scene.camera.far,
          fov: scene.camera.fov,
          position: [0, 14, 26],
        }}
        gl={{ alpha: true, antialias: true }}
      >
        <World
          {...props}
          quality={quality}
          adapt={adapt}
          ready={() => setReady(true)}
          hover={hover}
          setHover={setHover}
          elements={elements.current}
        />
      </Canvas>
      {!welcome && !body && !options.manual && (
        <>
          <div className="deepDust" />
          <button
            className="distant"
            ref={(el) => {
              if (el) elements.current.signal = el
            }}
            onClick={() => go(options.instant || props.reduced ? '#/deep' : '#/deep/transfer')}
          >
            <span>UNIDENTIFIED STAR SYSTEM</span>
          </button>
        </>
      )}
      {!ready && (
        <div className="loading" role="status">
          Loading system…
        </div>
      )}
      {!welcome &&
        bodies.map((b) => {
          if (
            body && options.camera !== 'System'
              ? body.type !== 'planet' || b.parentId !== body.id
              : b.type === 'moon'
          )
            return null
          return (
            <button
              key={b.id}
              ref={(el) => {
                if (el) elements.current[b.id] = el
              }}
              className={'label ' + (hover === b.id ? 'active ' : '') + (!options.labels ? 'off' : '')}
              onPointerEnter={() => setHover(b.id)}
              onPointerLeave={() => setHover('')}
              onFocus={() => setHover(b.id)}
              onBlur={() => setHover('')}
              onClick={() => {
                setHover('')
                select(b.id)
              }}
            >
              {b.name}
            </button>
          )
        })}
      {info && hovered.id !== body?.id && (
        <div className="tooltip">
          <strong>{info.title}</strong>
          {hovered.description ??
            info.position ??
            info.category ??
            info.tags?.join(' · ') ??
            info.section}
        </div>
      )}
    </div>
  )
}
