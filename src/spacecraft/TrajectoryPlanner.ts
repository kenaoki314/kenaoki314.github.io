import { Vector3 as V, MathUtils } from 'three'
import { bodies, byId } from '../data/celestialBodies.ts'
import { scene } from '../config/scene.ts'
import { flight as cfg } from '../config/flight.ts'
import type { Body } from '../types'

export function pointAt(b: Body, angle: number, out: V) {
  const x = b.orbitRadius * Math.cos(angle),
    z = b.orbitRadius * Math.sin(angle)
  return out.set(x, x * scene.slope - z * Math.sin(MathUtils.degToRad(b.orbitalInclination ?? 0)), z)
}
export function position(b: Body, time: number, out = new V()) {
  pointAt(b, MathUtils.degToRad(b.initialAngle + time * b.orbitSpeed), out)
  if (b.type === 'moon') out.add(position(byId[b.parentId!], time))
  return out
}
export const origin = () => byId[cfg.idleBody] ?? bodies[0]
export function parking(b: Body | undefined, time: number, angle: number) {
  const host = b ?? origin()
  const r = b ? host.radius * (host.hasRings ? 2.42 : 1.72) : 1.8
  const a = angle + (b ? -0.62 : -0.31)
  return position(host, time).add(
    new V(Math.sin(a), Math.cos(a) * 0.74, Math.cos(a) * 0.673).multiplyScalar(r),
  )
}
export const stop = 1 - cfg.insert,
  braking = stop - cfg.brake,
  flip = braking - cfg.flip
// Integrate a raised-cosine velocity ramp. Velocity and acceleration agree at both joins.
function ramp(t: number, d: number) {
  return t < 0 ? 0 : t > d ? t - d / 2 : (t - (d * Math.sin((t * Math.PI) / d)) / Math.PI) / 2
}
export function distanceAt(t: number) {
  return (
    (ramp(t - cfg.align, cfg.accelerate) - ramp(t - braking, cfg.brake)) /
    (braking - cfg.align + (cfg.brake - cfg.accelerate) / 2)
  )
}
export class Plan {
  start: V
  velocity: V
  seconds: number
  target?: Body
  epoch: number
  rate: number
  bend = new V()
  end: V
  departure = new V()
  constructor(start: V, velocity: V, b: Body | undefined, time: number, rate: number) {
    this.start = start.clone()
    this.velocity = velocity.clone()
    this.target = b
    this.epoch = time
    this.rate = rate
    this.seconds = Math.min(
      cfg.maxSeconds,
      cfg.minSeconds + start.distanceTo(parking(b, time, 0)) * cfg.secondsPerUnit,
    )
    this.end = parking(b, time + this.seconds * rate, 0)
    // Carry the incoming velocity through acquisition, then ease out of the old frame.
    this.departure.copy(velocity).multiplyScalar((this.seconds * cfg.align) / 3)
    const delta = this.end.clone().sub(this.start)
    const up = new V(0, 1, 0)
    const axis = delta.clone().normalize()
    if (Math.abs(axis.y) > 0.94) up.set(0, 0, 1)
    up.addScaledVector(axis, -axis.dot(up)).normalize()
    const side = new V().crossVectors(axis, up)
    let best = -Infinity
    const chosen = new V()
    const obstacles = Array.from({ length: 51 }, (_, i) =>
      bodies.map((o) => position(o, time + (this.seconds * rate * i) / 50)),
    )
    for (let i = 0; i < 72; i++) {
      const angle = i * 2.39996
      const amp = (0.115 * delta.length() + 0.15) * (1 + Math.floor(i / 8) * 0.9)
      this.bend
        .copy(up)
        .multiplyScalar(Math.cos(angle))
        .addScaledVector(side, Math.sin(angle))
        .multiplyScalar(amp)
      let gap = Infinity
      for (let j = 0; j <= 50; j++) {
        const point = this.sample(j / 50)
        for (let k = 0; k < bodies.length; k++) {
          const o = bodies[k]
          gap = Math.min(
            gap,
            point.distanceTo(obstacles[j][k]) -
              o.radius -
              (o.type === 'moon' ? 0.035 : o.type === 'star' ? 0.85 : 0.16),
          )
        }
      }
      if (gap > best) {
        best = gap
        chosen.copy(this.bend)
      }
      if (gap > 0.025) break
    }
    this.bend.copy(chosen)
  }
  sample(t: number, time = this.epoch + t * this.seconds * this.rate) {
    const u = distanceAt(t)
    const carry = 1 - Math.pow(1 - Math.min(t / cfg.align, 1), 3)
    const destination = parking(
      this.target,
      time,
      (t - 1) * this.seconds * cfg.parkingRate * this.rate * (this.target ? 1 : 0.18),
    )
    // Predict the intercept, blending into the moving reference frame during braking.
    const end = this.end.clone().lerp(destination, MathUtils.smootherstep(t, braking, stop))
    return this.start
      .clone()
      .addScaledVector(this.departure, carry)
      .lerp(end, u)
      .addScaledVector(this.bend, 4 * u * (1 - u))
  }
  tangent(t: number) {
    const u = distanceAt(t)
    return this.end
      .clone()
      .sub(this.start)
      .sub(this.departure)
      .addScaledVector(this.bend, 4 - 8 * u)
      .normalize()
  }
}
export function avoid(p: V, time: number, pad: number) {
  for (const b of bodies) {
    const c = position(b, time),
      d = p.distanceTo(c)
    if (d < b.radius + pad)
      p.sub(c)
        .normalize()
        .multiplyScalar(b.radius + pad)
        .add(c)
  }
  return p
}
