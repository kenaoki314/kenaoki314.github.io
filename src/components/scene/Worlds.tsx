import { useMemo, useRef, type ComponentRef, Suspense } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Line } from '@react-three/drei'
import { Flag } from 'lucide-react'
import { Vector3, MathUtils, Group, PerspectiveCamera } from 'three'
import type { Ambition, SystemDefinition } from '../../data/ambitions'
import { BodyMesh, AssetBoundary } from './BodyMesh'
import { Model } from '../../spacecraft/Spacecraft'
import type { Body } from '../../types'
type Props = {
  system: SystemDefinition
  goal?: Ambition
  paused: boolean
  reduced: boolean
  choose: (id: string) => void
}
function point(b: Body, angle: number) {
  const x = b.orbitRadius * Math.cos(angle),
    z = b.orbitRadius * Math.sin(angle)
  return new Vector3(x, 0.14 * x - z * Math.sin(((b.orbitalInclination ?? 0) * Math.PI) / 180), z)
}
function Ring({ b }: { b: Body }) {
  const points = useMemo(() => Array.from({ length: 129 }, (_, i) => point(b, (i * Math.PI) / 64)), [b])
  return (
    <Line
      points={points}
      color={b.warm ? '#ffbf77' : '#8bceff'}
      transparent
      opacity={0.22}
      depthWrite={false}
    />
  )
}
function Satellites({ path, t }: { path: string; t: { current: number } }) {
  const root = useRef<Group>(null!)
  useFrame(() => (root.current.rotation.y = t.current * 0.33))
  return (
    <group ref={root} rotation-z={0.31}>
      {[-1, 1].map((i) => (
        <group key={i} scale={0.17} position-x={i * 1.45}>
          <Model path={path} />
        </group>
      ))}
    </group>
  )
}
function Field({
  system,
  goal,
  paused,
  reduced,
  choose,
  labels,
}: Props & { labels: { current: Record<string, HTMLButtonElement> } }) {
  const time = useRef(0),
    controls = useRef<ComponentRef<typeof OrbitControls>>(null!)
  const ship = useRef<Group>(null!)
  const bodies = useMemo(
    () =>
      system.goals.map(
        (g): Body => ({
          id: g.id,
          name: g.name,
          contentId: g.id,
          stellar: true,
          warm: g.status === 'Achieved',
          ...g.celestialAppearance,
          ...g.orbitConfiguration,
        }),
      ),
    [system],
  )
  const radius = Math.max(...bodies.map((b) => b.radius + b.orbitRadius))
  const refs = useRef<Record<string, Group>>({})
  const state = useRef({ id: '', last: new Vector3(), auto: true, armed: false })
  const landing = goal?.celestialAppearance.landing
  useFrame(({ camera, size }, dt) => {
    const c = controls.current,
      s = state.current
    if (!c) return
    if (!paused) time.current += Math.min(0.1, dt)
    for (const b of bodies)
      refs.current[b.id]?.position.copy(
        point(b, MathUtils.degToRad(b.initialAngle + b.orbitSpeed * time.current)),
      )
    if (ship.current) {
      const a = time.current * 0.18
      ship.current.position.set(
        -1.84 * Math.sin(a + 0.65),
        0.33 * Math.cos(a),
        -1.84 * Math.cos(a + 0.65),
      )
      ship.current.rotation.y = Math.PI + a + 0.65
    }
    const mobile = size.width < 760,
      aspect = size.width / size.height
    const id = (goal?.id ?? 'map') + size.width + ':' + size.height
    const target = goal ? refs.current[goal.id].position : new Vector3()
    const r = goal?.celestialAppearance.radius ?? radius
    const eye = goal
      ? target.lengthSq()
        ? new Vector3(-target.z, 0, target.x)
            .normalize()
            .addScaledVector(target.clone().normalize(), landing ? 0.46 : -0.5)
            .add(new Vector3(0, 0.44, 0))
            .normalize()
        : new Vector3(0, 0, 1)
      : new Vector3(0, mobile ? 0.96 : 0.65, mobile ? 0.28 : 0.76).normalize()
    const distance =
      r * (goal ? Math.max(mobile ? 8.9 : 5.24, 3.85 / aspect) : Math.max(3.16, 3.42 / aspect))
    eye.multiplyScalar(distance).add(target)
    const first = !s.id
    if (id !== s.id) {
      s.id = id
      s.auto = true
      s.armed = false
      s.last.copy(target)
      ;(camera as PerspectiveCamera).setViewOffset(
        size.width,
        size.height,
        goal && !mobile ? -size.width * 0.177 : 0,
        goal && mobile ? size.height * 0.248 : 0,
        size.width,
        size.height,
      )
    }
    c.minDistance = goal ? r * 1.16 : 2
    c.maxDistance = Math.max(150, distance * 1.7)
    if (s.auto) {
      const k = reduced || first ? 1 : 1 - Math.exp(-Math.min(0.14, dt) * 6)
      camera.position.lerp(eye, k)
      c.target.lerp(target, k)
      if (camera.position.distanceTo(eye) < r * 0.5) s.armed = true
    } else {
      camera.position.add(target.clone().sub(s.last))
      c.target.copy(target)
      if (landing && s.armed && camera.position.distanceTo(target) < distance * 0.58) {
        s.armed = false
        choose(goal.id + '/surface')
      }
    }
    s.last.copy(target)
    c.update()
    camera.updateMatrixWorld()
    if (goal && landing && labels.current.site) {
      const el = labels.current.site,
        p = target
          .clone()
          .add(new Vector3(0, 0.44, -0.87).multiplyScalar(r))
          .project(camera)
      el.style.left = (p.x + 1) * 50 + '%'
      el.style.top = (1 - p.y) * 50 + '%'
    }
    if (!goal) {
      const used: { x: number; y: number; w: number }[] = []
      for (const b of bodies) {
        const el = labels.current[b.id],
          g = refs.current[b.id]
        if (!el || !g) continue
        const p = g.position.clone().project(camera)
        const w = el.offsetWidth,
          x = MathUtils.clamp(((1 + p.x) * size.width) / 2, w / 2 + 4, size.width - w / 2 - 4)
        const sign = p.y > 0 ? -1 : 1
        const gap = (b.radius * size.height * 1.39) / camera.position.distanceTo(g.position) + 16
        let y = ((1 - p.y) * size.height) / 2 + gap * sign
        for (
          let i = 0;
          i < 8 && used.some((u) => Math.abs(u.x - x) < (w + u.w) / 2 + 2 && Math.abs(u.y - y) < 25);
          i++
        )
          y += sign * 26
        used.push({ x, y, w })
        el.style.visibility = Math.abs(p.x) < 1 && Math.abs(p.y) < 1 && p.z < 1 ? 'visible' : 'hidden'
        el.style.transform =
          'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px) translate(-50%,-50%)'
      }
    }
  }, -0.5)
  return (
    <>
      <OrbitControls
        ref={controls}
        enableDamping={false}
        enablePan={false}
        onStart={() => {
          if (!goal || state.current.armed) state.current.auto = false
        }}
      />
      <hemisphereLight intensity={1.5} />
      <directionalLight color={system.light} intensity={3} position={[-5, 4, 3]} />
      {!goal && (
        <group ref={ship} scale={0.036}>
          <AssetBoundary fallback={null}>
            <Suspense fallback={null}>
              <Model path="/assets/models/aoki-01-low.glb" />
            </Suspense>
          </AssetBoundary>
        </group>
      )}
      {bodies.map((b, i) => {
        const a = system.goals[i],
          active = goal === a
        return (
          <group key={b.id}>
            {!goal && b.orbitRadius > 0 && <Ring b={b} />}
            <group
              ref={(g) => {
                if (g) refs.current[b.id] = g
              }}
              visible={!goal || active}
              onClick={(e) => {
                if (!goal && e.delta < 6) {
                  e.stopPropagation()
                  choose(b.id)
                }
              }}
            >
              <BodyMesh
                body={b}
                hover={false}
                hero={false}
                time={time}
                quality={active ? 'medium' : 'low'}
              />
              <group scale={b.radius}>
                {active &&
                  a.celestialAppearance.crystals &&
                  Array.from({ length: 50 }, (_, j) => (
                    <mesh
                      key={j}
                      rotation-z={j * 0.73}
                      position={[Math.cos(j * 0.73) * 0.45, 0.87, Math.sin(j * 0.73) * 0.45]}
                    >
                      <octahedronGeometry args={[0.053 + (j % 6) * 0.012]} />
                      <meshStandardMaterial color="#b8ecff" flatShading />
                    </mesh>
                  ))}
                {active && b.satellite && (
                  <AssetBoundary fallback={null}>
                    <Suspense fallback={null}>
                      <Satellites path={b.satellite} t={time} />
                    </Suspense>
                  </AssetBoundary>
                )}
              </group>
            </group>
          </group>
        )
      })}
    </>
  )
}
export default function Worlds(props: Props) {
  const labels = useRef<Record<string, HTMLButtonElement>>({})
  const { goal, choose, system } = props
  return (
    <>
      <Canvas camera={{ fov: 40, far: 600 }} dpr={[0.9, 1.5]}>
        <Field {...props} labels={labels} />
      </Canvas>
      {!goal &&
        system.goals.map((b) => (
          <button
            key={b.id}
            className={'label ' + (b.status === 'Achieved' ? 'earned' : '')}
            ref={(e) => {
              if (e) labels.current[b.id] = e
            }}
            onClick={() => choose(b.id)}
          >
            {b.status === 'Achieved' ? '✦ ' : ''}
            {b.name}
          </button>
        ))}
      {goal?.celestialAppearance.landing && (
        <button
          className="beacon"
          ref={(e) => {
            if (e) labels.current.site = e
          }}
          aria-label="Landing site"
          onClick={() => choose(goal.id + '/surface')}
        >
          <Flag />
        </button>
      )}
    </>
  )
}
