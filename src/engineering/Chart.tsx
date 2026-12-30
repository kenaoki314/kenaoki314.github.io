import type { Data } from './dataLoader'
const colors = ['#95d6ff', '#e98654', '#d9c083', '#73d8ab']
export function Chart({ data, title, at }: { data: Data; title: string; at: number }) {
  const series = data.series ?? [],
    all = series.flatMap((s) => s.points)
  if (!all.length)
    return (
      <div className="emptyChart">
        <strong>{title}</strong>
        <p>No approved series available.</p>
      </div>
    )
  const x = all.map((p) => p[0]),
    y = all.map((p) => p[1])
  const lo = Math.min(...x),
    hi = Math.max(...x),
    min = Math.min(...y),
    max = Math.max(...y)
  const px = (v: number) => 12 + (216 * (v - lo)) / (hi - lo || 1),
    py = (v: number) => 91 - (80 * (v - min)) / (max - min || 1)
  return (
    <div className="graph">
      <strong>{title}</strong>
      <p>
        {data.y} · {min} – {max}
      </p>
      <svg viewBox="0 0 240 105" role="img" aria-label={title}>
        <path d="M12 6V91H232" fill="none" stroke="#67696c" />
        {series.map((s, i) => (
          <polyline
            key={i}
            points={s.points.map(([a, b]) => px(a) + ',' + py(b)).join(' ')}
            stroke={colors[i % 4]}
            fill="none"
            strokeWidth="1.6"
          />
        ))}
        <path d={'M' + px(at) + ' 6v86'} stroke="white" strokeDasharray="3 3" />
      </svg>
      <small>
        {lo} – {hi} · {data.x}
      </small>
      {series.map((s, i) => (
        <p key={i} style={{ color: colors[i % 4] }}>
          {s.name}
        </p>
      ))}
    </div>
  )
}
