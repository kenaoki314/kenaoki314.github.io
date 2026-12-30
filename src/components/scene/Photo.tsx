import { Camera } from 'lucide-react'
export function Photo() {
  async function capture() {
    const { addAfterEffect } = await import('@react-three/fiber')
    const scene = document.querySelector<HTMLCanvasElement>('.scene canvas'),
      sky = document.querySelector<HTMLCanvasElement>('.sky')
    if (!scene || !sky) return
    // Sample the next rendered frame before the drawing buffer is released.
    const unsubscribe = addAfterEffect(() => {
      unsubscribe()
      const canvas = document.createElement('canvas')
      canvas.width = scene.width
      canvas.height = scene.height
      const c = canvas.getContext('2d')!
      for (const layer of [sky, scene]) c.drawImage(layer, 0, 0, canvas.width, canvas.height)
      const a = document.createElement('a')
      a.download = 'Aoki-System.png'
      a.href = canvas.toDataURL()
      a.click()
    })
  }
  return (
    <button className="restore photo" aria-label="Capture photo" onClick={capture}>
      <Camera />
    </button>
  )
}
