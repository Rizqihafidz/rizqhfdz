import { site, sections } from '@/content/home'
import Emblem from './Emblem'
import { Clock, CopyButton } from './FooterParts'

// The book's back cover: who, where, every section and every link.
export default function Footer() {
  return (
    <footer className="foot">
      <div className="cover">
        <Emblem className="mark-big" />
        <div className="me">
          <a className="name" href="#hero">{site.mark}</a>
          <p>{site.name}<br />{site.place}.<Clock zone={site.timeZone} /></p>
          <a className="mail" href={`mailto:${site.email}`}>{site.email}</a>
          <CopyButton text={site.email} label="Copy email" />
        </div>
        <nav aria-labelledby="foot-explore">
          <h2 id="foot-explore">Explore</h2>
          <ul className="cols">
            {sections.map((s) => <li key={s.id}><a href={`#${s.id}`}>{s.label}</a></li>)}
          </ul>
        </nav>
        <div>
          <h2>Elsewhere</h2>
          <ul className="cols">
            {site.social.map((l) => (
              <li key={l.label}><a href={l.href} target="_blank" rel="noopener noreferrer">{l.label}</a></li>
            ))}
            <li><a href={site.itch} target="_blank" rel="noopener noreferrer">itch.io</a></li>
            <li><CopyButton text={site.discord} label={`Discord: ${site.discord}`} aria={`Discord: copy my username, ${site.discord}`} /></li>
            <li><a href={site.cv.href}>{site.cv.long}</a></li>
            <li><a href={site.cvId.href} hrefLang="id">{site.cvId.long}</a></li>
          </ul>
        </div>
        <p className="end">
          <span>© {new Date().getFullYear()} {site.name}</span>
          <a href="#hero">Back to the top</a>
        </p>
      </div>
    </footer>
  )
}
