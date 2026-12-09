import Link from 'next/link'
import { projects } from '@/content/home'

export interface RingProject {
  slug: string
  title: string
  shortDescription: string
  cardImage: string
  techStack: string[]
}

// The projects switched on in the admin. In the 3D scene they become the ring of cards.
export default function Projects({ items }: { items: RingProject[] }) {
  return (
    <section className="projects" id="projects" aria-labelledby="projects-title">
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
      <Link className="btn" href={projects.allHref}>{projects.allLabel}</Link>
    </section>
  )
}
