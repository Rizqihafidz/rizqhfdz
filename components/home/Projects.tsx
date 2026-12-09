import Link from 'next/link'
import { projects } from '@/content/home'

export interface RingProject {
  slug: string
  title: string
  shortDescription: string
  cardImage: string
  techStack: string[]
}

// The projects switched on in the admin. Plain page: a grid of cards.
// In the 3D scene they become the ring; #plist then shows the text of the card in front, and #bar its controls.
export default function Projects({ items }: { items: RingProject[] }) {
  return (
    <section className="projects copy" id="projects" data-a="15.5" data-b="16.2" style={{ '--v': '#0d1640' } as React.CSSProperties} aria-labelledby="projects-title">
      <h2 id="projects-title">{projects.title.split(' ').map((w, k) => <span key={k}>{k ? ' ' : ''}{w}</span>)}</h2>
      {items.length > 0 ? (
        <ul className="cards">
          {items.map((p) => (
            <li key={p.slug}>
              <article className="card">
                {p.cardImage && <img src={p.cardImage} alt="" loading="lazy" />}
                <h3><Link href={`/projects/${p.slug}`}>{p.title}</Link></h3>
                <p>{p.shortDescription}</p>
                {p.techStack.length > 0 && <p className="tech">{p.techStack.slice(0, 4).join(', ')}</p>}
              </article>
            </li>
          ))}
        </ul>
      ) : (
        <p className="empty">{projects.empty}</p>
      )}
      <Link className="btn all" href={projects.allHref}>{projects.allLabel}</Link>
      <div id="plist">
        {items.map((p) => (
          <article className="veil" key={p.slug}>
            <h3>{p.title}</h3>
            <p>{p.shortDescription}</p>
            <Link href={`/projects/${p.slug}`}>Read more</Link>
          </article>
        ))}
        <article className="veil">
          <h3>{projects.rest.title}</h3>
          <p>{projects.rest.text}</p>
          <Link href={projects.allHref}>{projects.allLabel}</Link>
        </article>
      </div>
      <div id="bar">
        <button type="button" id="prev" aria-label="Previous project">Back</button>
        <button type="button" id="stop" aria-label="Stop or start the spinning">Stop</button>
        <button type="button" id="next" aria-label="Next project">Next</button>
        <Link className="btn" href={projects.allHref}>{projects.allLabel}</Link>
      </div>
    </section>
  )
}
