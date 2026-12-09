import { notFound } from 'next/navigation'

// Any address no other page claims: shows (home)/not-found.tsx, in the public pages' look.
// The root not-found.tsx stays plain, because whatever it imports is loaded on every route, the admin included.
export default function Missing() {
  notFound()
}
