import { useFrame } from '@react-three/fiber'
import { useMemo, useRef, useEffect } from 'react'
import * as T from 'three'
import type { FlightController } from './FlightController'
import { flight } from '../config/flight'

const vertex = `varying vec2 st; varying vec3 N,V;
void main(){ st=uv;N=normalMatrix*normal;V=-(modelViewMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`
const fragment = `varying vec2 st; varying vec3 N,V;
uniform float power,t;
uniform vec3 hue;
void main(){
 float z=st.y;
 float ripple=.92+.08*sin(z*45.-t*49.+sin(st.x*31.4));
 vec3 c=mix(hue,vec3(1.55,1.72,2.),pow(z,6.));
 float edge=abs(dot(normalize(N),normalize(V)));
 gl_FragColor=vec4(c,ripple*power*z*z*.68*smoothstep(0.,.72,edge));
}`
export function EngineEffects({ ship }: { ship: FlightController }) {
  const engine = useRef<T.Group>(null!),
    port = useRef<T.Group>(null!),
    star = useRef<T.Group>(null!),
    beacon = useRef<T.Mesh>(null!),
    light = useRef<T.PointLight>(null!)
  const uniforms = useMemo(
    () => ({ power: { value: 0 }, t: { value: 0 }, hue: { value: new T.Color(flight.plume) } }),
    [],
  )
  const plume = useMemo(
    () =>
      new T.ShaderMaterial({
        uniforms,
        vertexShader: vertex,
        fragmentShader: fragment,
        transparent: true,
        blending: T.AdditiveBlending,
        depthWrite: false,
        side: T.DoubleSide,
      }),
    [uniforms],
  )
  useEffect(() => () => plume.dispose(), [plume])
  useFrame(({ clock }) => {
    const p = ship.burn
    engine.current.visible = p > 0.001
    engine.current.scale.x = 0.05 + p
    uniforms.power.value = p
    uniforms.t.value = clock.elapsedTime
    light.current.intensity = p * flight.engineLight * ship.length ** 2 * 0.045
    port.current.visible = ship.jets > 0.18
    star.current.visible = ship.jets < -0.18
    beacon.current.visible = clock.elapsedTime % 3.2 < 0.12
  })
  return (
    <>
      <group ref={engine} position-x={-4.92}>
        {[-0.951, 0, 0.951].map((z) => (
          <group key={z} position={[0, z === 0 ? 0.361 : 0.05, z]}>
            {[1, 0.53, 0.26].map((s) => (
              <mesh key={s} position-x={-2.5 * s} rotation-z={-Math.PI / 2}>
                <cylinderGeometry args={[0.37 * s, 1.17 * s, 5 * s, 24, 1, true]} />
                <primitive object={plume} attach="material" />
              </mesh>
            ))}
          </group>
        ))}
      </group>
      <pointLight ref={light} position={[-5.65, 0.2, 0]} color="#879aff" />
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[-3.43, 0.18, s * 4.2]}>
            <sphereGeometry args={[0.09, 8, 8]} />
            <meshBasicMaterial color={s > 0 ? '#20ff8a' : '#ff3311'} toneMapped={false} />
          </mesh>
          <group ref={s > 0 ? port : star}>
            {[1, -1].map((k) => (
              <mesh
                key={k}
                position={[k * 3.43, k > 0 ? 0.04 : 0.38, (k > 0 ? 1.19 : 2.1) * s * k]}
                rotation-x={(s * k * Math.PI) / 2}
              >
                <coneGeometry args={[0.102, 0.84, 10]} />
                <meshBasicMaterial
                  transparent
                  opacity={0.75}
                  color="#cfecff"
                  blending={T.AdditiveBlending}
                  depthWrite={false}
                />
              </mesh>
            ))}
          </group>
        </group>
      ))}
      <mesh ref={beacon} position={[-2.96, 1.23, 0]}>
        <sphereGeometry args={[0.084, 8, 8]} />
        <meshBasicMaterial />
      </mesh>
    </>
  )
}
