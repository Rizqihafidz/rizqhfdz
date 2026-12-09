import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { site, hero } from '@/content/home'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  // only the admin and the login use Inter; not preloaded, so the public pages do not download it
  preload: false,
})

// The whole site's defaults. The share image and the icons are the files next to this one (opengraph-image.jpg, icon.png, apple-icon.png).
export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} | ${site.role}`,
    template: '%s | Rizqi M.H.',
  },
  description: hero.subtitle,
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  openGraph: {
    title: `${site.name} | ${site.role}`,
    description: hero.subtitle,
    siteName: site.mark,
    locale: 'en_US',
    type: 'website',
  },
  twitter: { card: 'summary_large_image' },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${inter.variable} dark`}>
      <body className="bg-background-dark text-white min-h-screen font-display">
        {children}
      </body>
    </html>
  )
}

