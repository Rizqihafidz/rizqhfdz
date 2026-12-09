import { skills } from '@/content/home'

export default function Skills() {
  return (
    <section className="side" id="skills" aria-labelledby="skills-title">
      <h2 id="skills-title">{skills.title}</h2>
      <ul className="list">
        {skills.groups.map((g) => (
          <li key={g.name}><b>{g.name}</b> {g.items}</li>
        ))}
      </ul>
      <h3>{skills.educationTitle}</h3>
      <ul className="list">
        {skills.education.map((e) => (
          <li key={e.name}><b>{e.name}</b><br />{e.detail}</li>
        ))}
      </ul>
    </section>
  )
}
