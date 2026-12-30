import { publicFiles } from '../tools/public-files.mjs'
import { projects } from '../src/data/projects.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { registry, robot, publicPath } from '../src/engineering/data/registry.ts'
import { parseData } from '../src/engineering/dataLoader.ts'
import {
  tread,
  support,
  advance,
  initialRun,
  start,
  top,
  pickup,
} from '../src/engineering/simulations/course.ts'
import { ambitions } from '../src/data/ambitions.ts'
import { entries, bodyFor } from '../src/data/celestialBodies.ts'
test('registry, editorial approvals and assembly pivots', () => {
  for (const id of Object.keys(registry)) {
    assert.ok(entries[id])
    assert.ok(bodyFor(id))
  }
  assert.equal(
    publicPath({ approved: true, src: '/bad', classification: 'Pending approval' }),
    undefined,
  )
  assert.equal(publicPath({ approved: false, src: '/private', classification: 'Verified' }), undefined)
  const b = fs.readFileSync('public' + publicPath(robot.source))
  const nodes = JSON.parse(b.toString('utf8', 20, 20 + b.readUInt32LE(12))).nodes
  for (const p of robot.parts)
    for (const name of p.nodes)
      assert.ok(
        nodes.some((n) => n.name === name),
        name,
      )
  assert.equal(nodes.filter((n) => /^Tread[LR]\d+$/.test(n.name)).length, 96)
  for (const goal of ambitions) {
    if (goal.status === 'Achieved') assert.ok(goal.achievedDate)
    for (const id of goal.relatedProjectIds) assert.ok(entries[id])
  }
  assert.equal(new Set(ambitions.map((g) => g.id)).size, ambitions.length)
})
test('belt continuity and constrained stair contact', () => {
  let previous = tread(-1)
  for (let i = -0.99; i < 12; i += 0.01) {
    const p = tread(i)
    assert.ok(Math.hypot(previous[0] - p[0], previous[1] - p[1]) < 0.01001)
    previous = p
  }
  let h = 0.54
  for (let x = start; x <= pickup; x += 0.05) {
    const { height, pitch } = support(x)
    assert.ok(Math.abs(height - h) < 0.12, x + ' height change ' + (height - h))
    h = height
    assert.ok(pitch >= 0 && pitch <= 0.6)
  }
  assert.ok(Math.abs(h - top - 0.54) < 0.01)
})
test('guided route captures and returns with the egg at different frame rates', () => {
  for (const fps of [10, 30, 60]) {
    const r = initialRun(),
      phases = new Set()
    for (let i = 0; i < fps * 35; i++) {
      advance(r, new Set(), 1 / fps, true)
      phases.add(r.stage)
    }
    assert.ok(r.carrying && r.done)
    assert.equal(r.x, start)
    for (const label of ['First flight', 'Landing', 'Second flight', 'Close grabber', 'Return to start'])
      assert.ok(phases.has(label), label)
  }
})
test('numeric CSV and JSON retain approved samples and distinguish series', () => {
  const data = parseData('x,y,source\n0,4,A\n1,2,A\n1,3,B')
  assert.deepEqual(data.series[0].points, [
    [0, 4],
    [1, 2],
  ])
  assert.deepEqual(parseData(JSON.stringify(data)), data)
  assert.throws(() => parseData('x,y\n1,NaN'))
})

test('flippers can be driven independently and released', () => {
  const r = initialRun()
  r.controlled = 'Left'
  advance(r, new Set(['e']), 0.1, false)
  assert.ok(r.flipper > r.right)
  r.controlled = 'Right'
  advance(r, new Set(['e']), 0.1, false)
  assert.equal(r.flipper, r.right)
})

test('case figures are captioned, deployed and connected to the correct project moon', () => {
  const paths = new Set(publicFiles)
  for (const entry of projects) {
    assert.equal(bodyFor(entry.id)?.contentId, entry.id)
    for (const id of entry.related ?? []) assert.ok(entries[id])
    for (const image of [...(entry.figures ?? []), ...(entry.images ?? [])]) {
      assert.ok(image.alt.trim())
      assert.ok(paths.has(image.src.slice(1)), image.src)
      assert.ok(fs.statSync('public' + image.src).size > 0)
    }
  }
})
