import { useEffect, useState } from 'react'
import * as T from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js'
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js'

function dispose(root: T.Object3D) {
  const resources = new Set<T.Material | T.BufferGeometry | T.Texture>()
  root.traverse((o) => {
    if (o instanceof T.Mesh) {
      resources.add(o.geometry)
      for (const mat of [o.material].flat()) {
        resources.add(mat)
        for (const val of Object.values(mat)) if (val instanceof T.Texture) resources.add(val)
      }
    }
  })
  resources.forEach((r) => r.dispose())
}
export function useAssembly(url: string) {
  const [model, set] = useState<T.Object3D>()
  const [status, report] = useState('Loading assembly…')
  useEffect(() => {
    let live = true,
      asset: T.Object3D | undefined
    const progress = (e: ProgressEvent) => {
      if (live && e.total) report('Loading assembly · ' + Math.floor((e.loaded / e.total) * 100) + '%')
    }
    async function load() {
      if (/\.obj$/i.test(url)) return new OBJLoader().loadAsync(url, progress)
      if (/\.stl$/i.test(url)) {
        const mesh = new T.Mesh(
          await new STLLoader().loadAsync(url, progress),
          new T.MeshStandardMaterial(),
        )
        mesh.name = 'Solid'
        return mesh
      }
      return (await new GLTFLoader().loadAsync(url, progress)).scene
    }
    load()
      .then((obj) => {
        if (!live) {
          dispose(obj)
          return
        }
        asset = obj
        obj.traverse((o) => {
          if (o instanceof T.Mesh) o.castShadow = o.receiveShadow = true
        })
        set(obj)
        report('')
      })
      .catch(() => {
        if (live) report('Unable to load this model. The project overview is still available.')
      })
    return () => {
      live = false
      if (asset) dispose(asset)
    }
  }, [url])
  return { model, status }
}
