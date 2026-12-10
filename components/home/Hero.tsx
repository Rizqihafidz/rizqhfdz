import { site, hero } from '@/content/home'

// data-a and data-b: the scroll positions (in screens) where the story shows and hides this text. Plain page: ignored.
// The heading starts with the name and role in small type, so the page still says whose it is; the headline is the big text.
export default function Hero() {
  return (
    <section className="hero" id="hero" aria-labelledby="hero-title">
      <h1 id="hero-title" className="copy" data-a="-1" data-b=".5">
        <span className="byline">{site.name} · {site.role} </span>
        {hero.headline.map((w, k) => <span key={w} className={['a', 'b', 'c', 'd'][k]}>{w}{k < hero.headline.length - 1 ? ' ' : ''}</span>)}
      </h1>
      <div className="copy role" data-a="-1" data-b=".5">
        <a className="btn" href={site.cv.href} download>{site.cv.label}</a>
      </div>
    </section>
  )
}
