import { about } from '@/content/home'

export default function About() {
  return (
    <section className="side" id="about" aria-labelledby="about-title">
      <h2 id="about-title">{about.title}</h2>
      <ul className="points">
        {about.items.map((it) => (
          <li key={it.title}><b>{it.title}</b>{it.text}</li>
        ))}
      </ul>
    </section>
  )
}
