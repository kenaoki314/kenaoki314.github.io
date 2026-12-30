import { useFrame } from '@react-three/fiber'
import { useState, useRef, Suspense } from 'react'
import { Group } from 'three'
import { Html } from '@react-three/drei'
import { keepsakes } from '../../data/keepsakes'
import { profile } from '../../data/profile'
import { Model } from '../../spacecraft/Spacecraft'
import { go, portfolio } from '../../hooks/useRoute'
import { AssetBoundary } from './BodyMesh'
import { registry, station, interactive } from '../../engineering/data/registry'
import type { Body } from '../../types'
export function Outpost({
  target,
  index,
  clock,
  instant,
}: {
  target: Body
  index: number
  clock: { current: number }
  instant: boolean
}) {
  const root = useRef<Group>(null!),
    [over, set] = useState(false)
  const exp = registry[target.contentId]
  useFrame(() => {
    const a = 0.025 * clock.current + index * 2.5 + 0.46
    root.current.position.set(Math.cos(a) * 1.72, Math.sin(a) * 1.78, Math.sin(a) * 1.8)
    root.current.rotation.set(0.23, a * 0.3 + 0.4, 0.34)
  })
  const id = target.contentId
  return (
    <group
      ref={root}
      onPointerOver={(e) => {
        e.stopPropagation()
        set(true)
      }}
      onPointerOut={() => set(false)}
      onClick={(e) => {
        e.stopPropagation()
        if (e.delta < 5) go((instant ? interactive : station)(id))
      }}
    >
      <group scale={over ? 0.12 : 0.093}>
        <AssetBoundary fallback={null}>
          <Suspense fallback={null}>
            <Model path="/assets/models/station.glb" />
          </Suspense>
        </AssetBoundary>
      </group>
      {over && (
        <Html center zIndexRange={[3, 2]} style={{ pointerEvents: 'none' }}>
          <span className="souvenir">{exp.station}</span>
        </Html>
      )}
    </group>
  )
}
export function Keepsakes({ clock, resume }: { clock: { current: number }; resume?: boolean }) {
  const [selected, pick] = useState(-1),
    [over, hover] = useState(-1)
  const refs = useRef<(Group | null)[]>([])
  useFrame(() =>
    refs.current.forEach((g, i) => {
      if (g) g.rotation.set(0.9, 0.32 + clock.current * 0.11, 0.26 + i)
    }),
  )
  const objects = resume
    ? [{ name: 'Resume', copy: '', angle: 0, model: 'satellite', scale: 0.21 }]
    : keepsakes
  return (
    <>
      {objects.map(({ name, angle: a, scale, model, copy }, i) => (
        <group
          key={name}
          position={
            resume ? [-1.41, 1.01, 0.34] : [Math.cos(a) * 9.25, Math.cos(a) * 1.22, Math.sin(a) * 9.25]
          }
          onPointerOver={(e) => {
            e.stopPropagation()
            hover(i)
          }}
          onPointerOut={() => hover(-1)}
          onClick={(e) => {
            e.stopPropagation()
            if (e.delta < 6) {
              if (resume) {
                if (profile.resume) location.href = profile.resume
                else go(portfolio + '/resume')
              } else pick(i === selected ? -1 : i)
            }
          }}
        >
          <group
            ref={(g) => {
              refs.current[i] = g
            }}
            scale={scale * (over === i ? 1.36 : 1)}
          >
            <AssetBoundary fallback={null}>
              <Suspense fallback={null}>
                <Model path={'/assets/models/' + model + '.glb'} />
              </Suspense>
            </AssetBoundary>
            <mesh>
              <sphereGeometry args={[1.22, 8, 8]} />
              <meshBasicMaterial visible={false} />
            </mesh>
          </group>
          {(selected === i || over === i) && (
            <Html
              center
              zIndexRange={[4, 3]}
              style={{ pointerEvents: selected === i ? 'auto' : 'none' }}
            >
              <div className="souvenir">
                {name}
                {selected === i && (
                  <>
                    <p>{copy}</p>
                    <button onClick={() => pick(-1)}>Close</button>
                  </>
                )}
              </div>
            </Html>
          )}
        </group>
      ))}
    </>
  )
}
