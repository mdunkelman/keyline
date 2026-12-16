/** Keyline mark: an accent tile with an inset keyline frame. */
export function LogoMark({ className = 'size-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={className} aria-hidden>
      <rect width="20" height="20" rx="5" className="fill-accent" />
      <rect x="5.5" y="5.5" width="9" height="9" rx="1.5" fill="none" strokeWidth="2" className="stroke-on-accent" />
      <path d="M10 5.5v9" strokeWidth="2" className="stroke-on-accent" />
    </svg>
  )
}
