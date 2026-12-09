import type { Metadata } from 'next'
import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { site } from '@/content/home'
import { projectImageSrc } from '@/lib/project-images'

const description = 'Browse through all of my projects — game development, web development, and more.'

export const metadata: Metadata = {
  title: 'All Projects',
  description,
  // its own title on shared links; the image and site name stay the site's
  openGraph: { title: 'All Projects | Rizqi M.H.', description, siteName: site.mark, locale: 'en_US', type: 'website', images: [site.share] },
}

export const dynamic = 'force-dynamic'

// Every project as a card, newest first. The whole card links to the project.
export default async function AllProjectsPage() {
  const projects = await prisma.project.findMany({
    select: { slug: true, title: true, shortDescription: true, cardImage: true, techStack: true, badge: true, updatedAt: true },
    orderBy: { createdAt: 'desc' },
  })

  return (
    <section className="pp-all" aria-labelledby="all-title">
      <Link className="back" href="/#projects">← Back to the home page</Link>
      <h1 id="all-title">All projects</h1>
      <p className="lede">Everything I have built, newest first.</p>
      {projects.length > 0 ? (
        <ul className="cards">
          {projects.map((p) => (
            <li key={p.slug}>
              <article className="card">
                {p.cardImage && <img src={projectImageSrc(p.cardImage, p.slug, 'card', p.updatedAt)} alt="" loading="lazy" decoding="async" />}
                {p.badge && <p className="kicker">{p.badge}</p>}
                <h2><Link href={`/projects/${p.slug}`}>{p.title}</Link></h2>
                <p>{p.shortDescription}</p>
                {p.techStack.length > 0 && <p className="tech">{p.techStack.slice(0, 4).join(', ')}</p>}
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
