'use client'

import { useEffect } from 'react'
import Link from 'next/link'

// When a project page fails to render (the pages are built ahead, so this is a last resort).
export default function ProjectsError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error('Projects page error:', error)
  }, [error])

  return (
    <div className="pp-wait">
      <h1>The page would not open</h1>
      <p>Something went wrong while loading it. Please try again.</p>
      <div className="acts">
        <button type="button" className="btn" onClick={reset}>Try again</button>
        <Link className="btn" href="/">Back to the home page</Link>
      </div>
    </div>
  )
}
