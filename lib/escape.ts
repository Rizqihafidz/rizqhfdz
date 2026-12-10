// Text from the contact form goes into an HTML email, so it is escaped first. No HTML library needed.

/** escapes the five HTML special characters */
export function escapeHtml(text: string): string {
  const map: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }
  return text.replace(/[&<>"']/g, (char) => map[char])
}

/** strips tags and lower-cases an email address (it has already passed the zod check) */
export function sanitizeEmail(email: string): string {
  return email.replace(/<[^>]*>/g, '').trim().toLowerCase()
}
