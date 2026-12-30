import { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Clone, useGLTF } from '@react-three/drei'
import { Terrain, height } from './Terrain'
import { BodyMesh, AssetBoundary } from './BodyMesh'
import { earth } from '../../engineering/simulations/OrbitLab'
function Figure() {
  const suit = useGLTF('/assets/models/suit.glb')
  const shuttle = useGLTF('/assets/models/aoki-01-low.glb')
  return (
    <>
      <group rotation-y={0.26}>
        <Clone object={suit.scene} castShadow receiveShadow />
      </group>
      <group position={[6.7, height(6.7, -10) + 0.52, -10]} scale={0.47} rotation-y={0.4}>
        <Clone object={shuttle.scene} castShadow receiveShadow />
      </group>
    </>
  )
}
export default function Surface() {
  return (
    <>
      <Canvas
        shadows
        camera={{ fov: 39, position: [0.25, 1.39, innerWidth < 700 ? 8.5 : 6.6] }}
        dpr={[1, 1.5]}
      >
        <color attach="background" args={['#000']} />
        <OrbitControls
          target={[0, 1.81, 0]}
          enablePan={false}
          minDistance={3}
          maxDistance={11}
          maxPolarAngle={1.68}
          minPolarAngle={1.1}
        />
        <hemisphereLight intensity={0.37} color="#b6ceff" groundColor="#d9ccc3" />
        <directionalLight
          position={[12, 3, -6]}
          color="#fff7e7"
          intensity={4.2}
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-camera-left={-14}
          shadow-camera-right={14}
          shadow-camera-top={12}
          shadow-camera-bottom={-12}
          shadow-bias={-0.0002}
          shadow-normalBias={0.012}
        />
        <Terrain />
        <Suspense fallback={null}>
          <Figure />
        </Suspense>
        <group position={[innerWidth < 700 ? -3.1 : -6.6, 6.75, -22]} scale={0.78}>
          <BodyMesh body={earth} quality="medium" time={{ current: 0 }} hero hover={false} />
        </group>
      </Canvas>
      <div className="oneDay">One day.</div>
    </>
  )
}
