import { useFrame } from '@react-three/fiber'
import { Clone, useGLTF } from '@react-three/drei'
import { useRef, Suspense } from 'react'
import { Group } from 'three'
import { flight } from '../config/flight'
import { AssetBoundary } from '../components/scene/BodyMesh'
import { EngineEffects } from './EngineEffects'
import type { FlightController } from './FlightController'

// Begin the signature asset request as soon as the lazy scene bundle loads.
useGLTF.preload(flight.model)
export function Model({ path }: { path: string }) {
  return <Clone object={useGLTF(path).scene} />
}
function Proxy() {
  return (
    <group>
      <mesh rotation-z={-Math.PI / 2}>
        <capsuleGeometry args={[1.07, 6.8, 6, 14]} />
        <meshStandardMaterial color="#eeeae0" />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[-1.85, 0, s * 1.9]} rotation-y={s * 0.65} scale={[2.6, 0.19, 1.3]}>
          <octahedronGeometry />
          <meshStandardMaterial color="#e6ddd2" />
        </mesh>
      ))}
      <mesh position={[2, 0.86, 0]} scale={[1.4, 0.5, 0.9]}>
        <sphereGeometry />
        <meshStandardMaterial color="#252934" />
      </mesh>
    </group>
  )
}
export function Spacecraft({
  ship,
  mission,
  low,
}: {
  ship: FlightController
  mission: () => void
  low: boolean
}) {
  const ref = useRef<Group>(null!)
  useFrame(() => {
    ref.current.position.copy(ship.pos)
    ref.current.quaternion.copy(ship.q)
    ref.current.scale.setScalar(ship.length / 10)
  })
  const backup = (
    <AssetBoundary fallback={<Proxy />}>
      <Model path={low ? flight.model : flight.proxy} />
    </AssetBoundary>
  )
  return (
    <group
      ref={ref}
      onPointerOver={(e) => {
        e.stopPropagation()
        document.body.style.cursor = 'pointer'
      }}
      onPointerOut={() => (document.body.style.cursor = '')}
      onClick={(e) => {
        e.stopPropagation()
        if (e.delta < 6) {
          document.body.style.cursor = ''
          mission()
        }
      }}
    >
      <Suspense fallback={null}>
        <AssetBoundary key={String(low)} fallback={backup}>
          <Model path={low ? flight.proxy : flight.model} />
        </AssetBoundary>
        <EngineEffects ship={ship} />
      </Suspense>
    </group>
  )
}
