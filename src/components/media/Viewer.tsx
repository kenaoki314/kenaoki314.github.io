import { Canvas, useFrame } from '@react-three/fiber'
import { Bounds, Center, Clone, OrbitControls, useGLTF } from '@react-three/drei'
import { Suspense, useState, useRef } from 'react'
import { Group, Vector3 } from 'three'
import { Maximize, RotateCcw } from 'lucide-react'
import { AssetBoundary } from '../scene/BodyMesh'
import type { Entry } from '../../types'
type Props = { url: string; annotations?: Entry['annotations'] }
function Asset({ url, annotations, elements }: Props & { elements: HTMLSpanElement[] }) {
  const glb = useGLTF(url)
  const origin = useRef<Group>(null!)
  const p = new Vector3()
  useFrame(({ camera, size }) => {
    annotations?.forEach(({ position }, i) => {
      if (!elements[i]) return
      origin.current.localToWorld(p.fromArray(position)).project(camera)
      elements[i].style.transform =
        'translate(' +
        ((p.x + 1) * size.width) / 2 +
        'px,' +
        ((1 - p.y) * size.height) / 2 +
        'px) translate(-50%,-50%)'
    })
  })
  return (
    <Center>
      <group ref={origin}>
        <Clone object={glb.scene} />
      </group>
    </Center>
  )
}
export default function Viewer({ url, annotations }: Props) {
  const wrap = useRef<HTMLDivElement>(null!)
  const elements = useRef<HTMLSpanElement[]>([])
  const [reset, setReset] = useState(0),
    [labels, show] = useState(false)
  const fallback = (
    <a href={url} download>
      3D preview unavailable · Download model
    </a>
  )
  return (
    <div className="viewer" ref={wrap}>
      <AssetBoundary fallback={fallback}>
        <Canvas
          key={reset}
          camera={{ position: [-7, 6, 9], fov: 36 }}
          fallback={fallback}
          dpr={[1, 1.5]}
        >
          <hemisphereLight intensity={1.3} />
          <directionalLight position={[4, 5, 2]} intensity={2.4} />
          <directionalLight position={[-5, 2, -3]} intensity={1.5} color="#ffbf80" />
          <OrbitControls makeDefault />
          <Suspense fallback={null}>
            <Bounds fit clip observe margin={1.12}>
              <Asset url={url} annotations={annotations} elements={elements.current} />
            </Bounds>
          </Suspense>
        </Canvas>
      </AssetBoundary>
      {annotations?.map(({ label }, i) => (
        <span
          ref={(e) => {
            if (e) elements.current[i] = e
          }}
          hidden={!labels}
          key={label}
          className="annotation"
        >
          {label}
        </span>
      ))}
      <div className="viewerControls">
        {annotations && (
          <button aria-pressed={labels} onClick={() => show(!labels)}>
            Annotations
          </button>
        )}
        <button aria-label="Reset model view" onClick={() => setReset((n) => n + 1)}>
          <RotateCcw />
        </button>
        {document.fullscreenEnabled && (
          <button
            aria-label="Fullscreen model"
            onClick={() =>
              document.fullscreenElement ? document.exitFullscreen() : wrap.current.requestFullscreen()
            }
          >
            <Maximize />
          </button>
        )}
      </div>
    </div>
  )
}
