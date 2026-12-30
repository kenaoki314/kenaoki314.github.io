import { ArrowLeft, ArrowRight } from 'lucide-react'
import { objectives } from '../data/missionObjectives'
import { back, go, portfolio } from '../hooks/useRoute'
import { ModelViewer } from '../components/media/Media'
import { flight } from '../config/flight'
export function Mission({ webgl }: { webgl: boolean }) {
  return (
    <main className="page mission">
      <button onClick={back}>
        <ArrowLeft />
        Back
      </button>
      <div className="eyebrow">AOKI-01</div>
      <h1>MISSION OBJECTIVES</h1>
      <div className="timeline">
        {objectives.map(({ phase, items }) => (
          <section key={phase}>
            <h2>{phase}</h2>
            <ol>
              {items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ol>
          </section>
        ))}
      </div>
      {webgl && (
        <section className="vehicle">
          <h2>AOKI-01</h2>
          <ModelViewer
            url={flight.model}
            annotations={[
              { label: 'Flight deck', position: [2, 1.3, 0] },
              { label: 'Propulsion', position: [-4.8, 0, 0] },
            ]}
          />
        </section>
      )}
      <button className="action" onClick={() => go(portfolio)}>
        Engineering portfolio <ArrowRight />
      </button>
    </main>
  )
}
