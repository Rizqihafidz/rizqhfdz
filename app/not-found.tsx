import Link from 'next/link'

// The last fallback, for addresses outside the public pages. Kept plain on purpose: what the root not-found imports
// is loaded on every route. Public addresses get app/(home)/not-found.tsx instead.
export default function NotFound() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-4xl font-bold">Page not found</h1>
      <p className="text-slate-400">The address may be old, or mistyped.</p>
      <Link href="/" className="underline underline-offset-4">Back to the home page</Link>
    </main>
  )
}
