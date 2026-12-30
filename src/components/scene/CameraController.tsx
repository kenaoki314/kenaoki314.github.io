import { OrbitControls } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useRef, type ComponentRef } from 'react'
import { MathUtils, Vector3 as V, type PerspectiveCamera } from 'three'
import { scene } from '../../config/scene'
import { flight, type Settings } from '../../config/flight'
import type { FlightController } from '../../spacecraft/FlightController'
import { avoid } from '../../spacecraft/TrajectoryPlanner'
export type Positions = Record<string, V>
const cam = scene.camera
const up = new V(0, 1, 0)

export function CameraController({
  ship,
  positions,
  options,
  reset,
  welcome,
  reduced,
  free,
  range,
}: {
  ship: FlightController
  positions: Positions
  options: Settings
  reset: number
  welcome: boolean
  reduced: boolean
  range: { current: number }
  free: () => void
}) {
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null!)
  const camera = useThree((s) => s.camera) as PerspectiveCamera
  const state = useRef({
    key: '',
    released: false,
    last: new V(),
    previous: new V(),
    offset: new V(),
    fit: 0,
  })
  useFrame(({ size }, delta) => {
    const c = controls.current
    if (!c) return
    const s = state.current,
      body = ship.target,
      plan = ship.plan
    const aspect = size.width / size.height,
      mobile = size.width < 760
    const focus = body ? positions[body.id] : new V()
    const chase = options.manual || options.camera === 'Chase'
    const cinematic = plan && options.cinematic && options.camera === 'Auto'
    const system = !welcome && !chase && (!body || options.camera === 'System' || (plan && !cinematic))
    const freeCam = options.camera === 'Free' && !options.manual
    const key = [reset, welcome, options.camera, options.manual, body?.id, !!plan, mobile].join(':')
    const initial = !s.key
    if (key !== s.key) {
      s.key = key
      s.released = freeCam
      s.last.copy(focus)
    }
    const aim = new V(),
      eye = new V(),
      offset = new V()
    let zoom = cam.fov,
      response = cam.response
    const goal = body ? focus : new V()
    if ((chase || cinematic) && !s.released && !initial) {
      const travel = ship.pos.clone().sub(s.previous)
      camera.position.add(travel)
      c.target.add(travel)
    }
    s.previous.copy(ship.pos)
    const extent = Math.max(cam.width / aspect, aspect < 1 ? cam.width : cam.height)
    const fit = extent / (2 * Math.tan(MathUtils.degToRad(cam.fov / 2)))
    if (welcome && !chase) {
      eye
        .copy(ship.pos)
        .add(mobile ? new V(0, -0.174, 1.28) : new V((-0.146 * aspect) / 1.6, -0.025, 0.68))
      aim.copy(eye)
      aim.z -= 1
    } else if (chase || cinematic) {
      const track =
        options.manual || !plan ? new V(1, 0, 0).applyQuaternion(ship.q) : plan.tangent(ship.t)
      const lateral = new V().crossVectors(track, up).normalize()
      const t = ship.t
      // The camera stays in the velocity frame while the vehicle flips.
      const side = chase ? 0 : 0.45 + 0.55 * MathUtils.smootherstep(t, 0.26, 0.55)
      const wide = chase ? 0 : Math.sin(Math.PI * MathUtils.smoothstep(t, 0.24, 0.64))
      const distance =
        Math.max(1, 1.17 / aspect) *
        ship.length *
        (chase ? flight.chase : flight.side + wide * flight.coast)
      eye
        .copy(ship.pos)
        .addScaledVector(track, -distance * (1 - side * 1.25))
        .addScaledVector(lateral, side * distance)
        .addScaledVector(up, distance * (chase ? 0.32 : 0.38))
      aim.copy(ship.pos).addScaledVector(track, ship.length * (chase ? 0.33 : 0.055))
      zoom += ship.burn * 3.4
      response = chase ? 7 : 6
      if (cinematic && !chase && body) {
        const reveal = MathUtils.smootherstep(t, 0.8, 1)
        aim.lerp(goal, reveal)
        eye.lerp(planetEye(goal, body.radius, aspect, body.hasRings), reveal)
        offset.set(mobile ? 0 : -0.181 * reveal, mobile ? 0.217 * reveal : 0, 0)
      }
    } else if (system) {
      const angle = MathUtils.degToRad(aspect < 1 ? cam.portraitElevation : cam.elevation)
      eye.set(0, Math.sin(angle), Math.cos(angle)).multiplyScalar(fit)
    } else if (body) {
      aim.copy(focus)
      eye.copy(planetEye(focus, body.radius, aspect, body.hasRings))
      offset.set(mobile ? 0 : -0.181, mobile ? 0.217 : 0, 0)
    }
    const alpha =
      initial || reduced || (!options.cinematic && !chase && !freeCam)
        ? 1
        : 1 - Math.exp(-Math.min(delta, 0.12) * response)
    c.minDistance = 0.01
    c.maxDistance = fit * (system ? cam.deepRange : 2.5)
    camera.far = Math.max(cam.far, c.maxDistance + 48)
    if (!s.released) {
      camera.position.lerp(eye, alpha)
      c.target.lerp(aim, alpha)
      if (cinematic || chase) {
        const relative = camera.position.clone().sub(c.target)
        const min = ship.length * (chase ? 1.87 : 2.35) * Math.max(1, 0.9 / aspect)
        if (relative.length() < min) camera.position.copy(relative.setLength(min)).add(c.target)
      }
      s.offset.lerp(offset, alpha)
    } else if (!freeCam && body && !system) {
      const change = focus.clone().sub(s.last)
      camera.position.add(change)
      c.target.add(change)
      c.minDistance = body.radius * 1.08
    }
    s.last.copy(focus)
    if (!freeCam && s.released && system && s.fit !== fit && s.fit)
      camera.position
        .sub(c.target)
        .multiplyScalar(fit / s.fit)
        .add(c.target)
    s.fit = fit
    camera.fov = MathUtils.lerp(camera.fov, zoom, alpha)
    camera.setViewOffset(
      size.width,
      size.height,
      s.offset.x * size.width,
      s.offset.y * size.height,
      size.width,
      size.height,
    )
    avoid(camera.position, ship.time, 0.033)
    c.update()
    range.current =
      system && !plan && !body && !options.manual ? camera.position.distanceTo(c.target) / fit : 0
    camera.updateMatrixWorld()
  }, -0.5)
  return (
    <OrbitControls
      makeDefault
      ref={controls}
      enabled={!options.manual}
      enableDamping={false}
      enablePan={!ship.target || options.camera === 'Free'}
      rotateSpeed={0.47}
      zoomSpeed={0.74}
      onStart={() => {
        state.current.released = true
        if (ship.plan || options.camera === 'Chase') free()
      }}
    />
  )
}
function planetEye(goal: V, r: number, aspect: number, rings = false) {
  const toward = goal.clone().negate().normalize()
  const axis = new V().crossVectors(up, toward).normalize()
  const direction =
    goal.lengthSq() < 0.01
      ? new V(0, 0.23, 1)
      : toward.multiplyScalar(0.55).addScaledVector(axis, 0.82).addScaledVector(up, 0.45)
  return direction
    .normalize()
    .multiplyScalar(
      r *
        Math.max(
          rings ? cam.ringDistance : cam.planetDistance,
          (aspect < 1 ? cam.portraitWidth : cam.landscapeWidth) / aspect,
        ),
    )
    .add(goal)
}
