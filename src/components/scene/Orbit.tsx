import { useMemo, useEffect } from 'react'
import * as THREE from 'three'
import { scene } from '../../config/scene'
import type { Body } from '../../types'
import { randomSequence } from './Starfield'

import { pointAt } from '../../spacecraft/TrajectoryPlanner'
import { useGLTF } from '@react-three/drei'

export function Orbit({ body, selected }: { body: Body; selected?: boolean }) {
  const line = useMemo(() => {
    const points = Array.from({ length: 192 }, (_, i) =>
      pointAt(body, (Math.PI * i) / 96, new THREE.Vector3()),
    )
    return new THREE.LineLoop(
      new THREE.BufferGeometry().setFromPoints(points),
      new THREE.LineBasicMaterial({
        color: scene.orbitColor,
        transparent: true,
        opacity: selected ? 0.58 : scene.orbitOpacity,
        depthWrite: false,
      }),
    )
  }, [body, selected])
  useEffect(
    () => () => {
      line.geometry.dispose()
      line.material.dispose()
    },
    [line],
  )
  return <primitive object={line} />
}

export function Asteroids({ fallback = false }: { fallback?: boolean }) {
  return fallback ? <Belt /> : <RockBelt />
}
function RockBelt() {
  const glb = useGLTF('/assets/models/asteroid.glb')
  return <Belt geo={(glb.scene.getObjectByProperty('isMesh', true) as THREE.Mesh)?.geometry} />
}
function Belt({ geo }: { geo?: THREE.BufferGeometry }) {
  const rocks = useMemo(() => {
    const rand = randomSequence(59)
    const mesh = new THREE.InstancedMesh(
      geo ?? new THREE.DodecahedronGeometry(1),
      new THREE.MeshStandardMaterial({ color: '#918f92' }),
      scene.asteroidCount,
    )
    const obj = new THREE.Object3D()
    for (let i = 0; i < mesh.count; i++) {
      const a = rand() * Math.PI * 2,
        r = 8.9 + rand() * 0.48
      const x = Math.cos(a) * r
      obj.position.set(x, x * scene.slope + rand() * 0.38 - 0.19, Math.sin(a) * r)
      obj.rotation.set(rand() * 3, rand() * 3, 0)
      obj.scale.setScalar(0.009 + 0.034 * rand())
      obj.scale.x *= 1.45
      obj.updateMatrix()
      mesh.setMatrixAt(i, obj.matrix)
    }
    return mesh
  }, [geo])
  useEffect(
    () => () => {
      rocks.dispose()
      rocks.material.dispose()
      if (!geo) rocks.geometry.dispose()
    },
    [rocks, geo],
  )
  return <primitive object={rocks} />
}
