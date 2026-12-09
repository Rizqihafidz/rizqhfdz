import { services } from '@/content/home'

export default function Services() {
  return (
    <section className="side copy veil" id="services" data-a="12" data-b="13.3" style={{ '--v': '#1a1846' } as React.CSSProperties} aria-labelledby="services-title">
      <h2 id="services-title">{services.title}</h2>
      <ul className="points">
        {services.items.map((it) => (
          <li key={it.title}><b>{it.title}</b>{it.text}</li>
        ))}
      </ul>
    </section>
  )
}
