import { Bot, KeyRound, Server } from 'lucide-react'
import { Badge, type BadgeTone } from '../../components/Badge'
import { statusLabels, typeLabels, type Identity, type IdentityStatus, type IdentityType } from '../data/identities'
import { daysUntil } from '../data/format'

const statusTone: Record<IdentityStatus, BadgeTone> = {
  active: 'success',
  expiring: 'warning',
  disabled: 'neutral',
  revoked: 'danger',
}

export function StatusBadge({ identity }: { identity: Pick<Identity, 'status' | 'expiresAt'> }) {
  const days = daysUntil(identity.expiresAt)
  const label = identity.status === 'expiring' && days !== null ? `Expires in ${days}d` : statusLabels[identity.status]
  return <Badge tone={statusTone[identity.status]} dot>{label}</Badge>
}

const typeIcons: Record<IdentityType, typeof Bot> = { agent: Bot, service: Server, apikey: KeyRound }

export function TypeLabel({ type }: { type: IdentityType }) {
  const Icon = typeIcons[type]
  return (
    <span className="inline-flex items-center gap-1.5 text-fg-muted">
      <Icon aria-hidden className="size-3.5 text-fg-subtle" />
      {typeLabels[type]}
    </span>
  )
}

export function TypeIcon({ type, className }: { type: IdentityType; className?: string }) {
  const Icon = typeIcons[type]
  return <Icon aria-hidden className={className} />
}

export function ScopeList({ scopes, max = 2 }: { scopes: string[]; max?: number }) {
  if (scopes.length === 0) return <span className="text-xs text-fg-muted">No scopes</span>
  const shown = scopes.slice(0, max)
  const rest = scopes.length - shown.length
  return (
    <span className="inline-flex items-center gap-1">
      {shown.map((s) => <Badge key={s} mono>{s}</Badge>)}
      {rest > 0 && <span className="font-mono text-2xs text-fg-muted" aria-label={`and ${rest} more`}>+{rest}</span>}
    </span>
  )
}

export const ownerTeams = [
  'Platform', 'Developer Experience', 'Data Platform', 'Finance Eng', 'Support Ops', 'SRE', 'Security', 'IT', 'Integrations', 'Quality',
]
