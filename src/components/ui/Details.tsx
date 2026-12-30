import { ProjectGallery } from '../media/ProjectGallery'
import '../../styles/evidence.css'
import { ArrowLeft, ArrowUpRight, ChevronRight, FileText, Orbit, X } from 'lucide-react'
import { profile } from '../../data/profile'
import { bodies, bodyFor, byId, childrenOf, entries } from '../../data/celestialBodies'
import { back, focus, go, portfolio, study, system } from '../../hooks/useRoute'
import type { Entry, Body } from '../../types'
import { ProjectModes, LabView } from '../../engineering/ProjectModes'
import { registry, interactive, station } from '../../engineering/data/registry'
import { Media, Thumbnail } from '../media/Media'

export function Contact() {
  return (
    <>
      {profile.email ? (
        <a href={'mailto:' + profile.email}>{profile.email}</a>
      ) : (
        <p>Email address coming soon.</p>
      )}
      {profile.linkedin ? (
        <a href={profile.linkedin}>
          LinkedIn <ArrowUpRight />
        </a>
      ) : (
        <p>LinkedIn profile coming soon.</p>
      )}
    </>
  )
}

const sections = {
  problem: 'Engineering problem',
  constraints: 'Design constraints',
  contributions: 'My contributions',
  methodology: 'Engineering methodology',
  cad: 'CAD development',
  simulation: 'Simulation',
  manufacturing: 'Manufacturing',
  validation: 'Experimental validation',
  challenges: 'Technical challenges',
  results: 'Results',
  lessons: 'Lessons learned',
} as const

export function Details({
  entry,
  panel = false,
  instant = false,
}: {
  entry: Entry
  panel?: boolean
  instant?: boolean
}) {
  const body = bodyFor(entry.id)
  const parent = body?.type === 'moon' ? byId[body.parentId!] : undefined
  const children = body?.type === 'planet' ? childrenOf(body.id) : []
  const related = entry.related?.map((id) => entries[id]).filter(Boolean) ?? []
  return (
    <article className={entry.figures && !panel ? 'documented' : ''}>
      <div className="lead">
        <div>
          <div className="eyebrow">
            {panel &&
              body?.type === 'planet' &&
              String(bodies.filter((b) => b.type === 'planet').indexOf(body) + 1).padStart(2, '0') +
                ' / '}
            {entry.category ?? entry.section}
          </div>
          <h1>{entry.title}</h1>
          {(entry.position || entry.date) && (
            <h3>{[entry.position, entry.date].filter(Boolean).join(' · ')}</h3>
          )}
          {(entry.organization || parent) && (
            <p className="organization">{entry.organization ?? entries[parent!.contentId].title}</p>
          )}
          {entry.status && <span className="status">{entry.status}</span>}
          <p className="summary">{entry.overview}</p>
          {!panel && entry.highlight && (
            <div className="highlight">
              <strong>{entry.highlight[0]}</strong>
              <span>{entry.highlight[1]}</span>
            </div>
          )}
          {entry.tags && (
            <div className="tags">
              {entry.tags.map((tag) => (
                <span key={tag}>{tag}</span>
              ))}
            </div>
          )}
          {panel && (
            <div className="actions">
              <button className="action" onClick={() => go(study(entry.id))}>
                {parent
                  ? 'View case study'
                  : 'Explore ' +
                    (entry.section === 'Professional Experience' ? 'experience' : 'details')}{' '}
                <ArrowUpRight />
              </button>
              {registry[entry.id] && (
                <button className="demoLink" onClick={() => go(interactive(entry.id))}>
                  Illustrative demo <ArrowUpRight />
                </button>
              )}
            </div>
          )}
        </div>
        {!!entry.figures?.length &&
          (panel ? (
            <img className="panelFigure" src={entry.figures[0].src} alt={entry.figures[0].alt} />
          ) : (
            <ProjectGallery key={entry.id} items={entry.figures} title={entry.title} />
          ))}
      </div>
      {children.length > 0 && (
        <>
          <h2>Projects</h2>
          {children.map((child) => (
            <button
              key={child.id}
              className="row"
              onClick={() => go(panel ? focus(child.id) : study(child.contentId))}
            >
              {entries[child.contentId].title}
              <ChevronRight />
            </button>
          ))}
        </>
      )}
      {panel && children.some((c) => registry[c.contentId]?.station) && (
        <>
          <h2>Research stations</h2>
          {children.map(
            (c) =>
              registry[c.contentId]?.station && (
                <button
                  className="row dockLink"
                  key={c.id}
                  onClick={() => go((instant ? interactive : station)(c.contentId))}
                >
                  {registry[c.contentId].station}
                  <Orbit />
                </button>
              ),
          )}
        </>
      )}
      {entry.section === 'About Me' && (
        <>
          <h2>Contact</h2>
          <div className="profileLinks">
            <Contact />
          </div>
        </>
      )}
      {entry.section === 'Education' && (
        <>
          <h2>Technical skills</h2>
          <p>{profile.tools.join(' · ')}</p>
        </>
      )}
      {!panel && !entry.figures?.length && !entry.images?.length && parent && (
        <Thumbnail entry={entry} />
      )}
      {Object.entries(sections).map(([key, title]) => {
        const value = entry[key as keyof typeof sections]
        return (
          value && (
            <details
              key={key}
              open={
                entry.figures?.length
                  ? !panel && ['contributions', 'results', 'validation'].includes(key)
                  : key === 'problem'
              }
            >
              <summary>{title}</summary>
              <p>{value}</p>
            </details>
          )
        )
      })}
      {entry.tools?.length ? (
        <>
          <h2>Software and tools</h2>
          <p>{entry.tools.join(' · ')}</p>
        </>
      ) : null}
      <Media entry={entry} />
      {entry.documents?.map((doc) => (
        <a key={doc.url} href={doc.url} className="row">
          {doc.title}
          <FileText />
        </a>
      ))}
      {entry.github && (
        <a className="row" href={entry.github}>
          GitHub repository
          <ArrowUpRight />
        </a>
      )}
      {related.length > 0 && (
        <>
          <h2>Related projects</h2>
          {related.map((item) => (
            <button className="row" key={item.id} onClick={() => go(study(item.id))}>
              {item.title}
              <ChevronRight />
            </button>
          ))}
        </>
      )}
      {parent && (
        <button
          className="textlink"
          onClick={() => go(panel ? focus(parent.id) : study(parent.contentId))}
        >
          <ArrowLeft />
          {parent.name}
        </button>
      )}
    </article>
  )
}

export function Panel({ body, instant }: { body: Body; instant: boolean }) {
  return (
    <aside className="panel" aria-label="Body information" key={body.id}>
      <div className="panelnav">
        <button onClick={back}>
          <ArrowLeft /> Back
        </button>
        <button aria-label="Close panel" onClick={() => go(system)}>
          Return to system <X />
        </button>
      </div>
      <Details entry={entries[body.contentId]} panel instant={instant} />
    </aside>
  )
}

export function CaseStudy({ entry, webgl }: { entry: Entry; webgl: boolean }) {
  const body = bodyFor(entry.id)
  return (
    <main className={'page case ' + (registry[entry.id] ? 'hasLab' : '')}>
      <div className="panelnav">
        <button onClick={back}>
          <ArrowLeft /> Back
        </button>
        {webgl && body ? (
          <button onClick={() => go(focus(body.id))}>
            <Orbit /> Locate in system
          </button>
        ) : (
          <button onClick={() => go(portfolio + '/projects')}>All projects</button>
        )}
      </div>
      {registry[entry.id] ? (
        <>
          <ProjectModes entry={entry} />
          <LabView
            entry={entry}
            webgl={webgl}
            key={location.hash}
            overview={<Details entry={entry} />}
          />
        </>
      ) : (
        <Details entry={entry} />
      )}
    </main>
  )
}
