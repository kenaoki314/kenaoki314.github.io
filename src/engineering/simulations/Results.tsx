import { useState, useEffect } from 'react'
import { Stage, Slider } from '../Stage'
import { useData, type Frame } from '../dataLoader'
import type { Experience } from '../data/registry'
import { Chart } from '../Chart'
const fields = [
  'Streamlines',
  'Temperature',
  'Pressure',
  'Velocity',
  'Mach number',
  'Surface field',
  'Section plane',
]
const explanations: Record<string, string> = {
  Temperature:
    'A temperature contour uses a color scale to locate hot and cold regions. Read the temperature units on the export.',
  Pressure: 'Check the pressure reference and units before comparing two slices.',
  Velocity: 'Speed is a scalar. A direction requires velocity components or a streamline plot.',
  'Mach number': 'Mach number compares flow speed to the local speed of sound. It has no units.',
  'Surface field': 'A surface map restricts a quantity to the boundary of the solid.',
  'Section plane': 'A section samples the volume along a chosen plane, marked A here.',
  Streamlines:
    'A streamline follows the local velocity direction at one instant. Dashes here simply indicate direction.',
}
function Diagram({
  plate,
  index,
  variable,
  mesh,
}: {
  plate: boolean
  index: number
  variable: string
  mesh: boolean
}) {
  const sections = plate ? 12 : 19,
    paths = Array.from({ length: sections }, (_, i) => i),
    t = index / 9
  return (
    <svg
      viewBox="0 0 640 410"
      role="img"
      aria-label={
        plate ? 'Conceptual cooling channel layout' : 'Streamline sketch around a circular cylinder'
      }
    >
      <defs>
        <pattern id="cells" width="16" height="16" patternUnits="userSpaceOnUse">
          <path d="M0 0H16V16L0 0V16" fill="none" stroke="#accfde" opacity=".19" />
        </pattern>
        <linearGradient id="plateColor">
          <stop stopColor="#486172" />
          <stop offset="1" stopColor="#272c33" />
        </linearGradient>
      </defs>
      <rect
        x="28"
        y="44"
        width="584"
        height="322"
        rx="5"
        fill={plate ? 'url(#plateColor)' : '#111920'}
        stroke="#61717c"
      />
      {plate ? (
        <>
          <rect x="56" y="78" width="528" height="250" rx="3" fill="#121d26" />
          {paths.map((i) => {
            const y = 88 + i * 21,
              spread = (y - 205) * t
            return (
              <path
                key={i}
                d={
                  'M56 ' +
                  (y - spread) +
                  ' C205 ' +
                  (y - spread) +
                  ' 135 ' +
                  y +
                  ' 305 ' +
                  y +
                  ' S460 ' +
                  (y - spread) +
                  ' 584 ' +
                  (y - spread)
                }
                fill="none"
                stroke={variable === 'Temperature' ? '#e6ac75' : '#8aceda'}
                strokeWidth={variable === 'Fluid flow' ? 2 : 16 - t * 8}
                strokeDasharray={variable === 'Fluid flow' ? '9 6' : undefined}
              />
            )
          })}
          {[
            [42, 58],
            [598, 58],
            [42, 352],
            [598, 352],
          ].map(([x, y]) => (
            <circle key={x + y} cx={x} cy={y} r="7" fill="#12171a" />
          ))}
        </>
      ) : (
        <>
          {paths.map((i) => {
            const y = 80 + i * 14,
              dy = y - 205,
              y2 = y + Math.sign(dy) * 74 * Math.exp(-Math.abs(dy) / 85)
            return (
              <path
                key={i}
                d={'M28 ' + y + ' C165 ' + y + ' 148 ' + y2 + ' 260 ' + y2 + ' S399 ' + y + ' 612 ' + y}
                stroke={variable === 'Streamlines' ? '#98c9e4' : '#71838f'}
                strokeWidth="1.6"
                fill="none"
                strokeDasharray="30 6"
                strokeDashoffset={-index * 4}
              />
            )
          })}
          <circle
            cx="260"
            cy="205"
            r="60"
            fill="#252a30"
            stroke="#e9a463"
            strokeWidth={variable === 'Surface field' ? 9 : 2}
          />
          <path
            d="M260 45V366"
            stroke="#ecba74"
            strokeWidth={variable === 'Section plane' ? 5 : 1}
            strokeDasharray="5 6"
          />
          <text x="275" y="66" fill="#ecba74">
            A
          </text>
        </>
      )}
      {mesh && <rect x="28" y="44" width="584" height="322" fill="url(#cells)" />}
      <text x="28" y="392" fill="#bbc8d5" fontFamily="monospace">
        SCHEMATIC / {plate ? 'DESIGN DOMAIN' : 'CYLINDER'} · NO SOLVER OUTPUT
      </text>
    </svg>
  )
}
export default function Results({ exp }: { exp: Experience }) {
  const { data, status } = useData(exp),
    plate = exp.type === 'topology'
  const [variable, choose] = useState(''),
    [index, seek] = useState(0),
    [play, set] = useState(false),
    [speed, rate] = useState(1),
    [compare, pair] = useState(false),
    [mesh, grid] = useState(false),
    [reference, ref] = useState(0)
  const frames = data.frames ?? []
  const options = frames.length
    ? [...new Set(frames.map((f) => f.variable))]
    : plate
      ? ['Geometry', 'Temperature', 'Fluid flow']
      : fields
  const field = options.includes(variable) ? variable : options[0],
    sequence = frames.filter((f) => f.variable === field),
    n = sequence.length || 10
  const current = Math.min(index, n - 1)
  useEffect(() => {
    if (play) {
      const id = setInterval(() => seek((i) => (i + 1) % n), 650 / speed)
      return () => clearInterval(id)
    }
  }, [n, play, speed])
  function figure(i: number) {
    const f: Frame | undefined = sequence[i]
    return (
      <figure>
        {f ? (
          <>
            <img src={mesh && f.mesh ? f.mesh : f.image} alt={f.caption} />
            {f.colors?.length && (
              <div
                style={{ background: 'linear-gradient(90deg,' + f.colors.join(',') + ')', height: 8 }}
              />
            )}
            <figcaption>
              {f.min !== undefined && f.max !== undefined ? f.min + ' – ' + f.max + ' ' : ''}
              {f.units} · {f.caption}
            </figcaption>
          </>
        ) : (
          <>
            <Diagram {...{ plate, index: i, variable: field, mesh }} />
            <figcaption>
              {plate
                ? i === 0
                  ? 'Initial domain'
                  : i === 9
                    ? 'Branched layout'
                    : 'Channel transition'
                : 'Cylinder · frame ' + (i + 1)}{' '}
              / {field} · Illustrative only
            </figcaption>
          </>
        )}
      </figure>
    )
  }
  return (
    <Stage
      title={
        (plate ? 'Cold plate' : 'Flow fields') +
        (frames.length ? ' · Approved exports' : ' · Illustration')
      }
    >
      <div className="bench">
        <div className="work">
          <div className="tools">
            <select
              aria-label="Variable"
              value={field}
              onChange={(e) => {
                choose(e.target.value)
                seek(0)
                ref(0)
              }}
            >
              {options.map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
            <button onClick={() => set(!play)} disabled={n === 1}>
              {play ? 'Pause' : 'Play'}
            </button>
            <select aria-label="Playback speed" value={speed} onChange={(e) => rate(+e.target.value)}>
              {[0.5, 1, 2, 4].map((v) => (
                <option key={v} value={v}>
                  {v}×
                </option>
              ))}
            </select>
            <button
              aria-pressed={compare}
              onClick={() => {
                pair(!compare)
                if (index === 0) seek(n - 1)
              }}
            >
              Compare
            </button>
            {(!frames.length || sequence.some((f) => f.mesh)) && (
              <button aria-pressed={mesh} onClick={() => grid(!mesh)}>
                Mesh
              </button>
            )}
          </div>
          <div className="plots">
            {compare && figure(Math.min(reference, n - 1))}
            {figure(current)}
          </div>
          <div className="tools">
            {compare && <Slider name="Reference" value={reference} max={n - 1} set={ref} />}
            <Slider
              name={plate ? 'Iteration' : 'Result frame'}
              max={n - 1}
              value={current}
              set={(v) => {
                set(false)
                seek(v)
              }}
            />
          </div>
        </div>
        <div className="tree">
          <div className="eyebrow">{field}</div>
          {status && <p>{status}</p>}
          {!frames.length && (
            <>
              <p>
                {plate
                  ? 'No MATLAB iterations loaded.'
                  : 'The cylinder is a generic example. CAMUI figures are in the overview.'}{' '}
                This drawing carries no numerical values.
              </p>
              <p>
                {plate
                  ? 'Follow the inlet as it branches toward the cooling area. The mesh and channel outlines illustrate how to compare layouts.'
                  : 'The lines sketch paths around a cylinder. The dashed section marks a plane for inspecting a field.'}
              </p>
              <p>
                {field} · {plate ? 'The selection highlights the channel layout.' : explanations[field]}
              </p>
            </>
          )}
          {plate && <Chart title="Objective history" data={data} at={index} />}
        </div>
      </div>
    </Stage>
  )
}
