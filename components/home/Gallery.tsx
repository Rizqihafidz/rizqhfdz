'use client'

import { useRef, useState } from 'react'

export interface Shot {
  src: string
  caption: string
  width?: number
  height?: number
}

// A project's screenshots. A click opens one at full size in a <dialog> (Escape and the backdrop close it).
// Without JavaScript the thumbnails still show, with their captions.
export default function Gallery({ shots, title }: { shots: Shot[]; title: string }) {
  const view = useRef<HTMLDialogElement>(null)
  const [at, setAt] = useState(0)
  const open = (i: number) => { setAt(i); view.current?.showModal() }
  const step = (d: number) => setAt((i) => (i + d + shots.length) % shots.length)
  const shot = shots[at]

  return (
    <>
      <ul className="shots">
        {shots.map((s, i) => (
          <li key={i}>
            <figure>
              <button type="button" onClick={() => open(i)} aria-label={`Show full size: ${s.caption || `${title}, picture ${i + 1}`}`}>
                <img src={s.src} width={s.width} height={s.height} alt="" loading="lazy" decoding="async" />
              </button>
              {s.caption && <figcaption>{s.caption}</figcaption>}
            </figure>
          </li>
        ))}
      </ul>
      <dialog
        className="view"
        ref={view}
        aria-label={`${title}: screenshots`}
        onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close() }}
        onKeyDown={(e) => { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1) }}
      >
        {shot && <img src={shot.src} alt={shot.caption || `${title}, picture ${at + 1}`} />}
        <div className="row">
          <p>{shot?.caption} <small>({at + 1} of {shots.length})</small></p>
          {shots.length > 1 && <>
            <button type="button" onClick={() => step(-1)} aria-label="Previous picture">←</button>
            <button type="button" onClick={() => step(1)} aria-label="Next picture">→</button>
          </>}
          <button type="button" onClick={() => view.current?.close()}>Close</button>
        </div>
      </dialog>
    </>
  )
}
