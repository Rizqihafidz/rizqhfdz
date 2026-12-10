import { grenze, gotisch } from '@/app/fonts'
import './home.css'

// The public pages' look: the home page, the project pages and the 404.
export default function HomeLayout({ children }: { children: React.ReactNode }) {
  return <div className={`home ${grenze.variable} ${gotisch.variable}`}>{children}</div>
}
