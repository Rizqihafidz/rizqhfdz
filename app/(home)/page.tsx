import type { Metadata } from 'next'
import { prisma } from '@/lib/prisma'
import { site, hero } from '@/content/home'
import { projectImageSrc } from '@/lib/project-images'
import Header from '@/components/home/Header'
import Hero from '@/components/home/Hero'
import About from '@/components/home/About'
import Experience from '@/components/home/Experience'
import Skills from '@/components/home/Skills'
import Services from '@/components/home/Services'
import Projects, { type RingProject } from '@/components/home/Projects'
import Contact from '@/components/home/Contact'
import Footer from '@/components/home/Footer'
import Loader from '@/components/home/Loader'
import Stage from '@/components/home/Stage'

export const dynamic = 'force-dynamic'

// The share card and description come from the root layout; this page adds its address and the facts search engines read about the person
export const metadata: Metadata = {
  title: { absolute: `${site.name} | ${site.role}` },
  description: hero.subtitle,
  keywords: [site.name, site.mark, site.role],
  alternates: { canonical: '/' },
}

const person = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: site.name,
  alternateName: site.mark,
  jobTitle: site.role,
  url: site.url,
  address: { '@type': 'PostalAddress', addressLocality: site.address.locality, addressCountry: site.address.country },
  sameAs: [...site.social.map((l) => l.href), site.itch],
}

// The projects switched on for the home page in the admin. The page still renders if the database is down.
async function ringProjects(): Promise<RingProject[]> {
  try {
    const rows = await prisma.project.findMany({
      where: { showOnHome: true },
      orderBy: [{ homeOrder: 'asc' }, { createdAt: 'desc' }],
      select: { slug: true, title: true, shortDescription: true, cardImage: true, techStack: true, updatedAt: true },
    })
    // pictures as addresses, not as data inside the page
    return rows.map(({ updatedAt, ...p }) => ({ ...p, cardImage: projectImageSrc(p.cardImage, p.slug, 'card', updatedAt) }))
  } catch (error) {
    console.error('Home page: could not load projects', error)
    return []
  }
}

export default async function HomePage() {
  const ring = await ringProjects()
  const stage = ring.map((p) => ({ title: p.title, tools: p.techStack.slice(0, 3).join(', '), image: p.cardImage }))
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, '\\u003c') }} />
      <Loader />
      <Stage projects={stage} />
      <Header />
      <main>
        <Hero />
        <About />
        <Experience />
        <Skills />
        <Services />
        <Projects items={ring} />
        <Contact />
      </main>
      {/* the length of the scroll story, there from the first paint so the browser can restore the scroll position. Without the scene it has no height */}
      <div id="track" aria-hidden="true" />
      <Footer />
    </>
  )
}
