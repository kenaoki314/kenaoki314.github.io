import test from 'node:test'
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { FlightController } from '../src/spacecraft/FlightController.ts'
import { position, parking, distanceAt, braking, stop } from '../src/spacecraft/TrajectoryPlanner.ts'
import { bodies, byId } from '../src/data/celestialBodies.ts'

test('integrated burns have monotonic distance, a constant cruise rate and soft endpoints', () => {
  let last = 0
  for (let i = 0; i <= 500; i++) {
    const u = distanceAt(i / 500)
    assert.ok(u >= last - 1e-9 && u <= 1 + 1e-9)
    last = u
  }
  assert.ok(Math.abs(last - 1) < 1e-8)
  assert.ok(Math.abs(distanceAt(0.45) - distanceAt(0.44) - (distanceAt(0.49) - distanceAt(0.48))) < 1e-8)
  assert.ok(Math.abs(1 - distanceAt(stop - 0.001)) < 1e-6)
})
test('moving intercepts, phase order, braking direction, insertion and stable parking for every world', () => {
  for (const target of bodies) {
    const s = new FlightController()
    s.fly(target, 1)
    const phases = new Set([s.phase])
    const plan = s.plan
    assert.ok(plan.seconds >= 4 && plan.seconds <= 8)
    let last = s.pos.clone(),
      lastV
    while (s.plan) {
      s.step(1 / 120, 1)
      phases.add(s.phase)
      assert.ok(s.pos.distanceTo(last) < 0.21, target.id + ' position jump')
      last.copy(s.pos)
      for (const b of bodies)
        assert.ok(s.pos.distanceTo(position(b, s.time)) > b.radius, target.id + ' crossed ' + b.id)
      if (s.phase === 'COAST' || s.phase === 'BRAKING_ALIGNMENT') assert.equal(s.burn, 0)
      const forward = new Vector3(1, 0, 0).applyQuaternion(s.q)
      if (s.phase === 'DEPARTURE_BURN') assert.ok(forward.dot(plan.tangent(s.t)) > 0.99)
      if (s.t > braking && s.phase === 'DECELERATION_BURN')
        assert.ok(forward.dot(plan.tangent(s.t)) < -0.99)
      if (s.t > 0.99 && lastV)
        assert.ok(s.vel.distanceTo(lastV) < 0.06, target.id + ' velocity discontinuity')
      if (s.t > 0.99) lastV = s.vel.clone()
    }
    assert.deepEqual(
      [...phases],
      [
        'TARGET_ACQUIRED',
        'DEPARTURE_ALIGNMENT',
        'DEPARTURE_BURN',
        'COAST',
        'BRAKING_ALIGNMENT',
        'DECELERATION_BURN',
        'INSERTION',
        'PARKING_ORBIT',
      ],
    )
    for (let i = 0; i < 240; i++) s.step(1 / 60, 1)
    assert.ok(s.pos.distanceTo(parking(target, s.time, s.angle)) < 0.001, target.id)
  }
})
test('manual flight, moving retarget, pause, skip and home', () => {
  const s = new FlightController()
  s.pilot.keys.add('KeyW')
  for (let i = 0; i < 30; i++) s.step(0.01, 1, true)
  assert.ok(s.vel.length() > 0.5)
  s.fly(byId.nasa, 1)
  for (let i = 0; i < 250; i++) s.step(0.01, 1)
  const old = s.pos.clone(),
    vel = s.vel.clone()
  s.fly(byId.rip, 0)
  s.step(0.001, 0)
  assert.ok(old.distanceTo(s.pos) < 0.01)
  assert.ok(vel.distanceTo(s.vel) < 0.15)
  s.arrive()
  const dest = s.pos.clone()
  s.step(0.01, 0)
  assert.ok(s.pos.equals(dest))
  s.fly(undefined, 1)
  assert.equal(s.phase, 'RETURN_HOME')
  while (s.plan) s.step(0.01, 1)
  assert.equal(s.phase, 'IDLE_ORBIT')
})
