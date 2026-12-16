/*
 * Mock data for the example console. Deterministic (fixed reference time)
 * so stories, tests and screenshots are stable.
 */
export const NOW = new Date('2026-12-16T15:00:00Z').getTime()
const MIN = 60_000
const HOUR = 60 * MIN
const DAY = 24 * HOUR

export type IdentityType = 'agent' | 'service' | 'apikey'
export type IdentityStatus = 'active' | 'expiring' | 'disabled' | 'revoked'
export type Environment = 'production' | 'staging'

export interface Identity {
  id: string
  name: string
  type: IdentityType
  description: string
  owner: string
  environment: Environment
  scopes: string[]
  status: IdentityStatus
  createdAt: number
  lastUsedAt: number | null
  /** Credential expiry. null = does not expire. */
  expiresAt: number | null
  /** Agents only: model/runtime label. */
  runtime?: string
  requestsLast24h: number
}

export const typeLabels: Record<IdentityType, string> = {
  agent: 'Agent',
  service: 'Service account',
  apikey: 'API key',
}

export const statusLabels: Record<IdentityStatus, string> = {
  active: 'Active',
  expiring: 'Expiring',
  disabled: 'Disabled',
  revoked: 'Revoked',
}

export const allScopes = [
  { id: 'repo:read', group: 'Source', description: 'Read repositories and pull requests' },
  { id: 'repo:write', group: 'Source', description: 'Push commits and open pull requests' },
  { id: 'deploy:staging', group: 'Delivery', description: 'Trigger deployments to staging' },
  { id: 'deploy:production', group: 'Delivery', description: 'Trigger deployments to production' },
  { id: 'tickets:read', group: 'Support', description: 'Read support tickets and customer context' },
  { id: 'tickets:write', group: 'Support', description: 'Reply to, tag and route tickets' },
  { id: 'billing:read', group: 'Finance', description: 'Read invoices and subscription state' },
  { id: 'billing:write', group: 'Finance', description: 'Issue refunds and change subscriptions' },
  { id: 'warehouse:read', group: 'Data', description: 'Query the analytics warehouse' },
  { id: 'warehouse:write', group: 'Data', description: 'Load and transform warehouse tables' },
  { id: 'users:read', group: 'Directory', description: 'Read users, groups and memberships' },
  { id: 'secrets:read', group: 'Platform', description: 'Read secrets from the vault' },
] as const

export type Scope = (typeof allScopes)[number]['id']

/** Scopes that can change data or move money; highlighted in the UI. */
export const sensitiveScopes = new Set<string>([
  'repo:write',
  'deploy:production',
  'billing:write',
  'warehouse:write',
  'secrets:read',
])

let seq = 0
function id(prefix: string, tail: string) {
  seq += 1
  return `${prefix}_${tail}${String(seq).padStart(2, '0')}`
}

export const identities: Identity[] = [
  { id: id('agt', '7Hq2x'), name: 'release-agent', type: 'agent', runtime: 'Claude · tool use', description: 'Prepares release notes, bumps versions and opens release PRs.', owner: 'Platform', environment: 'production', scopes: ['repo:read', 'repo:write', 'deploy:staging'], status: 'active', createdAt: NOW - 140 * DAY, lastUsedAt: NOW - 4 * MIN, expiresAt: NOW + 61 * DAY, requestsLast24h: 1284 },
  { id: id('svc', '3Lm0a'), name: 'billing-sync', type: 'service', description: 'Nightly reconciliation between Stripe and the ledger.', owner: 'Finance Eng', environment: 'production', scopes: ['billing:read', 'billing:write'], status: 'expiring', createdAt: NOW - 400 * DAY, lastUsedAt: NOW - 2 * HOUR, expiresAt: NOW + 5 * DAY, requestsLast24h: 312 },
  { id: id('agt', '9Vb4k'), name: 'support-triage', type: 'agent', runtime: 'Claude · tool use', description: 'Classifies inbound tickets and drafts first responses.', owner: 'Support Ops', environment: 'production', scopes: ['tickets:read', 'tickets:write', 'users:read'], status: 'active', createdAt: NOW - 80 * DAY, lastUsedAt: NOW - 26 * HOUR, expiresAt: NOW + 120 * DAY, requestsLast24h: 4410 },
  { id: id('key', '1Rr8c'), name: 'legacy-etl', type: 'apikey', description: 'Old Airflow DAG key. Replaced by warehouse-loader.', owner: 'Data Platform', environment: 'production', scopes: ['warehouse:read', 'warehouse:write'], status: 'revoked', createdAt: NOW - 700 * DAY, lastUsedAt: NOW - 93 * DAY, expiresAt: null, requestsLast24h: 0 },
  { id: id('svc', '5Pd1q'), name: 'warehouse-loader', type: 'service', description: 'Loads product events into the warehouse every 15 minutes.', owner: 'Data Platform', environment: 'production', scopes: ['warehouse:read', 'warehouse:write'], status: 'active', createdAt: NOW - 90 * DAY, lastUsedAt: NOW - 12 * MIN, expiresAt: NOW + 275 * DAY, requestsLast24h: 96 },
  { id: id('agt', '2Kc7n'), name: 'code-review-bot', type: 'agent', runtime: 'Claude · code review', description: 'Leaves first-pass review comments on pull requests.', owner: 'Developer Experience', environment: 'production', scopes: ['repo:read'], status: 'active', createdAt: NOW - 45 * DAY, lastUsedAt: NOW - 38 * MIN, expiresAt: NOW + 320 * DAY, requestsLast24h: 870 },
  { id: id('key', '8Tz3e'), name: 'status-page', type: 'apikey', description: 'Publishes incident updates to the public status page.', owner: 'SRE', environment: 'production', scopes: ['users:read'], status: 'active', createdAt: NOW - 300 * DAY, lastUsedAt: NOW - 3 * DAY, expiresAt: null, requestsLast24h: 4 },
  { id: id('agt', '4Wn6r'), name: 'incident-scribe', type: 'agent', runtime: 'Claude · summarization', description: 'Writes incident timelines from chat and alert history.', owner: 'SRE', environment: 'production', scopes: ['tickets:read', 'secrets:read'], status: 'expiring', createdAt: NOW - 170 * DAY, lastUsedAt: NOW - 6 * HOUR, expiresAt: NOW + 2 * DAY, requestsLast24h: 58 },
  { id: id('svc', '6Gh2m'), name: 'deploy-runner', type: 'service', description: 'CI runner identity used by the deploy pipeline.', owner: 'Platform', environment: 'production', scopes: ['repo:read', 'deploy:staging', 'deploy:production', 'secrets:read'], status: 'active', createdAt: NOW - 510 * DAY, lastUsedAt: NOW - 9 * MIN, expiresAt: NOW + 30 * DAY, requestsLast24h: 2210 },
  { id: id('agt', '1Ya9p'), name: 'refund-assistant', type: 'agent', runtime: 'Claude · tool use', description: 'Proposes refunds under $200 for human approval.', owner: 'Support Ops', environment: 'staging', scopes: ['billing:read', 'tickets:read'], status: 'disabled', createdAt: NOW - 20 * DAY, lastUsedAt: NOW - 11 * DAY, expiresAt: NOW + 70 * DAY, requestsLast24h: 0 },
  { id: id('key', '3Fs5d'), name: 'docs-search', type: 'apikey', description: 'Search index key for the public documentation site.', owner: 'Developer Experience', environment: 'production', scopes: ['repo:read'], status: 'active', createdAt: NOW - 220 * DAY, lastUsedAt: NOW - 1 * MIN, expiresAt: null, requestsLast24h: 18_402 },
  { id: id('svc', '7Jk4s'), name: 'scim-provisioner', type: 'service', description: 'Syncs users and groups from the identity provider.', owner: 'IT', environment: 'production', scopes: ['users:read'], status: 'active', createdAt: NOW - 640 * DAY, lastUsedAt: NOW - 55 * MIN, expiresAt: NOW + 180 * DAY, requestsLast24h: 24 },
  { id: id('agt', '8Bd1w'), name: 'onboarding-guide', type: 'agent', runtime: 'Claude · chat', description: 'Answers new-hire questions from the handbook.', owner: 'People', environment: 'production', scopes: ['users:read'], status: 'active', createdAt: NOW - 33 * DAY, lastUsedAt: NOW - 2 * DAY, expiresAt: NOW + 330 * DAY, requestsLast24h: 141 },
  { id: id('key', '5Nq7v'), name: 'partner-webhooks', type: 'apikey', description: 'Signs outbound webhooks to integration partners.', owner: 'Integrations', environment: 'production', scopes: ['tickets:read'], status: 'expiring', createdAt: NOW - 360 * DAY, lastUsedAt: NOW - 20 * MIN, expiresAt: NOW + 6 * DAY, requestsLast24h: 7_730 },
  { id: id('svc', '2Cx8b'), name: 'staging-seeder', type: 'service', description: 'Resets staging data every night.', owner: 'Platform', environment: 'staging', scopes: ['warehouse:write', 'deploy:staging'], status: 'active', createdAt: NOW - 260 * DAY, lastUsedAt: NOW - 14 * HOUR, expiresAt: NOW + 100 * DAY, requestsLast24h: 2 },
  { id: id('agt', '6Lp3t'), name: 'data-analyst', type: 'agent', runtime: 'Claude · SQL', description: 'Answers ad-hoc questions against the warehouse.', owner: 'Data Platform', environment: 'production', scopes: ['warehouse:read'], status: 'active', createdAt: NOW - 12 * DAY, lastUsedAt: NOW - 7 * MIN, expiresAt: NOW + 78 * DAY, requestsLast24h: 389 },
  { id: id('key', '9Me2h'), name: 'mobile-telemetry', type: 'apikey', description: 'Ingest key embedded in the mobile app (write-only).', owner: 'Mobile', environment: 'production', scopes: ['warehouse:write'], status: 'active', createdAt: NOW - 410 * DAY, lastUsedAt: NOW - 1 * MIN, expiresAt: null, requestsLast24h: 92_115 },
  { id: id('svc', '4Rv6j'), name: 'backup-exporter', type: 'service', description: 'Exports encrypted snapshots to cold storage.', owner: 'SRE', environment: 'production', scopes: ['warehouse:read', 'secrets:read'], status: 'disabled', createdAt: NOW - 800 * DAY, lastUsedAt: NOW - 40 * DAY, expiresAt: NOW + 15 * DAY, requestsLast24h: 0 },
  { id: id('agt', '3Sx5g'), name: 'changelog-writer', type: 'agent', runtime: 'Claude · summarization', description: 'Drafts weekly product changelog entries.', owner: 'Developer Experience', environment: 'staging', scopes: ['repo:read'], status: 'active', createdAt: NOW - 5 * DAY, lastUsedAt: NOW - 19 * HOUR, expiresAt: NOW + 85 * DAY, requestsLast24h: 12 },
  { id: id('key', '7Ow1k'), name: 'zapier-legacy', type: 'apikey', description: 'Unowned key from a 2023 automation experiment.', owner: 'Unassigned', environment: 'production', scopes: ['tickets:write', 'users:read'], status: 'revoked', createdAt: NOW - 900 * DAY, lastUsedAt: NOW - 210 * DAY, expiresAt: null, requestsLast24h: 0 },
  { id: id('agt', '5Ht8u'), name: 'security-reviewer', type: 'agent', runtime: 'Claude · code review', description: 'Flags risky dependency and permission changes in PRs.', owner: 'Security', environment: 'production', scopes: ['repo:read', 'users:read'], status: 'expiring', createdAt: NOW - 60 * DAY, lastUsedAt: NOW - 25 * MIN, expiresAt: NOW + 3 * DAY, requestsLast24h: 503 },
  { id: id('svc', '8Ub7f'), name: 'feature-flags', type: 'service', description: 'Reads flag rules at edge for request routing.', owner: 'Platform', environment: 'production', scopes: ['secrets:read'], status: 'active', createdAt: NOW - 520 * DAY, lastUsedAt: NOW - 1 * MIN, expiresAt: NOW + 210 * DAY, requestsLast24h: 51_870 },
  { id: id('key', '2Ai4z'), name: 'sales-crm-sync', type: 'apikey', description: 'Pushes account health into the CRM.', owner: 'RevOps', environment: 'production', scopes: ['billing:read', 'users:read'], status: 'active', createdAt: NOW - 150 * DAY, lastUsedAt: NOW - 5 * HOUR, expiresAt: NOW + 40 * DAY, requestsLast24h: 288 },
  { id: id('agt', '0Qe6y'), name: 'qa-explorer', type: 'agent', runtime: 'Claude · computer use', description: 'Runs exploratory test passes on staging builds.', owner: 'Quality', environment: 'staging', scopes: ['deploy:staging', 'tickets:write'], status: 'active', createdAt: NOW - 9 * DAY, lastUsedAt: NOW - 3 * HOUR, expiresAt: NOW + 81 * DAY, requestsLast24h: 77 },
]

export interface AuditEvent {
  id: string
  at: number
  actor: string
  actorKind: 'human' | 'identity'
  action: string
  target: string
  outcome: 'success' | 'denied'
  ip: string
}

export const auditEvents: AuditEvent[] = [
  { id: 'evt_01', at: NOW - 4 * MIN, actor: 'release-agent', actorKind: 'identity', action: 'repo.pull_request.create', target: 'northwind/api', outcome: 'success', ip: '10.4.2.17' },
  { id: 'evt_02', at: NOW - 9 * MIN, actor: 'deploy-runner', actorKind: 'identity', action: 'deploy.production.start', target: 'api@4.18.2', outcome: 'success', ip: '10.4.9.3' },
  { id: 'evt_03', at: NOW - 21 * MIN, actor: 'support-triage', actorKind: 'identity', action: 'billing.refund.create', target: 'cus_82KdQ', outcome: 'denied', ip: '10.4.2.40' },
  { id: 'evt_04', at: NOW - 48 * MIN, actor: 'maya.chen@northwind.dev', actorKind: 'human', action: 'identity.scope.add', target: 'data-analyst · warehouse:read', outcome: 'success', ip: '73.12.88.4' },
  { id: 'evt_05', at: NOW - 2 * HOUR, actor: 'billing-sync', actorKind: 'identity', action: 'billing.invoice.update', target: 'in_19Ff2', outcome: 'success', ip: '10.4.3.11' },
  { id: 'evt_06', at: NOW - 3 * HOUR, actor: 'qa-explorer', actorKind: 'identity', action: 'deploy.production.start', target: 'web@2.40.0', outcome: 'denied', ip: '10.6.1.9' },
  { id: 'evt_07', at: NOW - 5 * HOUR, actor: 'sam.okafor@northwind.dev', actorKind: 'human', action: 'identity.credential.rotate', target: 'deploy-runner', outcome: 'success', ip: '81.2.69.160' },
  { id: 'evt_08', at: NOW - 6 * HOUR, actor: 'incident-scribe', actorKind: 'identity', action: 'secrets.read', target: 'pagerduty/token', outcome: 'success', ip: '10.4.2.55' },
  { id: 'evt_09', at: NOW - 26 * HOUR, actor: 'maya.chen@northwind.dev', actorKind: 'human', action: 'identity.disable', target: 'refund-assistant', outcome: 'success', ip: '73.12.88.4' },
  { id: 'evt_10', at: NOW - 30 * HOUR, actor: 'zapier-legacy', actorKind: 'identity', action: 'tickets.update', target: 'TCK-20931', outcome: 'denied', ip: '34.201.7.12' },
  { id: 'evt_11', at: NOW - 2 * DAY, actor: 'onboarding-guide', actorKind: 'identity', action: 'users.read', target: 'group:new-hires', outcome: 'success', ip: '10.4.2.71' },
  { id: 'evt_12', at: NOW - 3 * DAY, actor: 'sam.okafor@northwind.dev', actorKind: 'human', action: 'identity.revoke', target: 'zapier-legacy', outcome: 'success', ip: '81.2.69.160' },
]
