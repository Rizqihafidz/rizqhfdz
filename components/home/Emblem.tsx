// The book's emblem: a seven-point star in a ring, with code brackets at its heart.
export default function Emblem({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="50" cy="50" r="47" strokeWidth="1.6" />
      <circle cx="50" cy="50" r="42" strokeWidth="1" />
      <path d="M50 9L67.8 86.9L17.9 24.4L90 59.1L10 59.1L82.1 24.4L32.2 86.9Z" strokeWidth="1.2" />
      <path d="M47.2 45.5L43.6 50L47.2 54.5M52.8 45.5L56.4 50L52.8 54.5" strokeWidth="2.4" />
    </svg>
  )
}
