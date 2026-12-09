// Project pictures are stored in the database as data URLs (base64 text) by the admin.
// Put in a page, they make its HTML megabytes long. So pages link to /img/p/<slug>/<which> instead,
// and that route sends the decoded picture. Pictures that are already web addresses are used as they are.
// which: 'card', 'hero', or 'g<n>' for the n-th gallery picture (sorted by order, then id, from 0; the page must sort the same way).
// v: the project's updatedAt, so a picture changed in the admin gets a new address and is not served from cache.

export type ProjectImage = 'card' | 'hero' | `g${number}`

export function projectImageSrc(value: string, slug: string, which: ProjectImage, updatedAt: Date): string {
  if (!value || !value.startsWith('data:')) return value
  return `/img/p/${encodeURIComponent(slug)}/${which}?v=${updatedAt.getTime()}`
}

/** splits a data URL into its type and bytes; null when it is not a base64 data URL */
export function decodeDataUrl(value: string): { type: string; bytes: Buffer } | null {
  const m = /^data:([\w/+.-]+);base64,/.exec(value)
  if (!m) return null
  return { type: m[1], bytes: Buffer.from(value.slice(m[0].length), 'base64') }
}
