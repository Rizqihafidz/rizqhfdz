import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { site } from '@/content/home'
import { projects, projectBySlug } from '@/content/projects'
import Gallery from '@/components/home/Gallery'

interface PageProps {
  params: Promise<{ slug: string }>
}

/** "What I did" shows this many highlights, in the order of the file */
const POINTS = 3

// every project page is built ahead; any other slug renders the 404 through notFound() below
// (not dynamicParams = false: in the standalone server that logs a NoFallbackError for each unknown slug)
export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const p = projectBySlug((await params).slug)
  if (!p) return { title: 'Project Not Found' }
  const image = p.shots[0] ? { url: p.shots[0].src, width: p.shots[0].width, height: p.shots[0].height, alt: `${p.title}, the main screen` } : site.share
  return {
    title: p.title,
    description: p.summary,
    openGraph: { title: p.title, description: p.summary, siteName: site.mark, locale: 'en_US', type: 'article', images: [image] },
  }
}

// One project, lean: what it is, the facts, the links, a cover, what it is about, what I did, the screenshots, the tools, and the next project.
export default async function ProjectPage({ params }: PageProps) {
  const { slug } = await params
  const p = projectBySlug(slug)
  if (!p) notFound()

  // the next project in the same order as the "All projects" page, round to the first after the last
  const order = [...projects].sort((a, b) => b.added.localeCompare(a.added))
  const next = order.length > 1 ? order[(order.findIndex((o) => o.slug === slug) + 1) % order.length] : null

  const facts = [['Year', p.year], ['Role', p.role], ['Status', p.status]].filter(([, v]) => v)
  const points = p.highlights.slice(0, POINTS)
  const links = [...p.links].sort((a, b) => Number(b.primary) - Number(a.primary))
  const cover = p.shots[0]

  return (
    <article className="pp-one" aria-labelledby="p-title">
      <header className="phead">
        <Link className="back" href="/projects">← All projects</Link>
        {p.category && <p className="kicker">{p.category}</p>}
        <h1 id="p-title">{p.title}</h1>
        <p className="lede">{p.summary}</p>
        {facts.length > 0 && (
          <dl className="facts">
            {facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
          </dl>
        )}
        {links.length > 0 && (
          <ul className="links">
            {links.map((l) => (
              <li key={l.url + l.label}>
                <a className={l.primary ? 'btn' : 'btn ghost'} href={l.url} target="_blank" rel="noopener noreferrer">{l.label}</a>
              </li>
            ))}
          </ul>
        )}
      </header>

      {cover && <figure className="pcover"><img src={cover.src} width={cover.width} height={cover.height} alt={`${p.title}, the main screen`} /></figure>}

      {(p.about.length > 0 || points.length > 0) && (
        <div className="sheet">
          {p.about.length > 0 && (
            <section aria-labelledby="p-what">
              <h2 id="p-what">What it is</h2>
              {p.about.map((t, i) => <p key={i}>{t}</p>)}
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

      {p.shots.length > 0 && (
        <section className="gallery" aria-labelledby="p-shots">
          <h2 id="p-shots">Screenshots</h2>
          <Gallery shots={p.shots} title={p.title} />
        </section>
      )}

      {p.tools.length > 0 && (
        <section className="built" aria-labelledby="p-tools">
          <h2 id="p-tools">Built with</h2>
          <ul className="chips">{p.tools.map((t) => <li key={t}>{t}</li>)}</ul>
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
