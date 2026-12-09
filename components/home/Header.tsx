import { site, sections } from '@/content/home'
import Menu from './Menu'

// "Rizqidev" on the left, the menu on the right, on every screen size.
// home: on the home page the links jump within the page; elsewhere they lead back to it.
export default function Header({ home = true }: { home?: boolean }) {
  const at = home ? '' : '/'
  return (
    <header className="bar">
      <a className="mark" href={home ? '#hero' : '/'}>{site.mark}</a>
      <Menu>
        <ul className="big">
          {sections.map((s) => (
            <li key={s.id}><a href={`${at}#${s.id}`}>{s.label}</a></li>
          ))}
        </ul>
        <a className="mail" href={`mailto:${site.email}`}>{site.email}</a>
        <ul className="row">
          {site.social.map((l) => (
            <li key={l.label}><a href={l.href} target="_blank" rel="noopener noreferrer">{l.label}</a></li>
          ))}
          <li><a href={site.cv.href} download>{site.cv.short}</a></li>
        </ul>
      </Menu>
    </header>
  )
}
