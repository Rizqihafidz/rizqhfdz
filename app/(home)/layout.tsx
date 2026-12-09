import { Grenze, Grenze_Gotisch } from 'next/font/google'
import './home.css'

// The public pages' look: the home page and the project pages. The admin and the login keep their own.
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
