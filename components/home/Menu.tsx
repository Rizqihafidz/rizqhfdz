'use client'

import { useEffect, useRef } from 'react'

// A <details> element, so the menu opens and closes without JavaScript too.
// With JavaScript it also closes on a link, on Escape, and on a click outside.
export default function Menu({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const close = (focus: boolean) => {
      if (!el.open) return
      el.open = false
      if (focus) el.querySelector('summary')?.focus()
    }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(true) }
    const onDown = (e: PointerEvent) => { if (!el.contains(e.target as Node)) close(false) }
    const onClick = (e: MouseEvent) => { if ((e.target as Element).closest('a')) close(false) }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onDown, true)
    el.addEventListener('click', onClick)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onDown, true)
      el.removeEventListener('click', onClick)
    }
  }, [])

  return (
    <details className="menu" ref={ref}>
      <summary>
        <span className="flip"><span>Menu</span><span aria-hidden="true">Close</span></span>
      </summary>
      <nav aria-label="Main">{children}</nav>
    </details>
  )
}
