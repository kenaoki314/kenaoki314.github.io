import { useState } from 'react'
import { publicPath, type Stage } from './data/registry'
export function Timeline({ items }: { items: Stage[] }) {
  const [i, set] = useState(0)
  const stage = items[i],
    url = publicPath(stage.media)
  return (
    <div className="timeline">
      <div>
        {items.map((s, j) => (
          <button key={s.title} className="row" aria-pressed={j === i} onClick={() => set(j)}>
            <small>{String(j + 1).padStart(2, '0')}</small>
            {s.title}
          </button>
        ))}
      </div>
      <section aria-live="polite">
        <div className="eyebrow">
          Stage {i + 1} / {items.length}
        </div>
        <h2>{stage.title}</h2>
        <p>{stage.copy}</p>
        {stage.comparison && (
          <div className="comparison">
            {(
              [
                ['Mass', 'REV7 estimate', 10.694, 10, 'kg'],
                ['Mass', 'Final', 9.3, 10, 'kg'],
                ['Cost', 'REV7 estimate', 1201.48, 500, 'USD'],
              ] as const
            ).map(([label, rev, n, max, u]) => (
              <div key={label + rev}>
                {label} · {rev}{' '}
                <strong>
                  {n.toLocaleString('en-US')} {u}
                </strong>
                <div className="measure">
                  <i
                    style={{
                      width: (n / max) * 38 + '%',
                      background: n > max ? 'var(--accent)' : 'var(--gold)',
                    }}
                  />
                </div>
                <small>
                  Limit {max} {u}
                </small>
              </div>
            ))}
          </div>
        )}
        {url && (
          <figure>
            {stage.video ? (
              <video controls src={url} />
            ) : (
              <img src={url} alt={stage.caption ?? stage.title} />
            )}
            <figcaption>{stage.caption}</figcaption>
          </figure>
        )}
        {i < items.length - 1 && (
          <button className="action" onClick={() => set(i + 1)}>
            Next stage →
          </button>
        )}
      </section>
    </div>
  )
}
