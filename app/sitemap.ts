import type { MetadataRoute } from 'next'
import { site } from '@/content/home'
import { projects } from '@/content/projects'

// Every public page: home, all projects, and each project from content/projects.ts.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: site.url, changeFrequency: 'monthly', priority: 1 },
    { url: `${site.url}/projects`, changeFrequency: 'monthly', priority: 0.8 },
    ...projects.map((p) => ({ url: `${site.url}/projects/${p.slug}`, lastModified: p.added, priority: 0.6 })),
  ]
}
