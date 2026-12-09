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
          document.getElementById('loader')?.remove()
        })
    }, 0)
    return () => {
      gone = true
      clearTimeout(id)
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
