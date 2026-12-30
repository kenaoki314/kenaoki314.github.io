import { lazy, Suspense, useState } from 'react'
import type { Entry } from '../../types'
import { projects } from '../../data/projects'
const Viewer = lazy(() => import('./Viewer'))

export function Thumbnail({ entry }: { entry: Entry }) {
  const [broken, setBroken] = useState(false)
  const figure = entry.figures?.[0]
  const img = figure ?? entry.images?.[0]
  const i = projects.indexOf(entry)
  if (img && !broken)
    return (
      <img
        className={figure?.contain ? 'thumb contain' : 'thumb'}
        loading="lazy"
        src={img.src}
        alt={img.alt}
        onError={() => setBroken(true)}
      />
    )
  const hue = ['#d8b785', '#e5723a', '#aec9db', '#acbbb5'][i % 4]
  return (
    <div className="print" style={{ color: hue }} aria-hidden="true">
      <svg viewBox="0 0 460 250" preserveAspectRatio="xMidYMid slice" fill="none">
        <g transform={'translate(230 125) rotate(' + (i * 29 - 28) + ')'}>
          {Array.from({ length: 80 }, (_, j) => {
            const a = j / 79
            const twist = i % 3 === 0 ? 90 * a : Math.sin(a * 3.14) * 66
            return (
              <ellipse
                key={j}
                cx={(a - 0.5) * (i % 2 ? 284 : 138)}
                cy={Math.sin(a * 6.28 + i) * 28}
                rx={84 + 36 * Math.sin(a * 5 + i)}
                ry={45 + 32 * Math.cos(a * 4 + i)}
                transform={'rotate(' + twist + ')'}
                stroke="currentColor"
                opacity={0.27 + 0.45 * a}
                strokeWidth=".72"
              />
            )
          })}
        </g>
      </svg>
    </div>
  )
}
export function ModelViewer(props: { url: string; annotations?: Entry['annotations'] }) {
  return (
    <Suspense fallback={<p>Loading model…</p>}>
      <Viewer {...props} />
    </Suspense>
  )
}
export function Media({ entry }: { entry: Entry }) {
  return (
    <>
      {entry.images?.map(({ src, alt }, i) => (
        <figure key={src}>
          <img
            src={src}
            alt={alt}
            loading="lazy"
            onError={(e) => {
              e.currentTarget.hidden = true
            }}
          />
          <figcaption>
            Fig. {i + 1} — {alt}
          </figcaption>
        </figure>
      ))}
      {entry.video && <video controls preload="metadata" src={entry.video} />}
      {entry.model && (
        <>
          <ModelViewer url={entry.model} annotations={entry.annotations} />
          <a download href={entry.model}>
            Download 3D model
          </a>
        </>
      )}
    </>
  )
}
