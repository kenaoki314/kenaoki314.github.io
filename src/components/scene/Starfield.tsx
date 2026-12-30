import { useEffect, useRef } from 'react'
import { scene } from '../../config/scene'
export function randomSequence(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) | 0
    return (seed >>> 0) / 4294967296
  }
}
export function Starfield() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current!
    const draw = () => {
      const w = (canvas.width = Math.min(innerWidth * 1.5, 3000)),
        h = (canvas.height = Math.min(innerHeight * 1.5, 1900))
      const ctx = canvas.getContext('2d')!,
        rand = randomSequence(382)
      ctx.fillStyle = scene.background
      ctx.fillRect(0, 0, w, h)
      const glow = (x: number, y: number, r: number, rgb: string, a: number) => {
        const g = ctx.createRadialGradient(x, y, 0, x, y, r)
        g.addColorStop(0, 'rgba(' + rgb + ',' + a + ')')
        g.addColorStop(1, 'rgba(' + rgb + ',0)')
        ctx.fillStyle = g
        ctx.fillRect(x - r, y - r, r * 2, r * 2)
      }
      const dust = (x: number) => h * (0.94 - (0.96 * x) / w + 0.048 * Math.sin((x / w) * 9))
      for (let i = 0; i < 2600; i++) {
        const x = rand() * w,
          y = dust(x) + (rand() + rand() - 1) * h * 0.35
        glow(x, y, (0.003 + 0.16 * rand() ** 4) * h, i % 5 ? '89,98,118' : '189,126,78', 0.036)
      }
      for (let i = 0; i < 700; i++) {
        const x = rand() * w
        glow(x, dust(x) + (rand() - 0.5) * h * 0.14, rand() * h * 0.09, '0,0,0', 0.17)
      }
      ctx.globalCompositeOperation = 'lighter'
      const count = scene.starCount * Math.min(1, w / 1600)
      for (let i = 0; i < count * 2; i++) {
        const x = rand() * w,
          y = i < count ? rand() * h : dust(x) + (rand() + rand() - 1) * h * 0.24
        const c = ['232,224,213', '255,198,152', '167,195,232', '236,241,255'][i % 4]
        const r = i < count ? 0.28 + 1.39 * rand() ** 12 : 0.46
        if (r > 1.52) glow(x, y, r * 4, c, 0.17)
        ctx.fillStyle = 'rgba(' + c + ',' + (0.1 + rand() * 0.7) + ')'
        ctx.beginPath()
        ctx.arc(x, y, r, 0, 7)
        ctx.fill()
      }
    }
    draw()
    window.addEventListener('resize', draw)
    return () => window.removeEventListener('resize', draw)
  }, [])
  return <canvas ref={ref} className="sky" aria-hidden="true" />
}
