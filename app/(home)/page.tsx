import type { Metadata } from 'next'
import { site, hero, projects as text } from '@/content/home'
import { projectBySlug } from '@/content/projects'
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

// The share card and description come from the root layout; this page adds its address and the facts search engines read about the person
export const metadata: Metadata = {
  title: { absolute: `${site.name} | ${site.role}` },
  description: hero.description,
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

// The ring's projects, in the order content/home.ts lists them
function ringProjects(): RingProject[] {
  return text.ring.flatMap((slug) => {
    const p = projectBySlug(slug)
    return p ? [{ slug: p.slug, title: p.title, shortDescription: p.summary, cardImage: p.shots[0]?.src ?? '', techStack: p.tools }] : []
  })
}

export default function HomePage() {
  const ring = ringProjects()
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
