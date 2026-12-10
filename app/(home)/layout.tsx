import { preload } from 'react-dom'
import './fonts.css'
import './home.css'

// The public pages' look: the home page, the project pages and the 404.
export default function HomeLayout({ children }: { children: React.ReactNode }) {
  // the upright faces are on every page; the italic one loads when it is first used
  for (const f of ['grenze', 'grenze-gotisch']) preload(`/fonts/${f}.woff2`, { as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' })
  return <div className="home">{children}</div>
}
