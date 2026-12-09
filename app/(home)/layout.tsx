import { Grenze, Grenze_Gotisch } from 'next/font/google'
import './home.css'

// The home page has its own look, so it does not use the site's navigation and footer.
const grenze = Grenze({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-grenze',
})
const gotisch = Grenze_Gotisch({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-gotisch',
})

export default function HomeLayout({ children }: { children: React.ReactNode }) {
  return <div className={`home ${grenze.variable} ${gotisch.variable}`}>{children}</div>
}
