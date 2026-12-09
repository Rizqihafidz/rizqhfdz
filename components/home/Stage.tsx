'use client'

import { useEffect } from 'react'
import { jobs, projects as text } from '@/content/home'

export interface StageProject {
  title: string
  tools: string
  image: string
}

// The 3D scene. It loads after the page's text, and only here. Leaving the page frees it.
export default function Stage({ projects }: { projects: StageProject[] }) {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>('.home')
    if (!root) return
    // .home belongs to the layout the project pages share, so a plain-page choice from an earlier visit can still be on it: every visit tries the scene again
    root.classList.remove('nogl')
    // the loader's 20-second way out. The inline script in Loader.tsx does this on a full page load, but React does not run it after a client-side return
    const skip = setTimeout(() => {
      const b = document.getElementById('lskip'), l = document.getElementById('loader')
      if (!b || !l || l.hidden || l.classList.contains('done')) return
      b.hidden = false
      b.onclick = () => { root.classList.add('nogl'); l.classList.add('done'); l.hidden = true }
    }, 20000)
    let gone = false
    let dispose: (() => void) | undefined
    // leaving stops a scene that is still loading, before it touches the next page
    const leave = new AbortController()
    // started a tick later, so React's development double mount starts only one scene
    const id = setTimeout(() => {
      import('./scene/engine.js')
        .then(({ start }) => start({ root, jobs, projects, rest: text.rest, signal: leave.signal }))
        .then((d) => { if (gone) d(); else dispose = d })
        .catch((error) => {
          if (gone) return
          // the scene could not start: show the plain page
          console.error('Home scene:', error)
          root.classList.remove('js')
          root.classList.add('nogl')
          // hidden, not removed: the loader belongs to React
          const loader = document.getElementById('loader')
          if (loader) { loader.classList.add('done'); loader.hidden = true }
        })
    }, 0)
    return () => {
      gone = true
      clearTimeout(id)
      clearTimeout(skip)
      leave.abort()
      dispose?.()
    }
  }, [projects])

  return (
    <>
      <canvas id="sky" aria-hidden="true" />
      <canvas id="stage" aria-hidden="true" />
      <div id="fade" />
      <p id="load" role="status" />
      <div id="drag" hidden aria-hidden="true" />
    </>
  )
}
