// Display units, kinematic contact with the top corners of two flights.
export const run = 0.88,
  rise = 0.34,
  count = 7,
  span = run * count,
  landing = 5,
  second = span + landing,
  summit = second + span,
  pickup = summit + 3.55,
  top = rise * count * 2,
  start = -4
export const steps = Array.from({ length: count * 2 }, (_, i) => ({
  x: (i % count) * run + (i >= count ? second : 0),
  y: rise * (i + 1),
  length: i === count - 1 ? run + landing : i === count * 2 - 1 ? 9 : run,
}))
export function tread(a: number) {
  const u = ((a % (5.92 + Math.PI)) + 5.92 + Math.PI) % (5.92 + Math.PI)
  if (u < 2.96) return [u - 1.48, 0.5, 0]
  if (u < 2.96 + Math.PI / 2) {
    const t = (u - 2.96) * 2
    return [1.48 + 0.5 * Math.sin(t), 0.5 * Math.cos(t), -t]
  }
  if (u < 5.92 + Math.PI / 2) return [1.48 - (u - 2.96 - Math.PI / 2), -0.5, -Math.PI]
  const t = Math.PI + (u - 5.92 - Math.PI / 2) * 2
  return [-1.48 + 0.5 * Math.sin(t), 0.5 * Math.cos(t), -t]
}
export function support(x: number, yaw = 0, flipper = 0.43) {
  let height = Infinity,
    pitch = 0
  // Lowest non-penetrating attitude of two rounded tracks and their extensions.
  for (let k = 0; k <= 50; k++) {
    const a = k * 0.012,
      c = Math.cos(a),
      s = Math.sin(a)
    let h = 0.54 + 1.48 * s
    for (const step of steps) {
      const offset = step.x - x
      if (offset > 3.6) continue
      if (offset < -4) {
        h = Math.max(h, step.y + 0.54 + 1.48 * s)
        continue
      }
      for (const [base, l, r, angle, width] of [
        [-1.48, 2.96, 0.54, a, 1.45],
        [1.48, 1.44, 0.285, a + flipper, 1.81],
      ]) {
        const dx = (offset - width * Math.abs(Math.sin(yaw))) / Math.cos(yaw) - base * c
        const u =
          angle >= Math.PI / 2
            ? 0
            : Math.min(l, Math.max(0, (dx - r * Math.sin(angle)) / Math.cos(angle)))
        const gap = Math.max(0, dx - u * Math.cos(angle))
        if (gap < r)
          h = Math.max(h, step.y + Math.sqrt(r * r - gap * gap) - base * s - u * Math.sin(angle))
      }
    }
    if (x > summit + 2) h = Math.max(h, top + 0.54 + 1.48 * s)
    if (h < height) {
      height = h
      pitch = a
    }
  }
  return { height, pitch }
}
export function initialRun() {
  return {
    x: start,
    z: 0,
    yaw: 0,
    flipper: 0.18,
    right: 0.18,
    controlled: 'Both',
    closed: false,
    jaw: 0,
    carrying: false,
    eggX: pickup + 2.7,
    eggZ: 0,
    eggY: top + 0.65,
    hold: 0,
    travel: 0,
    turn: 0,
    done: false,
    stage: 'Ready',
  }
}
export type Run = ReturnType<typeof initialRun>
export function advance(r: Run, keys: Set<string>, dt: number, guide: boolean) {
  if (r.done && guide) return
  const dir = (a: string, b: string) => Number(keys.has(a)) - Number(keys.has(b))
  let v = dir('w', 's') * 2,
    turn = dir('a', 'd')
  if (guide) {
    turn = 0
    if (r.carrying && r.hold < 1.5) {
      r.hold += dt
      v = 0
    } else if (!r.carrying && r.x >= pickup - 0.002) {
      r.closed = true
      v = 0
    } else v = r.carrying ? -2.65 : 2.65
    r.flipper =
      0.19 + 0.38 * Math.max(0, Math.cos((Math.min(1, Math.abs(r.x + 2.4) * 0.4) * Math.PI) / 2))
    r.right = r.flipper
  } else {
    const rotate = (angle: number) => Math.min(1.45, Math.max(-0.16, angle + dir('e', 'q') * dt))
    if (r.controlled !== 'Right') r.flipper = rotate(r.flipper)
    if (r.controlled !== 'Left') r.right = rotate(r.right)
  }
  const old = r.yaw,
    prev = r.x
  r.yaw = Math.min(0.46, Math.max(-0.46, r.yaw + turn * dt))
  r.x = Math.min(pickup, Math.max(start, r.x + v * dt * Math.cos(r.yaw)))
  r.z = Math.min(1.38, Math.max(-1.38, r.z - (r.x - prev) * Math.tan(r.yaw)))
  r.travel += (r.x - prev) / Math.cos(r.yaw)
  r.turn += r.yaw - old
  r.jaw = Math.min(1, Math.max(0, r.jaw + dt * (r.closed ? 1.5 : -1.5)))
  const targetX = r.x + 2.7 * Math.cos(r.yaw),
    targetZ = r.z - 2.7 * Math.sin(r.yaw)
  if (r.jaw > 0.97 && Math.hypot(targetX - r.eggX, targetZ - r.eggZ) < 0.24) r.carrying = true
  if (!r.closed && r.carrying) {
    r.carrying = false
    r.eggX = targetX
    r.eggZ = targetZ
    r.eggY = support(targetX).height + 0.065
  }
  r.done = r.carrying && r.x === start
  r.stage = r.done
    ? 'Egg returned'
    : r.carrying
      ? 'Return to start'
      : r.x > pickup - 0.24
        ? 'Close grabber'
        : r.x > summit
          ? 'Approach egg'
          : r.x > second
            ? 'Second flight'
            : r.x > span
              ? 'Landing'
              : r.x > -2
                ? 'First flight'
                : 'Approach'
}
