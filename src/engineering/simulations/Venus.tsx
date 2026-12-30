import { useMemo, useRef, useState, Suspense } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { ShaderMaterial, MathUtils, Color } from 'three'
import { Stage, Slider } from '../Stage'
import { Terrain } from '../../components/scene/Terrain'
import { BodyMesh } from '../../components/scene/BodyMesh'
import { Model } from '../../spacecraft/Spacecraft'
import { byId } from '../../data/celestialBodies'
const lessons = [
  [
    'Conduction',
    'Heat can travel through a solid shell and its supports. Material and thickness affect how quickly energy crosses the wall.',
  ],
  [
    'Convection',
    'Moving gas exchanges heat with exposed surfaces. The local gas temperature and flow both matter.',
  ],
  ['Thermal radiation', 'Surfaces emit infrared energy and absorb radiation from their surroundings.'],
  [
    'Insulation',
    'Insulation slows heat transfer. It can delay the warming of an instrument during descent.',
  ],
  [
    'Thermal interfaces',
    'Even flat-looking parts touch at microscopic high points. Contact conditions affect how readily heat crosses the joint.',
  ],
  [
    'Temperature',
    'The surface is about 467 °C. The dense atmosphere retains heat through a powerful greenhouse effect.',
  ],
  [
    'Pressure',
    'Near the surface, atmospheric pressure reaches roughly 93 times sea-level pressure on Earth.',
  ],
]
const cloud = `
varying vec2 uvp;
uniform float t;
float h(vec2 v){return fract(sin(dot(v,vec2(73.31,124.2)))*17342.3);}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);
}
void main(){
 vec2 p=uvp*vec2(5.,3.)+vec2(t*2.,-t*10.);
 float n=0.,a=.49;
 for(int i=0;i<6;i++){n+=a*noise(p);p=mat2(1.6,-1.28,1.28,1.6)*p+n;a*=.53;}
 vec3 sky=mix(vec3(.32,.11,.034),vec3(1.,.85,.53),n+.25*uvp.y);
 sky*=1.-smoothstep(.46,.9,t)*.29;
 float cover=smoothstep(.17,.48,t)* (1.-.67*smoothstep(.6,.84,t));
 gl_FragColor=vec4(sky,cover*.94);
}`
function Descent({ value }: { value: number }) {
  const t = value / 100,
    k = MathUtils.smoothstep(t, 0.58, 1)
  const uniforms = useMemo(() => ({ t: { value: 0 } }), [])
  const material = useRef<ShaderMaterial>(null!)
  useFrame(() => {
    material.current.uniforms.t.value = t
  })
  return (
    <>
      <color attach="background" args={[t < 0.39 ? '#090605' : '#c67f39']} />
      <fogExp2 attach="fog" args={['#c77e39', 0.009 + 0.052 * t]} />
      <ambientLight intensity={1.28 - 0.6 * t} />
      <directionalLight
        position={[4, 6, 3]}
        intensity={3 - t}
        color={new Color('#ffefbc').lerp(new Color('#fe9442'), t)}
      />
      {t < 0.48 && (
        <group position={[2, -6 + 8 * t, -14]} scale={10 + t * 11}>
          <BodyMesh body={byId.nasa} time={{ current: t * 7 }} quality="medium" hover={false} hero />
        </group>
      )}
      <group position-y={-16 + 14.95 * k} visible={t > 0.57}>
        <Terrain hot />
      </group>
      <mesh frustumCulled={false} renderOrder={4}>
        <planeGeometry args={[2, 2]} />
        <shaderMaterial
          ref={material}
          uniforms={uniforms}
          vertexShader="varying vec2 uvp; void main(){uvp=uv;gl_Position=vec4(position.xy,.964,1.);}"
          fragmentShader={cloud}
          depthTest
          depthWrite={false}
          transparent
        />
      </mesh>
      <group rotation={[0.2, t * 3, 0.28 - t * 0.32]} scale={0.72} position-y={0.26 - t * 0.47}>
        <Suspense fallback={null}>
          <Model path="/assets/models/probe.glb" />
        </Suspense>
      </group>
    </>
  )
}
export default function Venus() {
  const [v, seek] = useState(0),
    [playing, play] = useState(false),
    [learn, show] = useState(false)
  const phase = v < 20 ? 'Approach' : v < 51 ? 'Cloud deck' : v < 78 ? 'Lower atmosphere' : 'Surface'
  return (
    <Stage title={'Venus · ' + phase}>
      <div className="bench">
        <div className="work">
          <div className="viewport">
            <Canvas dpr={[0.9, 1.35]} camera={{ position: [0, 0.18, 4.4], fov: 44 }}>
              <Descent value={v} />
              {playing && (
                <Timer
                  tick={(dt) => {
                    if (v >= 100) play(false)
                    else seek((x) => Math.min(100, x + Math.min(0.15, dt) * 6))
                  }}
                />
              )}
            </Canvas>
          </div>
          <div className="tools">
            <button
              onClick={() => {
                if (v >= 100) seek(0)
                play(!playing)
              }}
            >
              {playing ? 'Pause' : v === 100 ? 'Replay' : 'Play'}
            </button>
            <button
              onClick={() => {
                play(false)
                seek(100)
              }}
            >
              Skip descent
            </button>
            <Slider
              name="Descent"
              value={Math.round(v)}
              set={(x) => {
                play(false)
                seek(x)
              }}
            />
          </div>
        </div>
        <div className="tree">
          <div className="eyebrow">Educational illustration</div>
          <p>
            Follow a conceptual probe through the clouds to a rocky landscape. Light fades as the
            atmosphere grows denser.
          </p>
          <p>
            My NASA Goddard internship is incoming for Spring 2027. This independent illustration depicts
            no flight hardware or internship results.
          </p>
          <button onClick={() => show(!learn)} aria-pressed={learn}>
            Thermal fundamentals
          </button>
          {learn &&
            lessons.map(([title, body]) => (
              <details key={title}>
                <summary>{title}</summary>
                <p>{body}</p>
              </details>
            ))}
          <a
            className="row"
            href="https://science.nasa.gov/venus/venus-facts/"
            target="_blank"
            rel="noreferrer"
          >
            NASA · Venus facts ↗
          </a>
        </div>
      </div>
    </Stage>
  )
}
function Timer({ tick }: { tick: (d: number) => void }) {
  useFrame((_, dt) => tick(dt))
  return null
}
