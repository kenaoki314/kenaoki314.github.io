import { Quaternion, Vector3 as V, Matrix4, MathUtils } from 'three'
import { flip, braking } from './TrajectoryPlanner.ts'
import { flight } from '../config/flight.ts'
const up = new V(0, 1, 0)
export function facing(x: V) {
  const z = new V().crossVectors(x, Math.abs(x.y) > 0.99 ? new V(0, 0, 1) : up).normalize()
  return new Quaternion().setFromRotationMatrix(
    new Matrix4().makeBasis(x, new V().crossVectors(z, x), z),
  )
}
export function attitude(initial: Quaternion, forward: V, t: number) {
  const reverse = MathUtils.smootherstep(t, flip, braking)
  const aim = facing(forward).multiply(new Quaternion().setFromAxisAngle(up, Math.PI * reverse))
  return t < flight.align
    ? initial.clone().slerp(aim, MathUtils.smootherstep(t, 0.04, flight.align))
    : aim
}
