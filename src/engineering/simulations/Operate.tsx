import { useEffect, useRef, useState, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { Group, Vector3, Object3D, MathUtils } from 'three'
import { useAssembly } from '../viewer/Asset'
import { Stage, Lights } from '../Stage'
import { advance, initialRun, tread, pickup, steps, support, top, type Run } from './course'
const controls: Record<string, string> = {
  w: 'Forward',
  s: 'Reverse',
  a: 'Left',
  d: 'Right',
  q: 'Lower',
  e: 'Raise',
  f: 'Grab / release',
  r: 'Reset',
  ' ': 'Stop',
}
function Course() {
  return (
    <group>
      <mesh receiveShadow position={[-4, -0.11, 0]}>
        <boxGeometry args={[8, 0.22, 8]} />
        <meshStandardMaterial color="#606369" />
      </mesh>
      {steps.map(({ x, y, length }, i) => (
        <group position={[x + length / 2, 0, 0]} key={i}>
          <mesh castShadow receiveShadow position-y={y / 2}>
            <boxGeometry args={[length, y, 8]} />
            <meshStandardMaterial color="#676e75" />
          </mesh>
          <mesh position={[-length / 2 + 0.055, y + 0.002, 0]}>
            <boxGeometry args={[0.1, 0.01, 7.98]} />
            <meshStandardMaterial color="#cfa35e" />
          </mesh>
          {[-1, 1].map((k) => (
            <mesh key={k} position={[0, y + 0.005, k * 3.28]}>
              <boxGeometry args={[length, 0.01, 0.055]} />
              <meshStandardMaterial color="#ededde" />
            </mesh>
          ))}
        </group>
      ))}
      <mesh position={[pickup + 2.7, top + 0.185, 0]}>
        <cylinderGeometry args={[0.29, 0.4, 0.37]} />
        <meshStandardMaterial color="#be6a31" />
      </mesh>
      <gridHelper args={[80, 80, '#666', '#494e55']} position-y={-0.03} />
    </group>
  )
}
function Rig({
  model,
  state,
  keys,
  guide,
  report,
}: {
  model: Object3D
  state: { current: Run }
  keys: Set<string>
  guide: boolean
  report: (s: string) => void
}) {
  const root = useRef<Group>(null!),
    egg = useRef<Group>(null!),
    last = useRef(new Vector3())
  const parts = useMemo(() => {
    const joints: Object3D[] = []
    model.traverse((o) => {
      if (
        /^(Tread[LR]\d+|Wheel[LR]\d|Gear\d*|Roller\d*|Flipper[LR]|MainShaft|Jaw[LR]|Pinion)$/.test(
          o.name,
        )
      )
        joints.push(o)
    })
    return joints
  }, [model])
  useFrame(({ camera, controls }, delta) => {
    const r = state.current,
      dt = Math.min(0.12, delta)
    advance(r, keys, dt, guide)
    const { height, pitch } = support(r.x, r.yaw, Math.min(r.flipper, r.right))
    const g = root.current
    g.position.set(r.x, height, r.z)
    g.rotation.set(0, r.yaw, pitch, 'YXZ')
    const target = g.position.clone().add(new Vector3(1, 0.55, 0))
    const c = controls as unknown as { target: Vector3; update: () => void }
    if (c) {
      const diff = target.clone().sub(last.current)
      camera.position.add(diff)
      c.target.add(diff)
      last.current.copy(target)
      c.update()
    }
    for (const o of parts) {
      const n = o.name,
        travel = r.travel + (n.includes('R') ? 1 : -1) * r.turn * 1.2
      if (n.startsWith('Tread')) {
        const [x, y, a] = tread((Number(n.slice(6)) * (5.92 + Math.PI)) / 48 + travel)
        o.position.set(x, y, 0)
        o.rotation.z = a
      } else if (n.startsWith('Jaw')) o.position.z = (n === 'JawL' ? -1 : 1) * (0.5 - r.jaw * 0.17)
      else if (n === 'Pinion') o.rotation.y = r.jaw * 1.22
      else if (n.startsWith('Flipper')) o.rotation.z = n.endsWith('L') ? r.flipper : r.right
      else o.rotation.z = -travel / (n.startsWith('Wheel') ? 0.42 : 0.25)
    }
    const e = egg.current
    if (r.carrying) {
      e.position.set(2.7, 0.124, 0).applyQuaternion(g.quaternion).add(g.position)
      e.quaternion.copy(g.quaternion)
    } else {
      e.position.set(r.eggX, r.eggY, r.eggZ)
      e.rotation.set(0, 0, 0)
    }
    report(r.stage)
  })
  return (
    <>
      <group ref={root}>
        <primitive object={model} />
      </group>
      <group ref={egg}>
        <mesh castShadow scale={[0.18, 0.28, 0.18]}>
          <sphereGeometry />
          <meshStandardMaterial color="#fff0d2" />
        </mesh>
      </group>
    </>
  )
}
export default function Operate({ url }: { url: string }) {
  const { model, status } = useAssembly(url)
  const [side, control] = useState('Both')
  const [guide, set] = useState(false),
    [stage, report] = useState('Ready')
  const state = useRef(initialRun()),
    keys = useRef(new Set<string>()).current
  function input(k: string) {
    set(false)
    if (k === 'r') {
      state.current = initialRun()
      control('Both')
    }
    if (k === 'f') state.current.closed = !state.current.closed
    if (k === ' ' || k === 'r') keys.clear()
    else keys.add(k)
  }
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase()
      if (!controls[k] || e.ctrlKey || e.metaKey || e.altKey) return
      if (k === ' ' && e.target instanceof HTMLButtonElement && !guide && !keys.size) return
      e.preventDefault()
      if (!e.repeat) input(k)
    }
    const up = (e: KeyboardEvent) => keys.delete(e.key.toLowerCase())
    const blur = () => keys.clear()
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', blur)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', blur)
    }
  }, [guide])
  return (
    <Stage title={'Kinematic illustration · ' + stage}>
      <div className="bench">
        <div className="viewport">
          {status ||
            (model && (
              <Canvas
                shadows
                dpr={[0.8, 1.3]}
                camera={{ position: [7.3, 4.7, 8.2], fov: innerWidth < 700 ? 55 : 39 }}
              >
                <Lights />
                <directionalLight
                  castShadow
                  position={[11, 19, 7]}
                  intensity={1.5}
                  shadow-mapSize={[1024, 1024]}
                  shadow-camera-left={-30}
                  shadow-camera-right={30}
                  shadow-camera-top={24}
                  shadow-camera-bottom={-24}
                  shadow-bias={-0.0003}
                />
                <OrbitControls
                  makeDefault
                  enablePan={false}
                  maxPolarAngle={Math.PI * 0.485}
                  minDistance={4}
                  maxDistance={34}
                />
                <Course />
                <Rig {...{ model, state, keys, guide, report }} />
              </Canvas>
            ))}
        </div>
        <div className="tree">
          <button
            className="action primary"
            onClick={() => {
              state.current = initialRun()
              keys.clear()
              control('Both')
              set(true)
            }}
          >
            Guided demonstration
          </button>
          <button aria-pressed={!guide} onClick={() => set(false)}>
            Manual operation
          </button>
          <p>
            Climb both flights, close the jaws around the egg and reverse to the start. Steering stays
            within the lane.
          </p>
          <div className="tools">
            <label>
              Flippers{' '}
              <select
                aria-label="Flippers"
                value={side}
                onChange={(e) => {
                  set(false)
                  control(e.target.value)
                  state.current.controlled = e.target.value
                }}
              >
                {['Both', 'Left', 'Right'].map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="driveKeys">
            {Object.entries(controls).map(([k, label]) => (
              <button
                key={label}
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId)
                  input(k)
                }}
                onLostPointerCapture={() => keys.delete(k)}
                onClick={(e) => {
                  if (e.detail === 0) {
                    input(k)
                    setTimeout(() => keys.delete(k), 200)
                  }
                }}
              >
                <small>{k === ' ' ? 'Space' : k.toUpperCase()}</small> {label}
              </button>
            ))}
          </div>
          <p>Illustrative motion and timing. The official 73-second run was measured in competition.</p>
        </div>
      </div>
    </Stage>
  )
}
