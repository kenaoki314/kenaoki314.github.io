import { useEffect, useState } from 'react'
import { publicPath, type Experience } from './data/registry.ts'
export type Frame = {
  variable: string
  image: string
  caption: string
  units: string
  min?: number
  max?: number
  colors?: string[]
  mesh?: string
}
export type Series = {
  name: string
  points: [number, number][]
  positions?: [number, number, number][]
  ground?: string
}
export type Data = { frames?: Frame[]; series?: Series[]; x?: string; y?: string }
// Simple numeric export format, one row per sample. No quoted commas.
export function parseData(text: string) {
  if (text.trimStart().startsWith('{')) return JSON.parse(text) as Data
  const [header, ...rows] = text.trim().split(/\r?\n/)
  const [x, y] = header.split(',').map((s) => s.trim())
  const groups = new Map<string, Series>()
  for (const row of rows) {
    const [a, b, key = 'Series'] = row.split(',').map((s) => s.trim())
    if (!a || !b || !Number.isFinite(+a) || !Number.isFinite(+b)) throw Error('Invalid sample')
    if (!groups.has(key)) groups.set(key, { name: key, points: [] })
    groups.get(key)!.points.push([+a, +b])
  }
  return { x, y, series: [...groups.values()] } as Data
}
export function useData(exp: Experience) {
  const [data, set] = useState<Data>({}),
    [status, report] = useState('')
  useEffect(() => {
    const urls = (exp.datasets ?? []).map(publicPath).filter((v): v is string => !!v)
    if (!urls.length) return
    const controller = new AbortController()
    report('Loading approved data…')
    Promise.all(
      urls.map(async (url) => {
        const response = await fetch(url, { signal: controller.signal })
        if (!response.ok) throw Error()
        return parseData(await response.text())
      }),
    )
      .then((list) => {
        if (!controller.signal.aborted) {
          set({
            ...list[0],
            series: list.flatMap((d) => d.series ?? []),
            frames: list.flatMap((d) => d.frames ?? []),
          })
          report('')
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) report('Could not read the approved data.')
      })
    return () => controller.abort()
  }, [exp])
  return { data, status }
}
