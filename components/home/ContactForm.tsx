'use client'

import { useEffect, useState } from 'react'

type State = { kind: 'idle' | 'sending' | 'sent' | 'error'; text: string }

// Sends to the existing contact route (name, email, message; rate limited on the server).
export default function ContactForm({ email }: { email: string }) {
  const [state, setState] = useState<State>({ kind: 'idle', text: '' })
  // Without JavaScript the form cannot send, so it stays switched off and the note points to email
  const [ready, setReady] = useState(false)
  useEffect(() => setReady(true), [])

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>
    setState({ kind: 'sending', text: 'Sending…' })
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: data.name, email: data.email, message: data.message }),
      })
      if (res.ok) {
        form.reset()
        setState({ kind: 'sent', text: 'Thank you. Your message is on its way, and I’ll reply soon.' })
      } else if (res.status === 429) {
        setState({ kind: 'error', text: 'Too many messages for now. Please try again in an hour, or email me.' })
      } else {
        setState({ kind: 'error', text: 'The message could not be sent. Please try again, or email me.' })
      }
    } catch {
      setState({ kind: 'error', text: 'The message could not be sent. Please check your connection, or email me.' })
    }
  }

  return (
    <form className="form" method="post" onSubmit={submit}>
      <fieldset disabled={!ready}>
      <label>Your name<input name="name" autoComplete="name" required minLength={2} maxLength={100} /></label>
      <label>Your email<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
      <label className="all">Message<textarea name="message" required minLength={10} maxLength={5000} rows={3} /></label>
      <button className="btn" disabled={state.kind === 'sending'}>Send message</button>
      <span className={`note ${state.kind}`} role="status">
        {ready ? state.text : <>The form needs JavaScript. You can write to <a href={`mailto:${email}`}>{email}</a> instead.</>}
      </span>
      </fieldset>
    </form>
  )
}
