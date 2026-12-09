import Link from 'next/link'
import Header from '@/components/home/Header'
import Footer from '@/components/home/Footer'
import './projects/projects.css'

// Unknown public addresses and unknown projects, in the public pages' look (the (home) layout gives the fonts and colours).
export default function NotFound() {
  return (
    <>
      <span id="top" />
      <Header home={false} />
      <main className="pp">
        <div className="pp-wait">
          <p className="kicker">404</p>
          <h1>This page is not in the book</h1>
          <p>The address may be old, or mistyped.</p>
          <div className="acts">
            <Link className="btn" href="/">Back to the home page</Link>
            <Link className="btn" href="/projects">All projects</Link>
          </div>
        </div>
      </main>
      <Footer home={false} />
    </>
  )
}
