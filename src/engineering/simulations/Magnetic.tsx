import { useState, useMemo } from 'react'
import { Canvas } from '@react-three/fiber'
import { Line, OrbitControls } from '@react-three/drei'
import { Plane, Vector3, DoubleSide } from 'three'
import { Stage, Slider, Lights } from '../Stage'
import { Chart } from '../Chart'
import { useData } from '../dataLoader'
import type { Experience, XYZ } from '../data/registry'
function Circuit({
  angle,
  gap,
  spread,
  section,
  field,
}: {
  angle: number
  gap: number
  spread: number
  section: boolean
  field: boolean
}) {
  const planes = useMemo(() => (section ? [new Plane(new Vector3(0, 0, -1), 0)] : []), [section])
  const finish = (color: string) => (
    <meshStandardMaterial
      {...{ color, clippingPlanes: planes, side: DoubleSide }}
      roughness={0.34}
      metalness={0.39}
    />
  )
  const offset = spread * 0.012,
    base = -1.25 - gap * 0.09 - offset
  return (
    <group position-y={0.4}>
      <mesh position-y={base - 0.2}>
        <boxGeometry args={[6, 0.4, 3.6]} />
        {finish('#818e96')}
      </mesh>
      {[-1, 1].map((i) => (
        <group key={i}>
          <mesh position-x={i * (1.26 + offset)}>
            <boxGeometry args={[0.93, 2.5, 2]} />
            {finish('#b3bdc7')}
          </mesh>
          <mesh position={[i * 0.365, -0.59, 0]}>
            <boxGeometry args={[0.72, 0.82, 1.72]} />
            {finish(i === 1 ? '#d85934' : '#396fac')}
          </mesh>
        </group>
      ))}
      <group rotation-z={(angle * Math.PI) / 180} position-y={0.6 + offset}>
        {[-1, 1].map((i) => (
          <mesh key={i} rotation-x={Math.PI / 2}>
            <cylinderGeometry
              args={[0.718, 0.718, 1.76, 40, 1, false, i === 1 ? 0 : Math.PI, Math.PI]}
            />
            {finish(i === 1 ? '#d85934' : '#396fac')}
          </mesh>
        ))}
        <mesh rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.123, 0.123, 2.28]} />
          {finish('#b1b1b1')}
        </mesh>
      </group>
      {field &&
        [0, 1, 2].map((i) => {
          const mix = Math.cos((angle * Math.PI) / 360) ** 2,
            y = base - 0.08 - 0.1 * i,
            x = 1.12 + offset + 0.14 * i
          const points: XYZ[] = [
            [0.13, 0.6 + offset, 0],
            [x, 0.6 + offset, 0],
            [x, y * mix - 0.55 * (1 - mix), 0],
            [-x, y * mix - 0.55 * (1 - mix), 0],
            [-x, 0.6 + offset, 0],
            [-0.13, 0.6 + offset, 0],
          ]
          return (
            <Line
              key={i}
              points={points}
              color="#ffda84"
              lineWidth={1.5}
              depthTest={false}
              transparent
              renderOrder={5}
            />
          )
        })}
    </group>
  )
}
export default function Magnetic({ exp }: { exp: Experience }) {
  const [angle, rotate] = useState(0),
    [gap, lift] = useState(2),
    [spread, split] = useState(0),
    [section, cut] = useState(false),
    [field, lines] = useState(true)
  const { data, status } = useData(exp)
  return (
    <Stage title="Magnetic circuit · Illustrative">
      <div className="bench">
        <div className="work">
          <div className="tools">
            <button aria-pressed={angle === 0} onClick={() => rotate(0)}>
              ON
            </button>
            <button aria-pressed={angle === 180} onClick={() => rotate(180)}>
              OFF
            </button>
            <button aria-pressed={field} onClick={() => lines(!field)}>
              Field paths
            </button>
            <button aria-pressed={section} onClick={() => cut(!section)}>
              Cross section
            </button>
          </div>
          <div className="viewport">
            <Canvas
              camera={{ position: [3, 2, 9], fov: 45 }}
              dpr={[1, 1.35]}
              onCreated={({ gl }) => (gl.localClippingEnabled = true)}
            >
              <Lights />
              <OrbitControls />
              <Circuit {...{ angle, gap, spread, section, field }} />
            </Canvas>
          </div>
          <div className="tools">
            <Slider name="Magnet" max={180} value={angle} set={rotate} suffix="°" />
            <Slider name="Air gap" max={10} step={0.1} value={gap} set={lift} suffix=" mm" />
            <Slider name="Explode" value={spread} set={split} suffix="%" />
          </div>
        </div>
        <div className="tree">
          <div className="eyebrow">
            {angle === 180 ? 'Internal return' : angle ? 'Rotating magnet' : 'External path'}
          </div>
          <p>
            The two colors distinguish magnet poles. The rotor turns above a fixed magnet between
            ferromagnetic pole pieces.
          </p>
          <p>
            {angle === 180
              ? 'Opposing orientations favor a path inside the assembly.'
              : 'With poles aligned, the circuit can close through the steel plate below. Widening the air gap increases reluctance.'}
          </p>
          <p>Gold paths are schematic. Gap settings are illustrative. No forces are calculated.</p>
          {status && <p>{status}</p>}
          <Chart title="Adhesion force vs. gap" data={data} at={gap} />
        </div>
      </div>
    </Stage>
  )
}
