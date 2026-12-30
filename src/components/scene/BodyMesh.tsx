import { Component, Suspense, useEffect, useMemo, useRef, type ReactNode } from 'react'
import { Clone, useGLTF, useTexture } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { Body } from '../../types'
import { scene } from '../../config/scene'
import { vertex, fragment, noiseMap } from './surface'

import { presets, type Quality } from '../../config/flight'
const spheres = Object.fromEntries(
  Object.values(presets).map(({ segments: n }) => [n, new THREE.SphereGeometry(1, n, n / 2)]),
)
const sphere = spheres[72]

export class AssetBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { failed: boolean }
> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

function CustomModel({ url }: { url: string }) {
  const { scene } = useGLTF(url)
  const bounds = useMemo(
    () => new THREE.Box3().setFromObject(scene).getBoundingSphere(new THREE.Sphere()),
    [scene],
  )
  return (
    <group scale={1 / (bounds.radius || 1)}>
      <Clone object={scene} position={bounds.center.clone().negate()} />
    </group>
  )
}

function Textured({ url }: { url: string }) {
  const map = useTexture(url)
  map.colorSpace = THREE.SRGBColorSpace
  return (
    <mesh geometry={sphere}>
      <meshStandardMaterial map={map} />
    </mesh>
  )
}

function Halo({ body }: { body: Body }) {
  const star = body.type === 'star'
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 512
    const ctx = canvas.getContext('2d')!
    const g = ctx.createRadialGradient(256, 256, 0, 256, 256, 256)
    for (const [pos, alpha] of star
      ? [
          [0, 1],
          [0.19, 1],
          [0.208, 0.82],
          [0.24, 0.39],
          [0.32, 0.17],
          [0.53, 0.055],
          [1, 0],
        ]
      : [
          [0, 0.7],
          [0.64, 0.45],
          [0.675, 0.27],
          [0.71, 0.105],
          [0.82, 0.03],
          [1, 0],
        ]) {
      g.addColorStop(pos, 'rgba(255,255,255,' + alpha + ')')
    }
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 512, 512)
    return new THREE.CanvasTexture(canvas)
  }, [star])
  const size = star ? 10 : 3
  return (
    <sprite scale={[size, size, 1]} raycast={() => {}}>
      <spriteMaterial
        map={texture}
        color={body.atmosphereColor ?? body.color}
        transparent
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </sprite>
  )
}

export function BodyMesh({
  body,
  hover,
  time,
  quality,
  hero,
}: {
  body: Body
  quality: Quality
  hero: boolean
  hover: boolean
  time: { current: number }
}) {
  const pivot = useRef<THREE.Group>(null!)
  const uniforms = useMemo(
    () => ({
      stellar: { value: body.stellar ? 1 : 0 },
      warm: { value: body.warm ? 1 : 0 },
      tint: { value: new THREE.Color(body.color) },
      atmosphere: { value: new THREE.Color(body.atmosphereColor ?? body.color) },
      sunDirection: { value: new THREE.Vector3() },
      kind: {
        value:
          body.type === 'star'
            ? 0
            : body.type === 'moon'
              ? 7
              : 1 + ['venus', 'lava', 'iron', 'ocean', 'gas', 'ice'].indexOf(body.terrain ?? 'iron'),
      },
      clock: { value: 0 },
      detail: { value: 4 },
      atlas: { value: noiseMap },
      highlight: { value: 0 },
    }),
    [body],
  )
  useFrame(() => {
    pivot.current.rotation.y = THREE.MathUtils.degToRad(
      time.current * (body.rotationSpeed ?? scene.spin),
    )
    pivot.current.getWorldPosition(uniforms.sunDirection.value).negate().normalize()
    if (hero) uniforms.sunDirection.value.set(0.55, 0.64, -0.52)
    uniforms.clock.value = time.current
    uniforms.detail.value = presets[quality].detail
    uniforms.highlight.value = Number(hover)
  })
  const material = useMemo(
    () => new THREE.ShaderMaterial({ uniforms, vertexShader: vertex, fragmentShader: fragment }),
    [uniforms],
  )
  useEffect(() => () => material.dispose(), [material])
  const basic = (
    <mesh geometry={spheres[presets[quality].segments]}>
      <primitive object={material} attach="material" />
    </mesh>
  )
  return (
    <group
      scale={body.radius * (hover ? 1.025 : 1)}
      rotation-z={-THREE.MathUtils.degToRad(body.axialTilt ?? 0)}
    >
      <group ref={pivot}>
        {body.modelPath || body.texturePath ? (
          <AssetBoundary fallback={basic}>
            <Suspense fallback={basic}>
              {body.modelPath ? (
                <CustomModel url={body.modelPath} />
              ) : (
                <Textured url={body.texturePath!} />
              )}
            </Suspense>
          </AssetBoundary>
        ) : (
          basic
        )}
      </group>
      {body.type === 'planet' && (
        <mesh scale={1.065} geometry={spheres[128]} raycast={() => {}}>
          <shaderMaterial
            vertexShader={vertex}
            uniforms={uniforms}
            fragmentShader={`varying vec3 N,V;uniform vec3 atmosphere,sunDirection;
        void main(){
          vec3 n=normalize(N);
          float thickness=clamp(-dot(n,normalize(V))/.344,0.,1.);
          float light=smoothstep(-.26,.6,dot(n,normalize(mat3(viewMatrix)*sunDirection)));
          gl_FragColor=vec4(sqrt(atmosphere),pow(thickness,6.)*(.045+.42*light));
        }`}
            transparent
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            side={THREE.BackSide}
          />
        </mesh>
      )}
      {body.type === 'star' && (
        <group rotation-y={0.12}>
          {[0.27, 1.78, 3.7, 5.8].map((a, i) => (
            <mesh key={a} position={[0.948 * Math.cos(a), 0.948 * Math.sin(a), 0]} rotation-z={a}>
              <torusGeometry args={[0.09 + 0.016 * i, 0.005, 6, 36]} />
              <meshBasicMaterial
                color={body.stellar ? body.color : '#ff992e'}
                transparent
                opacity={0.64}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
              />
            </mesh>
          ))}
        </group>
      )}
      {!hero && body.type !== 'moon' && <Halo body={body} />}
      {!hero &&
        body.hasRings &&
        [
          [1.26, 1.38, 0.35],
          [1.41, 1.79, 0.47],
          [1.82, 1.88, 0.5],
          [1.96, 2, 0.5],
          [2.04, 2.1, 0.22],
        ].map(([inner, outer, opacity]) => (
          <mesh key={inner} rotation-x={Math.PI / 2 + 0.13}>
            <ringGeometry args={[inner, outer, 120]} />
            <meshBasicMaterial
              color="#c9bca2"
              side={THREE.DoubleSide}
              transparent
              opacity={opacity}
              depthWrite={false}
            />
          </mesh>
        ))}
    </group>
  )
}
