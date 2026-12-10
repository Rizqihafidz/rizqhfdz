import type { Metadata } from 'next'
import './base.css'
import { site, hero } from '@/content/home'

// The whole site's defaults. The share image and the icons are the files next to this one (opengraph-image.jpg, icon.png, apple-icon.png).
export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} | ${site.role}`,
    template: '%s | Rizqi M.H.',
  },
  description: hero.description,
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  openGraph: {
    title: `${site.name} | ${site.role}`,
    description: hero.description,
    siteName: site.mark,
    locale: 'en_US',
    type: 'website',
  },
  twitter: { card: 'summary_large_image' },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
