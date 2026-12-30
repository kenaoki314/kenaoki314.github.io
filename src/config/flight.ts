export const flight = {
  model: '/assets/models/aoki-01.glb',
  proxy: '/assets/models/aoki-01-low.glb',
  length: 0.31,
  idleBody: 'design',
  parkingRate: 0.115,
  minSeconds: 4.7,
  maxSeconds: 8,
  secondsPerUnit: 0.21,
  align: 0.18,
  accelerate: 0.19,
  flip: 0.21,
  brake: 0.19,
  insert: 0.09,
  manualThrust: 2.5,
  clearance: 0.05,
  plume: '#797aff',
  engineLight: 2.5,
  chase: 2.1,
  coast: 3.6,
  side: 2.64,
  cabin: 0.024,
  vibration: 0.055,
  feedback: 0.035,
}
export const presets = {
  low: { ratio: 0.85, detail: 2, segments: 36 },
  medium: { ratio: 1.25, detail: 4, segments: 72 },
  high: { ratio: 1.85, detail: 6, segments: 128 },
}
export type Quality = keyof typeof presets
export type Mode = 'Auto' | 'Chase' | 'System' | 'Free'
export type Settings = {
  camera: Mode
  quality: Quality | 'auto'
  speed: number
  rate: number
  instant: boolean
  cinematic: boolean
  paths: boolean
  labels: boolean
  manual: boolean
}
export const initial: Settings = {
  camera: 'Auto',
  quality: 'auto',
  speed: 1,
  rate: 1,
  instant: false,
  cinematic: true,
  paths: true,
  labels: true,
  manual: false,
}
