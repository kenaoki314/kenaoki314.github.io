import { useState, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Line } from '@react-three/drei'
import { Vector3 } from 'three'
import { Stage, Slider, Lights } from '../Stage'
import { Chart } from '../Chart'
import { useData } from '../dataLoader'
import type { Experience } from '../data/registry'
import { BodyMesh } from '../../components/scene/BodyMesh'
import type { Body } from '../../types'
export const earth: Body = {
  id: 'earth',
  name: 'Earth',
  contentId: '',
  type: 'planet',
  color: '#679cdc',
  atmosphereColor: '#589dfa',
  radius: 1.45,
  orbitRadius: 0,
  orbitSpeed: 0,
  initialAngle: 0,
  terrain: 'ocean',
  axialTilt: 22,
}
const arcs = ['Low inclination', 'High inclination'].map((name, j) => ({
  name,
  points: Array.from({ length: 401 }, (_, i) => {
    const a = (i * Math.PI) / 100
    return new Vector3(Math.cos(a), 0, Math.sin(a))
      .multiplyScalar(2.64 - i * 0.0016)
      .applyAxisAngle(new Vector3(1, 0, 0), j ? 1.18 : 0.35)
  }),
}))
function Scene({ points, index }: { points: Vector3[]; index: number }) {
  return (
    <>
      <Lights />
      <OrbitControls minDistance={3} maxDistance={18} />
      <BodyMesh body={earth} time={{ current: index * 0.2 }} hover={false} quality="medium" hero />
      <Line points={points} color="#f0b86e" lineWidth={1.35} />
      <group position={points[index]} rotation-y={index * 0.021}>
        <mesh>
          <boxGeometry args={[0.16, 0.28, 0.17]} />
          <meshStandardMaterial color="#dfaa56" />
        </mesh>
        {[-1, 1].map((i) => (
          <group key={i} position-x={i * 0.25}>
            <mesh>
              <boxGeometry args={[0.36, 0.026, 0.2]} />
              <meshStandardMaterial color="#427dc6" />
            </mesh>
            {[0, 0.14, -0.14].map((x) => (
              <mesh key={x} position-x={x}>
                <boxGeometry args={[0.009, 0.034, 0.2]} />
                <meshStandardMaterial color="#ddd" />
              </mesh>
            ))}
          </group>
        ))}
      </group>
    </>
  )
}
export default function OrbitLab({ exp }: { exp: Experience }) {
  const { data, status } = useData(exp)
  const paths = useMemo(
    () =>
      data.series
        ?.filter((s) => s.positions && s.positions.length > 1)
        .map((s) => ({ name: s.name, points: s.positions!.map((p) => new Vector3(...p)), source: s })) ??
      [],
    [data],
  )
  const [j, path] = useState(0),
    [progress, move] = useState(0),
    [speed, rate] = useState(1),
    [play, set] = useState(false)
  const list = paths.length ? paths : arcs,
    active = list[Math.min(j, list.length - 1)],
    index = Math.round((progress * (active.points.length - 1)) / 100),
    source = paths[j]?.source
  return (
    <Stage title={source ? 'Orbital analysis · Approved tracks' : 'Orbital motion · Illustration'}>
      <div className="bench">
        <div className="work">
          <div className="viewport">
            <Canvas dpr={[1, 1.35]} camera={{ position: [0, 3, innerWidth < 700 ? 12 : 7], fov: 44 }}>
              <Scene points={active.points} index={index} />
              {play && <Clock tick={(dt) => move((v) => (v + dt * speed * 5) % 100)} />}
            </Canvas>
          </div>
          <div className="tools">
            <select aria-label="Orbit" value={j} onChange={(e) => path(+e.target.value)}>
              {list.map((v, i) => (
                <option key={v.name} value={i}>
                  {v.name}
                </option>
              ))}
            </select>
            <button onClick={() => set(!play)}>{play ? 'Pause' : 'Play'}</button>
            <select aria-label="Time scale" value={speed} onChange={(e) => rate(+e.target.value)}>
              {[0.25, 1, 2, 4].map((v) => (
                <option key={v} value={v}>
                  {v}×
                </option>
              ))}
            </select>
            <Slider name="Path" value={Math.round(progress)} set={move} suffix="%" />
          </div>
        </div>
        <div className="tree">
          <div className="eyebrow">{active.name}</div>
          <p>
            {source
              ? 'Select a track and scrub the exported samples.'
              : 'Compare two schematic spirals. Altitude changes and spacecraft size are exaggerated to show orbital decay. The two paths are independent of my Neutron 2 study.'}
          </p>
          {status && <p>{status}</p>}
          <Chart
            title="Altitude vs. time"
            data={source ? { ...data, series: [source] } : {}}
            at={source?.points[index]?.[0] ?? 0}
          />
          {source?.ground && <img width="100%" src={source.ground} alt="Ground track" />}
        </div>
      </div>
    </Stage>
  )
}
function Clock({ tick }: { tick: (dt: number) => void }) {
  useFrame((_, dt) => tick(dt))
  return null
}
