import type { Body } from '../types'
export type Ambition = {
  id: string
  name: string
  title: string
  description: string
  motivation: string
  interests: string
  milestones: string[]
  status: 'Aspirational' | 'In progress' | 'Achieved'
  progress?: string
  achievedDate?: string
  relatedProjectIds: string[]
  celestialAppearance: Pick<
    Body,
    'terrain' | 'color' | 'radius' | 'type' | 'satellite' | 'atmosphereColor'
  > & { crystals?: boolean; landing?: boolean }
  orbitConfiguration: Pick<Body, 'orbitRadius' | 'orbitSpeed' | 'initialAngle' | 'orbitalInclination'>
}
export type SystemDefinition = { title: string; motto: string; goals: Ambition[]; light: string }
const orbit = (orbitRadius: number, initialAngle: number, orbitalInclination = 0) => ({
  orbitRadius,
  initialAngle,
  orbitalInclination,
  orbitSpeed: orbitRadius ? 1.15 / orbitRadius : 0,
})
// Add objects here. Supply an ISO achievedDate and completed entry IDs only when verified.
export const ambitions: Ambition[] = [
  {
    id: 'horizon',
    name: 'Horizon',
    title: 'Become an astronaut',
    description: 'Work on a spacecraft as a member of its crew.',
    motivation:
      'I want to see the machines I study from the perspective of the people who depend on them.',
    interests: 'Human spaceflight · Flight operations',
    milestones: ['Build flight hardware experience', 'Apply to an astronaut selection program'],
    status: 'Aspirational',
    relatedProjectIds: ['stairs'],
    celestialAppearance: { type: 'star', color: '#8dd0ff', radius: 1.03 },
    orbitConfiguration: orbit(0, 0),
  },
  {
    id: 'discovery',
    name: 'Discovery',
    title: 'Publish engineering research',
    description: 'Bring an engineering question through peer review.',
    motivation: 'I want someone else to be able to repeat my work and build on it.',
    interests: 'Robotics · Experimental validation',
    milestones: ['Document a reproducible method', 'Submit a manuscript'],
    status: 'Aspirational',
    relatedProjectIds: [],
    celestialAppearance: { type: 'planet', terrain: 'iron', color: '#c98661', radius: 0.39 },
    orbitConfiguration: orbit(2.42, 201, 6),
  },
  {
    id: 'endeavour',
    name: 'Endeavour',
    title: 'Earn a SpaceX engineering internship',
    description: 'Work on a team building spacecraft or launch vehicles.',
    motivation:
      'I want to learn how engineering teams use test results to decide what to change in the next build.',
    interests: 'Mechanical design · Manufacturing',
    milestones: ['Prepare a design portfolio', 'Apply for an engineering placement'],
    status: 'Aspirational',
    relatedProjectIds: ['stairs'],
    celestialAppearance: { type: 'planet', terrain: 'lava', color: '#eb4824', radius: 0.5 },
    orbitConfiguration: orbit(3.62, 57, 12),
  },
  {
    id: 'academia',
    name: 'Academia',
    title: 'Earn a graduate engineering degree',
    description: 'Explore graduate study, potentially at MIT or Purdue.',
    motivation: 'I want the time and mathematical tools to follow a research question further.',
    interests: 'Heat transfer · Computational methods',
    milestones: ['Identify research groups', 'Apply to graduate programs'],
    status: 'Aspirational',
    relatedProjectIds: [],
    celestialAppearance: {
      type: 'planet',
      terrain: 'ice',
      color: '#a0eeff',
      radius: 0.54,
      crystals: true,
    },
    orbitConfiguration: orbit(4.91, 297, -5),
  },
  {
    id: 'ascension',
    name: 'Ascension',
    title: 'Send hardware into space',
    description: 'Contribute to a piece of hardware that flies beyond Earth’s atmosphere.',
    motivation: 'I want to follow a design from a drawing through integration and launch.',
    interests: 'Space structures · Systems integration',
    milestones: ['Join a flight project', 'Support qualification and launch'],
    status: 'Aspirational',
    relatedProjectIds: [],
    celestialAppearance: {
      type: 'planet',
      terrain: 'ocean',
      color: '#639bea',
      radius: 0.68,
      satellite: '/assets/models/satellite.glb',
    },
    orbitConfiguration: orbit(6.19, 136, 7),
  },
  {
    id: 'luna',
    name: 'Luna',
    title: 'Send hardware to the Moon',
    description: 'Help build equipment for a lunar mission.',
    motivation:
      'Dust, long nights and temperature swings make even simple mechanisms interesting to me.',
    interests: 'Thermal control · Mechanisms',
    milestones: ['Work on lunar environmental testing', 'Contribute to a lunar payload'],
    status: 'Aspirational',
    relatedProjectIds: [],
    celestialAppearance: { type: 'moon', color: '#babdc3', radius: 0.56 },
    orbitConfiguration: orbit(7.68, 344, -8),
  },
  {
    id: 'voyager',
    name: 'Voyager',
    title: 'Contribute to an interplanetary mission',
    description: 'Support a spacecraft bound for another planet.',
    motivation:
      'I want to help build an instrument that can keep working far beyond the reach of a repair crew.',
    interests: 'Reliability · Planetary science',
    milestones: ['Study instrument requirements', 'Support a deep-space mission'],
    status: 'Aspirational',
    relatedProjectIds: [],
    celestialAppearance: { type: 'planet', terrain: 'venus', color: '#eeb161', radius: 0.76 },
    orbitConfiguration: orbit(9.1, 245, 3),
  },
  {
    id: 'prometheus',
    name: 'Prometheus',
    title: 'Advance nuclear thermal propulsion',
    description: 'Contribute to future human missions to Mars.',
    motivation:
      'I want to understand how the choice of propulsion changes what a crew can accomplish on a long journey.',
    interests: 'Thermal sciences · Human exploration',
    milestones: ['Pursue advanced study', 'Contribute to a research team'],
    status: 'Aspirational',
    relatedProjectIds: [],
    celestialAppearance: { type: 'planet', terrain: 'gas', color: '#8a86f4', radius: 1.41 },
    orbitConfiguration: orbit(11.49, 26, -5),
  },
  {
    id: 'artemis',
    name: 'Artemis',
    title: 'Walk on the Moon',
    description: 'Stand on the lunar surface and look back at Earth.',
    motivation: 'I want to experience that distance for myself.',
    interests: 'Extravehicular activity · Lunar exploration',
    milestones: ['Qualify for human spaceflight', 'Train for a lunar surface mission'],
    status: 'Aspirational',
    relatedProjectIds: [],
    celestialAppearance: { type: 'moon', color: '#adb4bd', radius: 0.77, landing: true },
    orbitConfiguration: orbit(14.04, 192, -1),
  },
]
export const horizon: SystemDefinition = {
  title: 'THE HORIZON SYSTEM',
  motto: 'Everything I have yet to accomplish.',
  light: '#92cbff',
  goals: ambitions,
}
