import { Component, useEffect, useRef, useState, type ReactNode } from 'react'
import { Maximize, Minimize } from 'lucide-react'
export class Boundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { failed: boolean }
> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}
export function Stage({ children, title }: { children: ReactNode; title: string }) {
  const ref = useRef<HTMLDivElement>(null!)
  const [big, set] = useState(false)
  useEffect(() => {
    const update = () => set(document.fullscreenElement === ref.current)
    document.addEventListener('fullscreenchange', update)
    return () => document.removeEventListener('fullscreenchange', update)
  }, [])
  function expand(next: boolean) {
    set(next)
    if (next && document.fullscreenEnabled && !document.fullscreenElement) {
      void ref.current.requestFullscreen().catch(() => {
        /* In-page fallback remains expanded. */
      })
    } else if (!next && document.fullscreenElement === ref.current) {
      void document.exitFullscreen().catch(() => {})
    }
    ref.current.focus({ preventScroll: true })
  }
  return (
    <div
      tabIndex={-1}
      ref={ref}
      className={'lab ' + (big ? 'wideLab' : '')}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && big) {
          e.stopPropagation()
          expand(false)
        }
      }}
    >
      <div className="labtop">
        <span>{title}</span>
        <button
          aria-label={big ? 'Exit full view' : 'Full view'}
          onClick={() => {
            expand(!big)
          }}
        >
          {big ? <Minimize /> : <Maximize />}
        </button>
      </div>
      {children}
    </div>
  )
}
export function Slider({
  name,
  value,
  set,
  max = 100,
  min = 0,
  step = 1,
  suffix = '',
}: {
  name: string
  value: number
  set: (v: number) => void
  max?: number
  min?: number
  step?: number
  suffix?: string
}) {
  return (
    <label className="slider">
      {name}{' '}
      <span style={{ float: 'right' }}>
        {value}
        {suffix}
      </span>
      <input
        type="range"
        aria-label={name}
        {...{ min, max, step, value }}
        onChange={(e) => set(+e.currentTarget.value)}
      />
    </label>
  )
}
export function Lights() {
  return (
    <>
      <hemisphereLight intensity={1.65} groundColor="#887d74" />
      <directionalLight position={[4, 7, 2]} intensity={2.5} />
      <directionalLight position={[-5, 1, -4]} color="#aacfff" intensity={3} />
      <directionalLight position={[-3, 2, 4]} color="#ffe0c1" intensity={1.25} />
    </>
  )
}
