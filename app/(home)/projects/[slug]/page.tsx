import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { site } from '@/content/home'
import { sanitizeHtmlServer } from '@/lib/sanitize-server'
import { projectImageSrc } from '@/lib/project-images'
import Gallery from '@/components/home/Gallery'

interface PageProps {
  params: Promise<{ slug: string }>
}

export const dynamic = 'force-dynamic'

/** "What I did" shows this many highlights, in the order set in the admin */
const POINTS = 3

export async function generateStaticParams() {
  try {
    const projects = await prisma.project.findMany({ select: { slug: true } })
    return projects.map((p) => ({ slug: p.slug }))
  } catch {
    // During the Docker build the database is not available; pages are made on request instead
    return []
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const p = await prisma.project.findUnique({ where: { slug }, select: { title: true, shortDescription: true, heroImage: true, updatedAt: true } })
  if (!p) return { title: 'Project Not Found' }
  return {
    title: p.title,
    description: p.shortDescription,
    openGraph: { title: p.title, description: p.shortDescription, siteName: site.mark, locale: 'en_US', type: 'article', images: p.heroImage ? [projectImageSrc(p.heroImage, slug, 'hero', p.updatedAt)] : [site.share] },
  }
}

// One project, lean: what it is, the facts, the links, a cover, what it is about, what I did, the screenshots, the tools, and the next project.
export default async function ProjectPage({ params }: PageProps) {
  const { slug } = await params
  const p = await prisma.project.findUnique({
    where: { slug },
    include: {
      gallery: { orderBy: [{ order: 'asc' }, { id: 'asc' }], select: { src: true, caption: true } }, // the same order as /img/p/<slug>/g<n>
      links: { orderBy: [{ isPrimary: 'desc' }, { order: 'asc' }], select: { label: true, url: true, isPrimary: true } },
    },
  })
  if (!p) notFound()

  // the next project in the same order as the "All projects" page, round to the first after the last
  const order = await prisma.project.findMany({ select: { slug: true, title: true }, orderBy: { createdAt: 'desc' } })
  const next = order.length > 1 ? order[(order.findIndex((o) => o.slug === slug) + 1) % order.length] : null

  const facts = [['Year', p.metaYear], ['Role', p.metaRole], ['Status', p.metaStatus]].filter(([, v]) => v)
  const points = p.highlights.slice(0, POINTS)
  const cover = projectImageSrc(p.heroImage, slug, 'hero', p.updatedAt)
  const shots = p.gallery.map((g, i) => ({ src: projectImageSrc(g.src, slug, `g${i}`, p.updatedAt), caption: g.caption }))

  return (
    <article className="pp-one" aria-labelledby="p-title">
      <header className="phead">
        <Link className="back" href="/projects">← All projects</Link>
        {p.badge && <p className="kicker">{p.badge}</p>}
        <h1 id="p-title">{p.title}</h1>
        <p className="lede">{p.shortDescription}</p>
        {facts.length > 0 && (
          <dl className="facts">
            {facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
          </dl>
        )}
        {p.links.length > 0 && (
          <ul className="links">
            {p.links.map((l) => (
              <li key={l.url + l.label}>
                <a className={l.isPrimary ? 'btn' : 'btn ghost'} href={l.url} target="_blank" rel="noopener noreferrer">{l.label}</a>
              </li>
            ))}
          </ul>
        )}
      </header>

      {cover && <figure className="pcover"><img src={cover} alt={`${p.title}, the main screen`} /></figure>}

      {(p.fullDescription.length > 0 || points.length > 0) && (
        <div className="sheet">
          {p.fullDescription.length > 0 && (
            <section aria-labelledby="p-what">
              <h2 id="p-what">What it is</h2>
              {/* written in the admin's rich-text editor, so it is HTML: cleaned on the server before it is shown */}
              {p.fullDescription.map((t, i) => <div className="rich" key={i} dangerouslySetInnerHTML={{ __html: sanitizeHtmlServer(t) }} />)}
            </section>
          )}
          {points.length > 0 && (
            <section aria-labelledby="p-did">
              <h2 id="p-did">What I did</h2>
              <ul className="did">{points.map((t, i) => <li key={i}>{t}</li>)}</ul>
            </section>
          )}
        </div>
      )}

      {shots.length > 0 && (
        <section className="gallery" aria-labelledby="p-shots">
          <h2 id="p-shots">Screenshots</h2>
          <Gallery shots={shots} title={p.title} />
        </section>
      )}

      {p.techStack.length > 0 && (
        <section className="built" aria-labelledby="p-tools">
          <h2 id="p-tools">Built with</h2>
          <ul className="chips">{p.techStack.map((t) => <li key={t}>{t}</li>)}</ul>
        </section>
      )}

      {next && next.slug !== slug && (
        <Link className="next" href={`/projects/${next.slug}`}>
          <span>Next project</span>
          <b>{next.title} →</b>
        </Link>
      )}
    </article>
  )
}
