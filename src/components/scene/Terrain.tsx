import { useMemo, useEffect } from 'react'
import {
  PlaneGeometry,
  BufferAttribute,
  Color,
  InstancedMesh,
  DodecahedronGeometry,
  MeshStandardMaterial,
  Object3D,
  MathUtils,
} from 'three'
import { randomSequence } from './Starfield'
const craters = [
  [-4, -3, 1.9],
  [4.3, -5, 2.2],
  [1.7, 2, 0.58],
  [-2, 2, 0.85],
  [-8, -14, 4.2],
  [2, -16, 3.8],
  [0, 8, 2],
]
export function height(x: number, z: number) {
  let y =
    0.14 * Math.sin(x * 0.92 + z * 0.37) + 0.085 * Math.cos(z * 1.8) + 0.056 * Math.sin(x * 2.7 - z)
  for (const [a, b, r] of craters) {
    const d = Math.hypot(x - a, z - b) / r
    y += r * (0.135 * Math.exp(-((d - 1) ** 2) * 38) - 0.37 * Math.exp(-d * d * 2.8))
  }
  const dist = Math.hypot(x, z)
  return (
    MathUtils.smoothstep(dist, 0.34, 2.1) *
    (y +
      MathUtils.smoothstep(dist, 9, 29) *
        (1.38 + 0.72 * Math.sin(x * 0.74 + z * 0.4) + 0.6 * Math.cos(z * 0.73)))
  )
}
export function Terrain({ hot = false }: { hot?: boolean }) {
  const { ground, rocks } = useMemo(() => {
    const random = randomSequence(180)
    const ground = new PlaneGeometry(
      82,
      82,
      innerWidth < 700 ? 210 : 356,
      innerWidth < 700 ? 210 : 356,
    ).rotateX(-Math.PI / 2)
    const p = ground.attributes.position,
      colors = new Float32Array(p.count * 3)
    const color = new Color(hot ? '#c06931' : '#89898d')
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        z = p.getZ(i),
        h = height(x, z)
      p.setY(i, h + random() * 0.052 * Math.min(1, Math.hypot(x, z)))
      color
        .clone()
        .multiplyScalar(0.56 + 0.48 * random() + 0.11 * Math.sin(3 * x + 4 * h))
        .toArray(colors, 3 * i)
    }
    ground.setAttribute('color', new BufferAttribute(colors, 3))
    ground.computeVertexNormals()
    const rocks = new InstancedMesh(
      new DodecahedronGeometry(1),
      new MeshStandardMaterial({ color: hot ? '#8a4b25' : '#737276', flatShading: true }),
      1300,
    )
    const obj = new Object3D()
    for (let i = 0; i < rocks.count; i++) {
      const a = random() * Math.PI * 2,
        r = 0.55 + random() ** 1.6 * 22,
        x = Math.cos(a) * r,
        z = Math.sin(a) * r
      const size = 0.011 + random() ** 6 * Math.min(0.45, 0.045 * r)
      obj.position.set(x, height(x, z), z)
      obj.rotation.set(random(), random() * 6, random())
      obj.scale.set(size * 1.5, size * 0.74, size)
      obj.updateMatrix()
      rocks.setMatrixAt(i, obj.matrix)
    }
    return { ground, rocks }
  }, [hot])
  useEffect(
    () => () => {
      ground.dispose()
      rocks.dispose()
      rocks.geometry.dispose()
      ;(rocks.material as MeshStandardMaterial).dispose()
    },
    [ground, rocks],
  )
  return (
    <>
      <mesh geometry={ground} receiveShadow castShadow>
        <meshStandardMaterial vertexColors roughness={0.96} />
      </mesh>
      <primitive object={rocks} castShadow receiveShadow />
    </>
  )
}
