'use client'

import { useEffect, useState } from 'react'

// The time where the owner is. Without JavaScript the sentence simply ends after the place.
export function Clock({ zone }: { zone: string }) {
  const [time, setTime] = useState('')
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: zone })
    const tick = () => setTime(fmt.format(new Date()))
    tick()
    const id = setInterval(tick, 15000)
    return () => clearInterval(id)
  }, [zone])
  return time ? <> It’s <time>{time}</time> here.</> : null
}

async function toClipboard(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // older or embedded browsers
    const t = document.createElement('textarea')
    t.value = text
    t.style.cssText = 'position:fixed;opacity:0'
    document.body.append(t)
    t.select()
    const ok = document.execCommand('copy')
    t.remove()
    return ok
  }
}

export function CopyButton({ text, label, aria }: { text: string; label: string; aria?: string }) {
  const [shown, setShown] = useState(label)
  useEffect(() => {
    if (shown === label) return
    const id = setTimeout(() => setShown(label), 1800)
    return () => clearTimeout(id)
  }, [shown, label])
  return (
    <button type="button" className="copybtn" aria-label={aria} onClick={async () => setShown((await toClipboard(text)) ? 'Copied' : text)}>
      {shown}
    </button>
  )
}
