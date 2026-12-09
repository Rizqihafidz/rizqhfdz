import type { MetadataRoute } from 'next'
import { site } from '@/content/home'

// Search engines may read the public pages; the admin, the login and the API stay out of results.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/login', '/api/'] },
    sitemap: `${site.url}/sitemap.xml`,
  }
}
