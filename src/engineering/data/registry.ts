import { figures } from '../../data/projectFigures.ts'
import type { Entry } from '../../types'
export type XYZ = [number, number, number]
export type Asset = {
  src: string
  classification: 'Verified' | 'Illustrative' | 'Placeholder' | 'Pending approval'
  approved: boolean
}
export function publicPath(asset?: Asset) {
  return asset?.approved && ['Verified', 'Illustrative'].includes(asset.classification)
    ? asset.src
    : undefined
}
export type Part = {
  name: string
  nodes: string[]
  offset: XYZ
  note: string
  material?: string
  process?: string
  housing?: boolean
  annotation?: XYZ
  joint?: { axis: 'x' | 'y' | 'z'; pivot: XYZ; limits: [number, number] }
}
export type Assembly = { source: Asset; parts: Part[]; scale?: number }
export type Stage = {
  title: string
  copy: string
  media?: Asset
  caption?: string
  video?: boolean
  comparison?: boolean
}
export type Experience = {
  type: 'assembly' | 'magnetic' | 'cfd' | 'topology' | 'orbit' | 'descent'
  station?: string
  assembly?: Assembly
  operation?: 'tracks'
  timeline?: Stage[]
  datasets?: Asset[]
}
const rotating = (x: number, y: number, z: number): Part['joint'] => ({
  axis: 'z',
  pivot: [x, y, z],
  limits: [-0.52, 1.45],
})
export const robot: Assembly = {
  source: { src: '/assets/models/stair-robot.glb', classification: 'Illustrative', approved: true },
  parts: [
    {
      name: 'Chassis',
      nodes: ['Chassis'],
      offset: [0, 1.25, 0],
      housing: true,
      note: 'Mounting plates keep the two track frames parallel and transfer loads between them.',
      annotation: [-0.28, 0.5, 0],
    },
    ...['L', 'R'].map(
      (side, i): Part => ({
        name: (i ? 'Right' : 'Left') + ' track',
        nodes: ['Track' + side],
        offset: [0, 0, i ? 1.52 : -1.52],
        note: 'A continuous belt wraps the drive wheel and idlers. Adjusting the tensioner takes up slack so the belt stays engaged.',
        annotation: [-1.1, -0.1, i ? 1.48 : -1.48],
      }),
    ),
    {
      name: 'Main shaft',
      nodes: ['MainShaft'],
      offset: [1.45, -0.72, 0],
      note: 'A common axis spans the chassis. Independent flipper motion lets each side accommodate contact separately.',
      annotation: [1.48, 0, 0],
    },
    ...['L', 'R'].map(
      (side, i): Part => ({
        name: (i ? 'Right' : 'Left') + ' flipper',
        nodes: ['Flipper' + side],
        offset: [1.15, 0, i ? 2.1 : -2.1],
        note: 'This articulated extension reaches the next step and helps support the transition across a stair edge.',
        joint: rotating(1.48, 0, i ? 1.68 : -1.68),
      }),
    ),
    {
      name: 'Drivetrain',
      nodes: ['Drive'],
      offset: [-1.75, 0.57, 0],
      note: 'The chain transfers rotation between sprockets. Look between the side plates for the drive motors and chain runs.',
    },
    {
      name: 'Capture mechanism',
      nodes: ['Capture'],
      offset: [1.86, 1.18, 0],
      note: 'A single motor rotates a pinion between opposing racks. The jaws approach the egg from opposite sides.',
      annotation: [1.76, 0.6, 0],
    },
    {
      name: 'Bearings',
      nodes: ['Bearings'],
      offset: [0, -1.15, 0],
      note: 'Bearing blocks locate the shaft relative to the plates while allowing rotation.',
    },
    {
      name: 'Mounting hardware',
      nodes: ['Hardware'],
      offset: [0, 2.08, 0],
      note: 'Fasteners clamp the mounting plates to the supporting structure.',
    },
  ],
}
function projectPhoto(index: number): Pick<Stage, 'media' | 'caption'> {
  const photo = figures.stairs[index]
  return { media: { src: photo.src, classification: 'Verified', approved: true }, caption: photo.alt }
}
export const historyStages: Stage[] = [
  {
    title: 'Requirements',
    copy: 'Climb two flights, retrieve an egg, then make the return trip with the shell intact. The robot had to fold inside a 500 mm cube, weigh at most 10 kg and meet a $500 budget.',
  },
  {
    title: 'Concept development',
    copy: 'Reaching a stair edge and holding an egg call for very different contact forces. The design had to address both tasks within one folded envelope.',
  },
  {
    title: 'Design iteration',
    ...projectPhoto(1),
    copy: 'I designed the tracked drivetrain, flippers, shaft supports and payload mechanism in CAD. I used structural finite element analysis to revise the part geometry while balancing strength, stiffness and mass.',
  },
  {
    title: 'REV7 · Over the limits',
    copy: 'The preliminary design exceeded both constraints. The cost estimate was $701.48 over budget and the mass estimate exceeded the limit by 0.694 kg.',
    comparison: true,
  },
  {
    title: 'REV8 · Simplify the drive',
    copy: 'The redesign combined a shared main shaft with independent flippers. Simplifying the mechanical layout aimed to reduce part count, cost and mass.',
    comparison: true,
  },
  {
    title: 'Manufacturing',
    ...projectPhoto(0),
    copy: 'The assembly incorporated 3D-printed components, mounting plates, bearings and shaft assemblies. I coordinated procurement and subsystem integration and helped teammates learn CAD and FEA.',
  },
  {
    title: 'Testing',
    ...projectPhoto(2),
    copy: 'Two questions guide testing. Does the belt stay engaged as a flipper loads a stair edge? Can the jaws grip an egg through the descent without cracking it?',
  },
  {
    title: 'Competition',
    ...projectPhoto(3),
    copy: 'Two flights up, an egg pickup and a return. The official time was 73 seconds. I managed the five-person team and led mechanical design.',
  },
  {
    title: 'Results',
    copy: 'First place and a university competition record. The final mass of 9.3 kg left 0.7 kg below the limit. The maximum permitted folded envelope was 500 × 500 × 500 mm.',
    comparison: true,
  },
]
export const registry: Record<string, Experience> = {
  stairs: {
    type: 'assembly',
    assembly: robot,
    operation: 'tracks',
    timeline: historyStages,
    station: 'Mechanical Design Laboratory',
  },
  climber: { type: 'magnetic', station: 'Magnetic Systems Laboratory' },
  magnet: { type: 'magnetic' },
  fea: { type: 'magnetic' },
  camui: { type: 'cfd', station: 'Fluids Laboratory' },
  neutron: { type: 'orbit', station: 'Orbital Observatory' },
  plate: { type: 'topology', station: 'Heat Transfer Laboratory' },
  davinci: { type: 'descent', station: 'Atmospheric Science Laboratory' },
}
export type EngineeringProject = Entry & { experience?: Experience }
export const interactive = (id: string) => '#/project/' + id + '/interactive'
export const station = (id: string) => '#/dock/' + id
