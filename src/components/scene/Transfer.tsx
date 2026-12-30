import { Suspense, useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { MathUtils, Vector3, Group, LineBasicMaterial } from 'three'
import { horizon } from '../../data/ambitions'
import { Spacecraft, Model } from '../../spacecraft/Spacecraft'
import { FlightController } from '../../spacecraft/FlightController'
import { randomSequence } from './Starfield'
import { bodies } from '../../data/celestialBodies'
import { Lights } from '../../engineering/Stage'
import { pointAt } from '../../spacecraft/TrajectoryPlanner'
import { useGLTF } from '@react-three/drei'
import { flight } from '../../config/flight'
import { AssetBoundary } from './BodyMesh'
const smooth = MathUtils.smootherstep
function Cluster({ blue = false }: { blue?: boolean }) {
  const stars = useMemo(
    () =>
      blue
        ? horizon.goals.map((g) => ({
            id: g.id,
            name: g.name,
            contentId: g.id,
            ...g.celestialAppearance,
            ...g.orbitConfiguration,
          }))
        : bodies.filter((b) => b.type !== 'moon'),
    [blue],
  )
  return (
    <group rotation={[0.52, 0, 0.1]}>
      {stars.map((b) => (
        <group key={b.id}>
          <mesh position={pointAt(b, b.initialAngle * 0.01745, new Vector3())}>
            <sphereGeometry args={[b.radius, 16, 12]} />
            <meshStandardMaterial
              emissive={b.type === 'star' ? (blue ? '#6aaaff' : '#fda042') : '#000'}
              color={b.type === 'star' && blue ? '#aadeff' : b.color}
            />
          </mesh>
          {b.orbitRadius > 0 && (
            <mesh rotation-x={Math.PI / 2}>
              <ringGeometry args={[b.orbitRadius, b.orbitRadius + 0.039, 64]} />
              <meshBasicMaterial
                transparent
                opacity={0.31}
                side={2}
                color={blue ? '#aadeff' : '#dcc8ab'}
              />
            </mesh>
          )}
        </group>
      ))}
    </group>
  )
}
function Streaks({ time }: { time: { current: number } }) {
  const mat = useRef<LineBasicMaterial>(null!),
    group = useRef<Group>(null!)
  const paths = useMemo(() => {
    const random = randomSequence(73)
    return new Float32Array(
      Array.from({ length: 290 }, () => {
        const x = random() * 18 - 9,
          y = random() * 7 - 3.5,
          z = -random() * 4 - 0.8
        return [x, y, z, x + random() * 0.92, y, z]
      }).flat(),
    )
  }, [])
  useFrame(() => {
    const t = time.current
    mat.current.opacity = 0.52 * smooth(t, 2.45, 4.28) * (1 - smooth(t, 6.4, 8.2))
    group.current.position.x = -((t * 3.8) % 6)
  })
  return (
    <group ref={group}>
      <lineSegments frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[paths, 3]} />
        </bufferGeometry>
        <lineBasicMaterial ref={mat} color="#9bd6ff" transparent depthWrite={false} />
      </lineSegments>
    </group>
  )
}
export function flightCue(t: number) {
  const turn = smooth(t, 4.9, 6.7)
  const burn =
    smooth(t, 1, 1.38) * (1 - smooth(t, 2.8, 3.32)) + smooth(t, 6.8, 7.18) * (1 - smooth(t, 8.32, 8.99))
  return {
    turn,
    burn,
    phase:
      t < 1
        ? 'Aligning'
        : t < 3.32
          ? 'Acceleration burn'
          : t < 4.9
            ? 'Coast'
            : t < 6.8
              ? 'Retrograde turn'
              : t < 9
                ? 'Braking burn'
                : 'Orbit insertion',
  }
}
type Props = { dock: boolean; finish: () => void; report: (phase: string) => void }
function Shot({ dock, finish, report }: Props) {
  useGLTF(flight.model)
  const ship = useMemo(() => new FlightController(), []),
    source = useRef<Group>(null!),
    target = useRef<Group>(null!),
    time = useRef(0)
  const last = useRef('')
  useFrame(({ camera, size }, dt) => {
    const t = (time.current += Math.min(dt, 0.5)),
      aspect = size.width / size.height
    const scale = Math.max(1, 1.2 / aspect)
    const cue = flightCue(t)
    const phase = dock
      ? t < 1.6
        ? 'Station approach'
        : t < 3.4
          ? 'Matching velocity'
          : t < 5.35
            ? 'Docking'
            : 'Docked'
      : cue.phase
    if (phase !== last.current) {
      report(phase)
      last.current = phase
    }
    const end = dock ? 5.95 : 10.65
    if (t > end) {
      finish()
      return
    }
    const b = target.current
    if (dock) {
      const y = 0.18 * Math.sin(t * 0.75),
        match = smooth(t, 0, 3.6),
        close = smooth(t, 3.53, 5.35)
      b.position.set(1.22, y, 0)
      b.rotation.y = -Math.PI / 2
      b.scale.setScalar(0.36)
      ship.length = 1.07
      ship.pos.set(-2.24 + 2.01 * match + 0.31 * close, y + 0.48 * (1 - match), 0)
      ship.q.setFromAxisAngle(new Vector3(0, 1, 0), Math.PI * (1 - smooth(t, 2.74, 3.72)))
      ship.burn = smooth(t, 0.65, 1.24) * (1 - smooth(t, 2.13, 2.72))
      ship.jets = t > 2.78 && t < 3.6 ? 1 : 0
      camera.position.set(-0.22 + 1.39 * close, 1.13 - 0.58 * close, (4.92 - 2.67 * close) * scale)
      camera.lookAt(-0.53 + 1.09 * match, y, 0)
    } else {
      const reveal = smooth(t, 7, 10.65),
        park = smooth(t, 8.92, 10.65),
        depart = smooth(t, 0.9, 4)
      source.current.position.set(-1.52 - 3.7 * depart, 0.42, -1.64 - depart * 4)
      source.current.scale.setScalar(0.087 * (1 - depart))
      b.position.set(2.1 * (1 - park), 0.32 * (1 - park), -2.4 * (1 - reveal))
      b.scale.setScalar(0.003 + 0.13 * reveal)
      ship.pos.set(-0.12 - 0.27 * park, -0.02 + 0.28 * park, -0.42 * park)
      ship.length = 1.46 - 1.31 * park
      ship.q.setFromAxisAngle(
        new Vector3(0, 1, 0),
        -0.93 * (1 - smooth(t, 0, 0.98)) + Math.PI * cue.turn - 0.65 * park,
      )
      ship.burn = cue.burn
      ship.jets = cue.turn > 0 && cue.turn < 1 ? 1 : 0
      camera.position.set(
        -0.68 + 1.35 * smooth(t, 0.4, 5) - 0.67 * park,
        1.06 + 0.46 * Math.sin(t * 0.68) + 1.44 * park,
        (3.25 + 0.94 * Math.sin(t * 0.72) + 0.7 * park) * scale,
      )
      camera.lookAt(0, 0, 0)
    }
  }, -2)
  return (
    <>
      <Lights />
      <group ref={source}>{!dock && <Cluster />}</group>
      <group ref={target}>{dock ? <Model path="/assets/models/station.glb" /> : <Cluster blue />}</group>
      {!dock && <Streaks time={time} />}
      <Spacecraft ship={ship} low={false} mission={finish} />
    </>
  )
}
export function Transfer(props: Props) {
  return (
    <AssetBoundary
      fallback={
        <button className="loading" onClick={props.finish}>
          Continue
        </button>
      }
    >
      <Canvas dpr={[0.9, 1.4]} camera={{ fov: 42 }}>
        <Suspense fallback={null}>
          <Shot {...props} />
        </Suspense>
      </Canvas>
    </AssetBoundary>
  )
}
