import { ChevronsUpDown, Fingerprint, ScrollText, Settings } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-aria-components'
import { cn } from '../../lib/cn'
import { paths, type Route } from '../router'
import { useStore } from '../store'
import { LogoMark } from './Logo'

interface NavItem {
  label: string
  href: string
  icon: ReactNode
  match: (r: Route) => boolean
  count?: number
}

export function Sidebar({ route, onNavigate }: { route: Route; onNavigate?: () => void }) {
  const { identities, audit } = useStore()
  const needsAttention = identities.filter((i) => i.status === 'expiring').length
  const items: NavItem[] = [
    { label: 'Identities', href: paths.identities, icon: <Fingerprint />, match: (r) => r.name === 'identities' || r.name === 'identity', count: identities.length },
    { label: 'Audit log', href: paths.audit, icon: <ScrollText />, match: (r) => r.name === 'audit', count: audit.length },
    { label: 'Settings', href: paths.settings, icon: <Settings />, match: (r) => r.name === 'settings' },
  ]
  return (
    <div className="flex h-full flex-col gap-4 bg-chrome px-3 py-3">
      <div className="-mx-3 -mt-3 flex h-12 shrink-0 items-center gap-2 border-b border-line px-4.5">
        <LogoMark />
        <span className="text-md font-semibold tracking-tight">Keyline</span>
        <span className="ml-auto rounded-xs border border-line-strong px-1 font-mono text-2xs text-fg-muted">Console</span>
      </div>

      {/* Workspace context (static in this demo) */}
      <div className="flex items-center gap-2.5 rounded-md border border-line bg-surface px-2.5 py-2 shadow-xs">
        <span aria-hidden className="flex size-6 items-center justify-center rounded-sm bg-inverse text-2xs font-semibold text-fg-inverse">N</span>
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-sm font-medium leading-4">Northwind</span>
          <span className="truncate font-mono text-2xs text-fg-muted">production</span>
        </div>
        <ChevronsUpDown aria-hidden className="size-3.5 text-fg-subtle" />
      </div>

      <nav aria-label="Main" className="flex flex-col gap-0.5">
        <span className="px-2 pb-1 text-xs font-medium text-fg-subtle">Access</span>
        {items.map((item) => {
          const active = item.match(route)
          return (
            <Link
              key={item.href}
              href={item.href}
              onPress={onNavigate}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'group relative flex h-8 items-center gap-2.5 rounded-md px-2 text-sm text-fg-muted outline-none transition-colors [&_svg]:size-4',
                'data-[hovered]:bg-surface-hover data-[hovered]:text-fg data-[focus-visible]:focus-outline',
                active && 'bg-surface font-medium text-fg shadow-xs ring-1 ring-line',
              )}
            >
              {active && <span aria-hidden className="absolute top-1.5 bottom-1.5 -left-3 w-0.5 rounded-r-full bg-accent" />}
              <span className={active ? 'text-fg' : 'text-fg-subtle group-data-[hovered]:text-fg-muted'}>{item.icon}</span>
              <span className="flex-1">{item.label}</span>
              {item.count !== undefined && <span className="font-mono text-2xs text-fg-muted tabular-nums">{item.count}</span>}
            </Link>
          )
        })}
      </nav>

      {needsAttention > 0 && (
        <div className="mt-auto rounded-md border border-warning-line bg-warning-subtle p-2.5 text-xs">
          <p className="font-medium text-fg">{needsAttention} credentials expiring</p>
          <p className="mt-0.5 text-fg-muted">Rotate them before they stop authenticating.</p>
          <Link
            href={`${paths.identities}?status=expiring`}
            onPress={onNavigate}
            className="mt-1.5 inline-block rounded-xs font-medium text-warning-text underline underline-offset-2 outline-none data-[focus-visible]:focus-outline"
          >
            Review expiring
          </Link>
        </div>
      )}
      <div className={cn('flex items-center gap-2 border-t border-line px-1.5 pt-3', needsAttention === 0 && 'mt-auto')}>
        <span aria-hidden className="flex size-6 items-center justify-center rounded-full bg-accent-subtle font-mono text-2xs font-medium text-accent-text ring-1 ring-accent-line">
          YO
        </span>
        <div className="flex min-w-0 flex-col">
          <span className="truncate text-xs font-medium">You</span>
          <span className="truncate text-2xs text-fg-muted">Workspace admin</span>
        </div>
      </div>
    </div>
  )
}
