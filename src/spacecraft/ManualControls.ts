import { Quaternion, Vector3 as V } from 'three'
import { flight } from '../config/flight.ts'
export class Pilot {
  keys = new Set<string>()
  dx = 0
  dy = 0
  step(dt: number, q: Quaternion, v: V) {
    const key = (code: string) => Number(this.keys.has(code))
    const yaw = key('KeyA') - key('KeyD')
    q.multiply(new Quaternion().setFromAxisAngle(new V(0, 1, 0), dt * yaw - this.dx * 0.004))
    q.multiply(new Quaternion().setFromAxisAngle(new V(0, 0, 1), -this.dy * 0.004))
    q.multiply(new Quaternion().setFromAxisAngle(new V(1, 0, 0), dt * (key('KeyQ') - key('KeyE'))))
    this.dx = this.dy = 0
    const thrust = key('KeyW')
    v.addScaledVector(
      new V(1, 0, 0).applyQuaternion(q),
      dt * flight.manualThrust * thrust * (key('ShiftLeft') || key('ShiftRight') ? 3 : 1),
    )
    v.multiplyScalar(Math.exp(-dt * (key('Space') * 12 + key('KeyS') * 3))).clampLength(0, 7)
    return thrust
  }
}
