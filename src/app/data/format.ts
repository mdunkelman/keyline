import { NOW } from './identities'

const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto', style: 'narrow' })

/** "4 min ago", "yesterday", "in 5 days" relative to the mock reference time. */
export function relativeTime(ts: number | null, now = NOW): string {
  if (ts === null) return 'Never'
  const diff = ts - now
  const abs = Math.abs(diff)
  const min = 60_000
  if (abs < min) return 'Just now'
  if (abs < 60 * min) return rtf.format(Math.round(diff / min), 'minute')
  if (abs < 24 * 60 * min) return rtf.format(Math.round(diff / (60 * min)), 'hour')
  return rtf.format(Math.round(diff / (24 * 60 * min)), 'day')
}

export function absoluteDate(ts: number): string {
  return new Date(ts).toLocaleDateString('en', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' })
}

export function compactNumber(n: number): string {
  return new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(n)
}

export function daysUntil(ts: number | null, now = NOW): number | null {
  return ts === null ? null : Math.ceil((ts - now) / (24 * 60 * 60_000))
}
