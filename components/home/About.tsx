import { about } from '@/content/home'

export default function About() {
  return (
    <section className="side copy veil" id="about" data-a="1.15" data-b="2" style={{ '--v': '#2a1440' } as React.CSSProperties} aria-labelledby="about-title">
      <h2 id="about-title">{about.title}</h2>
      <ul className="points">
        {about.items.map((it) => (
          <li key={it.title}><b>{it.title}</b>{it.text}</li>
        ))}
      </ul>
    </section>
  )
}
