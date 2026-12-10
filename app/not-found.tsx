import Link from 'next/link'

// The last fallback; public addresses get app/(home)/not-found.tsx instead. Kept plain on purpose:
// what the root not-found imports is loaded on every route.
export default function NotFound() {
  return (
    <main style={{ minHeight: '100vh', display: 'grid', placeContent: 'center', gap: 16, padding: 24, textAlign: 'center', fontFamily: 'Georgia, serif' }}>
      <h1 style={{ fontSize: 36, fontWeight: 700 }}>Page not found</h1>
      <p>The address may be old, or mistyped.</p>
      <Link href="/" style={{ textDecoration: 'underline', textUnderlineOffset: 4 }}>Back to the home page</Link>
    </main>
  )
}
