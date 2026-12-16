import { cn } from '../../lib/cn'

export interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg'
  /** Announced to screen readers. Omit when the spinner is decorative (e.g. inside a pending Button). */
  label?: string
  className?: string
  'aria-hidden'?: boolean
}

const sizes = { sm: 'size-3.5', md: 'size-4', lg: 'size-6' }

/** Indeterminate progress indicator. */
export function Spinner({ size = 'md', label, className, ...rest }: SpinnerProps) {
  const svg = (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      className={cn('animate-spin', sizes[size], className)}
      aria-hidden
    >
      <circle cx="8" cy="8" r="6.25" stroke="currentColor" strokeOpacity="0.2" strokeWidth="1.5" />
      <path d="M14.25 8A6.25 6.25 0 0 0 8 1.75" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
  if (rest['aria-hidden'] || !label) return svg
  return (
    <span role="status" className="inline-flex">
      {svg}
      <span className="sr-only">{label}</span>
    </span>
  )
}
