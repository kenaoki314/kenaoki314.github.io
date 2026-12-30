export const filters = [
  'Robotics',
  'Propulsion',
  'Thermal Engineering',
  'CFD',
  'Mechanical Design',
  'Space Systems',
] as const
export type Category = (typeof filters)[number]
export type Link = { title: string; url: string }
export type Entry = {
  id: string
  title: string
  section:
    | 'About Me'
    | 'Professional Experience'
    | 'Research'
    | 'Engineering Projects'
    | 'Education'
    | 'Space Systems'
  category?: string
  featured?: boolean
  tags?: Category[]
  organization?: string
  position?: string
  date?: string
  status?: string
  overview: string
  annotations?: { label: string; position: [number, number, number] }[]
  cad?: string
  simulation?: string
  manufacturing?: string
  validation?: string
  problem?: string
  constraints?: string
  contributions?: string
  methodology?: string
  challenges?: string
  results?: string
  lessons?: string
  tools?: string[]
  figures?: import('./data/projectFigures').ProjectFigure[]
  highlight?: [value: string, context: string]
  images?: { src: string; alt: string }[]
  video?: string
  model?: string
  documents?: Link[]
  github?: string
  related?: string[]
}
export type Body = {
  id: string
  name: string
  type: 'star' | 'planet' | 'moon'
  parentId?: string
  contentId: string
  color: string
  radius: number
  orbitRadius: number
  orbitSpeed: number
  initialAngle: number
  orbitalInclination?: number
  rotationSpeed?: number
  axialTilt?: number
  terrain?: 'venus' | 'lava' | 'iron' | 'ocean' | 'gas' | 'ice'
  satellite?: string
  hasRings?: boolean
  atmosphereColor?: string
  texturePath?: string
  modelPath?: string
  description?: string
  stellar?: boolean
  warm?: boolean
  enabled?: boolean
}
