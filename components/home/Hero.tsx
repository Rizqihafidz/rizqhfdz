import { site, hero } from '@/content/home'

export default function Hero() {
  return (
    <section className="hero" id="hero" aria-labelledby="hero-name">
      <h1 id="hero-name" aria-label={site.name}>
        {hero.name.map((w) => <span key={w} aria-hidden="true">{w}</span>)}
      </h1>
      <div className="sub">
        <p>{hero.subtitle}</p>
        <a className="btn" href={site.cv.href}>{site.cv.label}</a>
      </div>
    </section>
  )
}
