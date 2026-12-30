import { useMemo, useState, useRef, useLayoutEffect, type ComponentRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, Html } from '@react-three/drei'
import { Vector3, Box3, Plane, Mesh, MathUtils, DoubleSide, Object3D, MeshStandardMaterial } from 'three'
import { Stage, Slider, Lights } from '../Stage'
import { publicPath, type Assembly, type XYZ } from '../data/registry'
import { useAssembly } from './Asset'
const views: Record<string, XYZ> = {
  Isometric: [0.82, 0.72, 1.12],
  Front: [1, 0, 0],
  Side: [0, 0, 1],
  Top: [0, 1, 0.00001],
}
const defaults = {
  Grid: true,
  Axes: false,
  Wireframe: false,
  Housing: false,
  Section: false,
  Annotations: false,
}
type SceneProps = {
  model: Object3D
  assembly: Assembly
  flags: typeof defaults
  explode: number
  cut: number
  selected: number
  pick: (i: number) => void
  isolate: boolean
  hidden: number[]
  view: string
  reset: number
}
function Scene({
  model,
  assembly,
  flags,
  explode,
  cut,
  selected,
  pick,
  isolate,
  hidden,
  view,
  reset,
}: SceneProps) {
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null!)
  const { camera, size } = useThree()
  const plane = useMemo(() => new Plane(new Vector3(0, 0, -1), 0), [])
  const parts = useMemo(
    () =>
      assembly.parts.map((part, i) => {
        const nodes = part.nodes.map((n) => model.getObjectByName(n)).filter((n): n is Object3D => !!n)
        const materials = new Set<MeshStandardMaterial>()
        const cache = new Map<MeshStandardMaterial, MeshStandardMaterial>()
        for (const node of nodes)
          node.traverse((o) => {
            o.userData.part = i
            if (o instanceof Mesh) {
              const clone = (m: MeshStandardMaterial) => {
                const previous = cache.get(m)
                if (previous) return previous
                const material = m.clone()
                cache.set(m, material)
                materials.add(material)
                return material
              }
              o.material = Array.isArray(o.material) ? o.material.map(clone) : clone(o.material)
            }
          })
        return {
          nodes,
          materials,
          origins: nodes.map((o) => o.position.clone()),
          delta: new Vector3(...part.offset),
        }
      }),
    [assembly, model],
  )
  const tween = useRef({ amount: 0, moving: true })
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  useLayoutEffect(() => {
    plane.constant = (cut / 100) * 3.9
    parts.forEach(({ nodes, materials }, i) => {
      nodes.forEach((n) => (n.visible = !hidden.includes(i) && (!isolate || selected === i)))
      materials.forEach((m) => {
        m.wireframe = flags.Wireframe
        m.transparent = !!(flags.Housing && assembly.parts[i].housing)
        m.opacity = m.transparent ? 0.22 : 1
        m.depthWrite = !m.transparent
        m.emissive?.set(i === selected ? '#b74b0c' : '#000')
        m.clippingPlanes = flags.Section ? [plane] : []
        m.side = DoubleSide
        m.needsUpdate = true
      })
    })
  }, [flags, cut, hidden, isolate, selected, assembly, parts, plane])
  useLayoutEffect(() => {
    tween.current.moving = true
  }, [selected, view, reset, size, explode, isolate])
  useFrame((_, dt) => {
    const t = tween.current,
      a = reduced ? 1 : 1 - Math.exp(-dt * 8)
    t.amount = MathUtils.lerp(t.amount, explode / 100, a)
    parts.forEach(({ nodes, origins, delta }) =>
      nodes.forEach((o, j) => o.position.copy(origins[j]).addScaledVector(delta, t.amount)),
    )
    const c = controls.current
    if (!c || !t.moving) return
    const box = new Box3()
    const focused = parts[selected]
    if (focused) focused.nodes.forEach((o) => box.expandByObject(o))
    if (box.isEmpty()) box.setFromObject(model)
    const center = box.getCenter(new Vector3())
    const span = box.getSize(new Vector3())
    const distance = Math.max(
      1.4,
      span.length() * (view === 'Isometric' ? (focused ? 1.23 : 1.13) : 1.55),
      (span.length() * 1.7 * size.height) / size.width,
    )
    const eye = new Vector3(...views[view]).setLength(distance).add(center)
    camera.position.lerp(eye, a)
    c.target.lerp(center, a)
    c.update()
    if (eye.distanceTo(camera.position) < 0.002 && Math.abs(t.amount - explode / 100) < 0.001)
      t.moving = false
  })
  return (
    <>
      <Lights />
      <OrbitControls
        makeDefault
        ref={controls}
        onStart={() => (tween.current.moving = false)}
        minDistance={0.35}
        maxDistance={90}
      />
      <group
        scale={assembly.scale ?? 1}
        onClick={(e) => {
          e.stopPropagation()
          if (e.delta < 5 && e.object.userData.part !== undefined) pick(e.object.userData.part)
        }}
      >
        <primitive object={model} />
        {flags.Annotations &&
          assembly.parts.map((p, i) => {
            const at = p.annotation ?? p.joint?.pivot
            return at && !hidden.includes(i) && (!isolate || i === selected) ? (
              <Html
                key={p.name}
                position={new Vector3(...at).addScaledVector(parts[i].delta, explode / 100)}
                center
                zIndexRange={[3, 1]}
              >
                <button className="pin" onClick={() => pick(i)}>
                  {i + 1}
                </button>
              </Html>
            ) : null
          })}
      </group>
      {flags.Grid && <gridHelper args={[28, 56, '#73777b', '#44494e']} position-y={-1.6} />}
      {flags.Axes && <axesHelper args={[4]} />}
    </>
  )
}
export default function Viewer({ assembly }: { assembly: Assembly }) {
  const { model, status } = useAssembly(publicPath(assembly.source)!)
  const [view, setView] = useState('Isometric'),
    [reset, bump] = useState(0),
    [selected, select] = useState(-1),
    [hidden, hide] = useState<number[]>([]),
    [isolate, solo] = useState(false),
    [flags, toggle] = useState(defaults),
    [cut, section] = useState(0),
    [explode, split] = useState(0)
  const part = assembly.parts[selected]
  function pick(i: number) {
    select(i)
    hide((h) => h.filter((j) => j !== i))
    bump((n) => n + 1)
  }
  function restore() {
    hide([])
    solo(false)
    pick(-1)
  }
  return (
    <Stage title={'Assembly inspection · ' + assembly.source.classification}>
      <div className="bench">
        <div className="work">
          <div className="tools">
            {Object.keys(views).map((v) => (
              <button
                key={v}
                aria-pressed={view === v}
                onClick={() => {
                  setView(v)
                  bump((n) => n + 1)
                }}
              >
                {v}
              </button>
            ))}
            <button
              onClick={() => {
                setView('Isometric')
                restore()
              }}
            >
              Reset camera
            </button>
          </div>
          <div className="viewport">
            {status ||
              (model && (
                <Canvas
                  camera={{ position: [6, 5, 8], fov: 36 }}
                  dpr={[1, 1.5]}
                  onCreated={({ gl }) => (gl.localClippingEnabled = true)}
                  onPointerMissed={() => {
                    if (!isolate) pick(-1)
                  }}
                >
                  <Scene
                    {...{
                      model,
                      assembly,
                      view,
                      reset,
                      selected,
                      hidden,
                      isolate,
                      flags,
                      cut,
                      explode,
                      pick,
                    }}
                  />
                </Canvas>
              ))}
          </div>
          <div className="tools">
            {(Object.keys(defaults) as (keyof typeof defaults)[]).map((k) => (
              <button
                key={k}
                aria-pressed={flags[k]}
                onClick={() => toggle({ ...flags, [k]: !flags[k] })}
              >
                {k === 'Housing' ? 'Transparent housing' : k}
              </button>
            ))}
          </div>
          <div className="tools">
            <Slider name="Exploded view" value={explode} set={split} suffix="%" />
            {flags.Section && <Slider name="Section plane" min={-100} value={cut} set={section} />}
          </div>
        </div>
        <div className="tree">
          <div className="eyebrow">Components</div>
          {assembly.parts.map((p, i) => (
            <button key={p.name} onClick={() => pick(i)} aria-pressed={selected === i}>
              <small>{String(i + 1).padStart(2, '0')}</small>
              {p.name}
              {hidden.includes(i) && ' · hidden'}
            </button>
          ))}
          <div className="tools">
            {part && (
              <>
                <button aria-pressed={isolate} onClick={() => solo(!isolate)}>
                  Isolate
                </button>
                <button
                  onClick={() => {
                    hide([...hidden, selected])
                    solo(false)
                    pick(-1)
                  }}
                >
                  Hide
                </button>
              </>
            )}
            <button onClick={restore}>Restore all</button>
          </div>
          {part ? (
            <div aria-live="polite">
              <strong>{part.name}</strong>
              <p>{part.note}</p>
              {part.material && <p>{part.material}</p>}
              {part.process && <p>{part.process}</p>}
            </div>
          ) : (
            <p>
              Select a part to inspect it. Drag to orbit, right-drag to pan and scroll or pinch to zoom.
            </p>
          )}
        </div>
      </div>
    </Stage>
  )
}
