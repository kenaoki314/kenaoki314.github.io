import { ArrowUpRight, Download, Orbit } from 'lucide-react'
import { filters, type Category, type Entry } from '../types'
import { projects } from '../data/projects'
import { experiences, profile } from '../data/profile'
import { Contact } from '../components/ui/Details'
import { Thumbnail } from '../components/media/Media'
import { go, study, system } from '../hooks/useRoute'

function Listing({ section }: { section: Entry['section'] }) {
  return (
    <section id={section === 'Professional Experience' ? 'experience' : section.toLowerCase()}>
      <h2>{section}</h2>
      {experiences
        .filter((item) => item.section === section)
        .map((item) => (
          <button key={item.id} className="row listing" onClick={() => go(study(item.id))}>
            <span>
              <strong>{item.title}</strong>
              <span>{[item.position, item.date].filter(Boolean).join(' · ') || item.overview}</span>
            </span>
            <ArrowUpRight />
          </button>
        ))}
    </section>
  )
}

export function PortfolioView({
  webgl,
  filter,
  setFilter,
}: {
  webgl: boolean
  filter: Category | 'All'
  setFilter: (value: Category | 'All') => void
}) {
  const shown = projects.filter((entry) => filter === 'All' || entry.tags?.includes(filter))
  return (
    <main className="page portfolio">
      <div className="portfolioTop">
        <div>
          <div className="eyebrow">Engineering portfolio</div>
          <h1>{profile.name}</h1>
        </div>
        {webgl ? (
          <button className="action" onClick={() => go(system)}>
            <Orbit />
            Interactive system
          </button>
        ) : (
          <p>3D view unavailable. Explore all projects below.</p>
        )}
      </div>
      <section id="about">
        <h2>About Me</h2>
        <p>{experiences.find((item) => item.section === 'About Me')?.overview}</p>
        <div className="profileLinks">
          <Contact />
        </div>
      </section>
      <section className="featured">
        <h2>Featured projects</h2>
        {projects
          .filter((p) => p.featured)
          .sort(
            (a, b) =>
              ['stairs', 'climber', 'camui', 'davinci'].indexOf(a.id) -
              ['stairs', 'climber', 'camui', 'davinci'].indexOf(b.id),
          )
          .map((p) => (
            <button key={p.id} className="row listing" onClick={() => go(study(p.id))}>
              <Thumbnail entry={p} />
              <span>
                <strong>{p.title}</strong>
                <span>{p.overview}</span>
                <span>{p.tags?.join(' · ')}</span>
              </span>
              <ArrowUpRight />
            </button>
          ))}
      </section>
      <Listing section="Professional Experience" />
      <Listing section="Research" />
      <section id="projects">
        <h2>Engineering Projects</h2>
        <div className="filters">
          {(['All', ...filters] as const).map((tag) => (
            <button key={tag} aria-pressed={filter === tag} onClick={() => setFilter(tag)}>
              {tag}
            </button>
          ))}
        </div>
        <div className="cards">
          {shown.map((entry) => (
            <button className="card" key={entry.id} onClick={() => go(study(entry.id))}>
              <Thumbnail entry={entry} />
              <small>{entry.tags?.join(' · ')}</small>
              <span>
                {entry.title}
                <ArrowUpRight />
              </span>
            </button>
          ))}
        </div>
      </section>
      <Listing section="Education" />
      <section>
        <h2>Technical Skills</h2>
        <p>Design, simulation and analysis tools</p>
        <div className="tags">
          {profile.tools.map((item) => (
            <span key={item}>{item}</span>
          ))}
        </div>
      </section>
      <section id="resume">
        <h2>Resume</h2>
        {profile.resume ? (
          <a className="action primary" href={profile.resume} download>
            <Download />
            Download resume
          </a>
        ) : (
          <p>Resume PDF coming soon.</p>
        )}
      </section>
      <section id="contact">
        <h2>Contact</h2>
        <div className="profileLinks">
          <Contact />
        </div>
      </section>
      {webgl && (
        <button className="action" onClick={() => go(system)}>
          <Orbit /> Return to system
        </button>
      )}
    </main>
  )
}
