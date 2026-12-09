import { grenze, gotisch } from '@/app/fonts'
import './home.css'

// The public pages' look: the home page and the project pages. The admin and the login keep their own.
export default function HomeLayout({ children }: { children: React.ReactNode }) {
  return <div className={`home ${grenze.variable} ${gotisch.variable}`}>{children}</div>
}
