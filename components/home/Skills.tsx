import { skills } from '@/content/home'

export default function Skills() {
  return (
    <section className="side copy veil" id="skills" data-a="10.2" data-b="11.4" style={{ '--v': '#04161f' } as React.CSSProperties} aria-labelledby="skills-title">
      <h2 id="skills-title">{skills.title}</h2>
      <ul className="list">
        {skills.groups.map((g) => (
          <li key={g.name}><b>{g.name}</b> {g.items}</li>
        ))}
      </ul>
      <div className="two">
        <h3>{skills.educationTitle}</h3>
        <ul className="list">
          {skills.education.map((e) => (
            <li key={e.name}><b>{e.name}</b><br />{e.detail}</li>
          ))}
        </ul>
      </div>
    </section>
  )
}
