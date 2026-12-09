import { jobs, type Stroke } from '@/content/home'
import Emblem from './Emblem'

function Sketch({ strokes }: { strokes: Stroke[] }) {
  return (
    <svg className="sketch" viewBox="0 0 340 360" aria-hidden="true">
      {strokes.map((s, k) => <path key={k} d={s.d} className={s.fill ? 'w' : undefined} />)}
    </svg>
  )
}

// One spread of the spellbook per job: the sketch on the left page, the text on the right.
export default function Experience() {
  return (
    <section className="book" id="experience" aria-labelledby="experience-title">
      <h2 id="experience-title" className="sr">Work experience</h2>
      {jobs.map((j, n) => (
        <article className="spread" key={j.title}>
          <div className="page left">
            <Sketch strokes={j.sketch} />
            <span className="folio">{n * 2 + 2}</span>
          </div>
          <div className="page right">
            <h3>{j.title}</h3>
            <div className="who">
              {j.logo === 'seal' ? <Emblem className="logo seal" />
                : j.logo ? <img className="logo" src={j.logo} alt={`${j.company} logo`} />
                  : <span className="logo empty" aria-hidden="true">Logo</span>}
              <p><b>{j.company}</b><br />{j.what}<br /><i>{j.when}</i></p>
            </div>
            <ul>
              {j.points.map((p) => <li key={p}>{p}</li>)}
            </ul>
            <span className="folio">{n * 2 + 3}</span>
          </div>
        </article>
      ))}
    </section>
  )
}
