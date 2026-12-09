import type { MetadataRoute } from 'next'
import { prisma } from '@/lib/prisma'
import { site } from '@/content/home'

// Built on each request, because the project list lives in the database (not reachable during the Docker build)
export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  let projects: { slug: string; updatedAt: Date }[] = []
  try {
    projects = await prisma.project.findMany({ select: { slug: true, updatedAt: true }, orderBy: { createdAt: 'desc' } })
  } catch (error) {
    console.error('Sitemap: could not load projects', error)
  }
  return [
    { url: site.url, changeFrequency: 'monthly', priority: 1 },
    { url: `${site.url}/projects`, changeFrequency: 'monthly', priority: 0.8 },
    ...projects.map((p) => ({ url: `${site.url}/projects/${p.slug}`, lastModified: p.updatedAt, priority: 0.6 })),
  ]
}
