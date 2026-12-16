import { useEffect, useRef, useState, type ReactNode } from 'react'

/** Reads the *resolved* value of a CSS custom property, so docs show what the current theme renders. */
export function useCssVar(name: string, deps: unknown[] = []) {
  const ref = useRef<HTMLElement>(null)
  const [value, setValue] = useState('')
  useEffect(() => {
    const el = ref.current ?? document.documentElement
    // Resolve var() chains by painting the token onto a probe element.
    const probe = document.createElement('span')
    probe.style.color = `var(${name})`
    el.appendChild(probe)
    const rgb = getComputedStyle(probe).color
    probe.remove()
    setValue(toHex(rgb))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name, ...deps])
  return [ref, value] as const
}

function toHex(rgb: string) {
  const m = rgb.match(/[\d.]+/g)
  if (!m || m.length < 3) return rgb
  const [r, g, b, a] = m.map(Number)
  const hex = '#' + [r, g, b].map((n) => Math.round(n).toString(16).padStart(2, '0')).join('')
  return a !== undefined && a < 1 ? `${hex} / ${Math.round(a * 100)}%` : hex
}

export function Section({ title, description, children }: { title: string; description?: ReactNode; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <div>
        <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
        {description && <p className="max-w-2xl text-sm text-fg-muted">{description}</p>}
      </div>
      {children}
    </section>
  )
}

export function PageHeader({ eyebrow, title, children }: { eyebrow: string; title: string; children?: ReactNode }) {
  return (
    <header className="flex max-w-3xl flex-col gap-2">
      <span className="font-mono text-2xs uppercase tracking-label text-fg-muted">{eyebrow}</span>
      <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
      {children && <div className="text-md text-fg-muted">{children}</div>}
    </header>
  )
}
