import { useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Maximize2, X, ZoomIn, ZoomOut } from 'lucide-react'
import type { ProjectFigure } from '../../data/projectFigures'

export function ProjectGallery({ items, title }: { items: ProjectFigure[]; title: string }) {
  const [active, set] = useState(0)
  const [zoom, magnify] = useState(false)
  const modal = useRef<HTMLDialogElement>(null!)
  const scroller = useRef<HTMLDivElement>(null!)
  const image = items[active]
  function select(index: number) {
    set((index + items.length) % items.length)
    magnify(false)
    scroller.current?.scrollTo(0, 0)
  }
  const controls = items.length > 1 && (
    <>
      <button aria-label="Previous figure" onClick={() => select(active - 1)}>
        <ArrowLeft />
      </button>
      <span>
        {String(active + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
      </span>
      <button aria-label="Next figure" onClick={() => select(active + 1)}>
        <ArrowRight />
      </button>
    </>
  )
  return (
    <figure
      className="projectFigures"
      aria-label={title + ' figures'}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault()
          select(active + (e.key === 'ArrowRight' ? 1 : -1))
        }
      }}
    >
      <button
        className="figureMain"
        aria-label="Expand figure"
        onClick={() => modal.current.showModal()}
      >
        <img src={image.src} alt={image.alt} />
        <Maximize2 />
      </button>
      <div className="figureNav">
        {items.length > 1 && (
          <div className="filmstrip">
            {items.map((item, i) => (
              <button
                key={item.src}
                onClick={() => select(i)}
                aria-label={'Figure ' + (i + 1)}
                aria-pressed={i === active}
              >
                <img src={item.src} alt="" loading="lazy" />
              </button>
            ))}
          </div>
        )}
        {controls}
      </div>
      <figcaption aria-live="polite">{image.alt}</figcaption>
      <dialog
        ref={modal}
        aria-label={title + ' figure viewer'}
        onClose={() => magnify(false)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') e.stopPropagation()
        }}
      >
        <div className="figureNav">
          {controls}
          <button
            className="zoomFigure"
            aria-label={zoom ? 'Fit figure' : 'Zoom in'}
            onClick={() => magnify(!zoom)}
          >
            {zoom ? <ZoomOut /> : <ZoomIn />}
          </button>
          <button aria-label="Close figure" onClick={() => modal.current.close()}>
            <X />
          </button>
        </div>
        <div className={'figureScroll' + (zoom ? ' zoomed' : '')} ref={scroller}>
          <img src={image.src} alt={image.alt} />
        </div>
        <p>{image.alt}</p>
      </dialog>
    </figure>
  )
}
