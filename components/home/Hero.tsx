import { site, hero } from '@/content/home'

// data-a and data-b: the scroll positions (in screens) where the story shows and hides this text. Plain page: ignored.
export default function Hero() {
  return (
    <section className="hero" id="hero" aria-labelledby="hero-name">
      <h1 id="hero-name" className="copy" data-a="-1" data-b=".5" aria-label={site.name}>
        {hero.name.map((w, k) => <span key={w} className={['a', 'b', 'c'][k]} aria-hidden="true">{w}</span>)}
      </h1>
      <div className="copy role" data-a="-1" data-b=".5">
        <p>{hero.subtitle}</p>
        <a className="btn" href={site.cv.href} download>{site.cv.label}</a>
      </div>
    </section>
  )
}
