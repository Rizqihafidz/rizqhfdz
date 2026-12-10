import type { Metadata } from 'next'
import Link from 'next/link'
import { site } from '@/content/home'
import { projects } from '@/content/projects'

const description = 'Browse through all of my projects — game development, web development, and more.'

export const metadata: Metadata = {
  title: 'All Projects',
  description,
  // its own title on shared links; the image and site name stay the site's
  openGraph: { title: 'All Projects | Rizqi M.H.', description, siteName: site.mark, locale: 'en_US', type: 'website', images: [site.share] },
}

// Every project as a card, newest first. The whole card links to the project.
export default function AllProjectsPage() {
  const list = [...projects].sort((a, b) => b.added.localeCompare(a.added))
  return (
    <section className="pp-all" aria-labelledby="all-title">
      <Link className="back" href="/#projects">← Back to the home page</Link>
      <h1 id="all-title">All projects</h1>
      <p className="lede">Everything I have built, newest first.</p>
      {list.length > 0 ? (
        <ul className="cards">
          {list.map((p) => (
            <li key={p.slug}>
              <article className="card">
                {p.shots[0] && <img src={p.shots[0].src} width={p.shots[0].width} height={p.shots[0].height} alt="" loading="lazy" decoding="async" />}
                {p.category && <p className="kicker">{p.category}</p>}
                <h2><Link href={`/projects/${p.slug}`}>{p.title}</Link></h2>
                <p>{p.summary}</p>
                {p.tools.length > 0 && <p className="tech">{p.tools.slice(0, 4).join(', ')}</p>}
              </article>
            </li>
          ))}
        </ul>
      ) : (
        <p className="empty">No projects yet.</p>
      )}
    </section>
  )
}
