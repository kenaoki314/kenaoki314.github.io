import type { Body } from '../types'
import { experiences } from './profile.ts'
import { projects } from './projects.ts'

export const entries = Object.fromEntries(
  [...experiences, ...projects].map((entry) => [entry.id, entry]),
)

// Angles use degrees. Speeds use degrees per second.
const planets: Body[] = [
  {
    id: 'ken',
    name: 'Ken Aoki',
    type: 'star',
    contentId: 'ken',
    color: '#ffb350',
    radius: 1.22,
    orbitRadius: 0,
    orbitSpeed: 0,
    initialAngle: 0,
    rotationSpeed: 1.8,
  },
  {
    id: 'nasa',
    terrain: 'venus',
    satellite: '/assets/models/probe.glb',
    name: 'NASA Goddard',
    type: 'planet',
    contentId: 'nasa',
    parentId: 'ken',
    color: '#ffab43',
    radius: 0.64,
    orbitRadius: 4.05,
    orbitSpeed: 0.32,
    initialAngle: 218,
    axialTilt: -18,
  },
  {
    id: 'hrpl',
    terrain: 'lava',
    name: 'Hawaiʻi Rocket Propulsion Lab',
    type: 'planet',
    contentId: 'hrpl',
    parentId: 'ken',
    color: '#f0532c',
    radius: 0.74,
    orbitRadius: 5.6,
    orbitSpeed: 0.24,
    initialAngle: 297,
    axialTilt: 23,
    description: 'Hybrid propulsion and computational fluid dynamics',
  },
  {
    id: 'rip',
    terrain: 'iron',
    satellite: '/assets/models/satellite.glb',
    name: 'RIP Lab',
    type: 'planet',
    contentId: 'rip',
    parentId: 'ken',
    color: '#709ed3',
    radius: 0.81,
    orbitRadius: 6.95,
    orbitSpeed: 0.17,
    initialAngle: 129,
    axialTilt: 12,
    description: 'Wall-climbing robots and magnetic adhesion',
  },
  {
    id: 'design',
    terrain: 'ocean',
    atmosphereColor: '#74aff4',
    name: 'Engineering Projects',
    type: 'planet',
    contentId: 'design',
    parentId: 'ken',
    color: '#32c5b4',
    radius: 0.97,
    orbitRadius: 8.3,
    orbitSpeed: 0.14,
    initialAngle: 43,
    axialTilt: -20,
    hasRings: true,
    description: 'Mechanical design, propulsion and heat transfer',
  },
  {
    id: 'space',
    terrain: 'gas',
    name: 'Space Systems',
    type: 'planet',
    contentId: 'space',
    parentId: 'ken',
    color: '#9564e8',
    radius: 1.03,
    orbitRadius: 9.65,
    orbitSpeed: 0.11,
    initialAngle: 174,
    axialTilt: -25,
    description: 'CubeSat orbital analysis and lunar exploration',
  },
  {
    id: 'education',
    terrain: 'ice',
    name: 'Education',
    type: 'planet',
    contentId: 'education',
    parentId: 'ken',
    color: '#b6eeff',
    radius: 0.66,
    orbitRadius: 11,
    orbitSpeed: 0.09,
    initialAngle: 345,
    axialTilt: 20,
    description: 'Mechanical engineering at the University of Hawaiʻi at Mānoa',
  },
]

function moon(
  id: string,
  parentId: string,
  angle: number,
  orbit: number,
  name = entries[id].title,
): Body {
  const parent = planets.find((p) => p.id === parentId)!
  return {
    id,
    parentId,
    type: 'moon',
    name,
    contentId: id,
    color: ['#c2cddd', '#928980', '#dac9af'][id.length % 3],
    radius: parent.radius * (0.155 + (angle % 7) * 0.012),
    orbitRadius: parent.radius * orbit * (parent.hasRings ? 0.94 : 0.84),
    initialAngle: angle,
    orbitalInclination: 9,
    orbitSpeed: 4 / orbit,
    rotationSpeed: 5,
  }
}

export const bodies = [
  ...planets,
  moon('davinci', 'nasa', 22, 2.7),
  moon('camui', 'hrpl', 158, 2.5),
  moon('underwater', 'hrpl', 335, 3.1),
  moon('climber', 'rip', 205, 2.55, 'MIR Wheel'),
  moon('iir', 'rip', 260, 3.95, 'IIR Inspection Robot'),
  moon('magnet', 'rip', 330, 3.1, 'MIR Switchable Magnet'),
  moon('fea', 'rip', 90, 3.55, 'Adhesion Modeling'),
  moon('stairs', 'design', 210, 2.7, 'Stair-Climbing Robot'),
  moon('sizing', 'design', 335, 3.1),
  moon('nuclear', 'design', 38, 3.4, 'Nuclear Thermal Rocket'),
  moon('plate', 'design', 135, 3.7),
  moon('neutron', 'space', 200, 2.5),
  moon('lunar', 'space', 30, 3.1),
  moon('hokulele', 'space', 115, 3.62, 'Team Hokulele'),
].filter(
  (body) =>
    body.enabled !== false &&
    (!body.parentId ||
      planets.some((parent) => parent.id === body.parentId && parent.enabled !== false)),
)

export const byId = Object.fromEntries(bodies.map((b) => [b.id, b]))
export const childrenOf = (id: string) => bodies.filter((b) => b.parentId === id)
export const bodyFor = (contentId: string) => bodies.find((b) => b.contentId === contentId)
export const star = bodies.find((b) => b.type === 'star')!
