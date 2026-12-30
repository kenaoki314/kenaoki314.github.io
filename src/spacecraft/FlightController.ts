import { Vector3 as V, Quaternion, Euler, MathUtils } from 'three'
import { Plan, parking, braking, flip, stop, avoid } from './TrajectoryPlanner.ts'
import { attitude, facing } from './AttitudeController.ts'
import { Pilot } from './ManualControls.ts'
import { flight as cfg } from '../config/flight.ts'
import type { Body } from '../types'

export type Phase =
  | 'IDLE_ORBIT'
  | 'TARGET_ACQUIRED'
  | 'DEPARTURE_ALIGNMENT'
  | 'DEPARTURE_BURN'
  | 'COAST'
  | 'BRAKING_ALIGNMENT'
  | 'DECELERATION_BURN'
  | 'INSERTION'
  | 'PARKING_ORBIT'
  | 'MANUAL_CONTROL'
  | 'RETURN_HOME'
export const introQ = () => new Quaternion().setFromEuler(new Euler(0.68, 0.44, 0.36, 'ZYX'))
export class FlightController {
  target?: Body
  phase: Phase = 'IDLE_ORBIT'
  plan?: Plan
  pilot = new Pilot()
  time = 0
  angle = 0
  elapsed = 0
  t = 0
  burn = 0
  jets = 0
  pos = parking(undefined, 0, 0)
  vel = new V()
  q = introQ()
  startQ = new Quaternion()
  length = cfg.length
  initialLength = cfg.length
  fly(target: Body | undefined, rate: number) {
    this.target = target
    this.plan = new Plan(this.pos, this.vel, target, this.time, rate)
    this.initialLength = this.length
    this.startQ.copy(this.q)
    this.elapsed = this.t = this.burn = 0
    this.phase = target ? 'TARGET_ACQUIRED' : 'RETURN_HOME'
  }
  arrive() {
    this.plan = undefined
    this.angle = 0
    this.t = 1
    this.burn = this.jets = 0
    this.length = this.finalLength()
    this.pos.copy(parking(this.target, this.time, 0))
    this.phase = this.target ? 'PARKING_ORBIT' : 'IDLE_ORBIT'
  }
  finalLength() {
    return this.target ? Math.min(cfg.length, this.target.radius * 0.42) : cfg.length
  }
  step(dt: number, rate: number, manual = false) {
    if (dt <= 0) return
    const old = this.pos.clone()
    this.time += dt * rate
    if (manual) {
      this.plan = undefined
      this.phase = 'MANUAL_CONTROL'
      this.burn = MathUtils.damp(this.burn, this.pilot.step(dt, this.q, this.vel), 9, dt)
      this.jets = this.pilot.keys.has('KeyA') ? 1 : this.pilot.keys.has('KeyD') ? -1 : 0
      this.pos.addScaledVector(this.vel, dt).clampLength(0, 37)
    } else if (this.plan) {
      const plan = this.plan
      this.elapsed += dt
      const t = (this.t = Math.min(1, this.elapsed / plan.seconds))
      this.phase =
        t < 0.04
          ? this.target
            ? 'TARGET_ACQUIRED'
            : 'RETURN_HOME'
          : t < cfg.align
            ? 'DEPARTURE_ALIGNMENT'
            : t < cfg.align + cfg.accelerate
              ? 'DEPARTURE_BURN'
              : t < flip
                ? 'COAST'
                : t < braking
                  ? 'BRAKING_ALIGNMENT'
                  : t < stop
                    ? 'DECELERATION_BURN'
                    : 'INSERTION'
      this.pos.copy(plan.sample(t, this.time))
      const oldQ = this.q.clone()
      this.q.copy(attitude(this.startQ, plan.tangent(t), t))
      const spin = oldQ.invert().multiply(this.q)
      this.jets = MathUtils.clamp((spin.y * 2) / dt, -1, 1) * (Math.sin(t * 155) > 0.05 ? 1 : 0.12)
      const burn =
        this.phase === 'DEPARTURE_BURN'
          ? (t - cfg.align) / cfg.accelerate
          : this.phase === 'DECELERATION_BURN'
            ? (t - braking) / cfg.brake
            : 0
      this.burn = Math.sin(Math.PI * burn)
      this.length = MathUtils.lerp(
        this.initialLength,
        this.finalLength(),
        MathUtils.smootherstep(t, flip, stop),
      )
      if (t >= 1) {
        const remainder = this.elapsed - plan.seconds
        this.arrive()
        this.angle = remainder * rate * cfg.parkingRate * (this.target ? 1 : 0.18)
        this.pos.copy(parking(this.target, this.time, this.angle))
      }
    } else {
      this.angle += dt * rate * cfg.parkingRate * (this.target ? 1 : 0.18)
      this.pos.copy(parking(this.target, this.time, this.angle))
      const aim = this.target
        ? facing(
            new V(
              Math.cos(this.angle - 0.62),
              -0.74 * Math.sin(this.angle - 0.62),
              -0.673 * Math.sin(this.angle - 0.62),
            ).normalize(),
          )
        : introQ()
      this.q.slerp(aim, 1 - Math.exp(-dt * rate * 1.3))
    }
    avoid(this.pos, this.time, Math.min(this.length * 0.48, cfg.clearance * 3))
    this.vel.subVectors(this.pos, old).divideScalar(dt)
  }
}
