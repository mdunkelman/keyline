import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { auditEvents as seedAudit, identities as seedIdentities, NOW, type AuditEvent, type Identity, type IdentityStatus } from './data/identities'

/*
 * In-memory app state standing in for a backend. Mutations go through
 * `simulateRequest`, which adds latency and can fail on demand (see the
 * Demo menu), so loading, error and empty states are all reachable.
 */

export interface DemoSettings {
  latency: 'none' | 'normal' | 'slow'
  failRequests: boolean
  emptyWorkspace: boolean
}

export type Theme = 'light' | 'dark'

interface Store {
  identities: Identity[]
  audit: AuditEvent[]
  demo: DemoSettings
  setDemo: (patch: Partial<DemoSettings>) => void
  theme: Theme
  setTheme: (t: Theme) => void
  createIdentity: (input: Pick<Identity, 'name' | 'type' | 'owner' | 'environment' | 'description'> & { expiresInDays: number | null }) => Promise<Identity>
  setStatus: (ids: string[], status: IdentityStatus) => Promise<void>
  setScopes: (id: string, scopes: string[]) => Promise<void>
  rotate: (id: string) => Promise<void>
  simulateRequest: <T>(fn: () => T) => Promise<T>
}

const StoreContext = createContext<Store | null>(null)

const latencyMs = { none: 0, normal: 450, slow: 1800 }
const DAY = 24 * 60 * 60_000
const ME = 'you@northwind.dev'

function initialTheme(): Theme {
  const saved = localStorage.getItem('keyline-theme')
  if (saved === 'light' || saved === 'dark') return saved
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [identities, setIdentities] = useState(seedIdentities)
  const [audit, setAudit] = useState(seedAudit)
  const [demo, setDemoState] = useState<DemoSettings>({ latency: 'normal', failRequests: false, emptyWorkspace: false })
  const [theme, setThemeState] = useState<Theme>(initialTheme)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('keyline-theme', theme)
  }, [theme])

  const simulateRequest = useCallback(
    <T,>(fn: () => T) =>
      new Promise<T>((resolve, reject) => {
        setTimeout(() => {
          if (demo.failRequests) reject(new Error('The request timed out. Nothing was changed.'))
          else resolve(fn())
        }, latencyMs[demo.latency])
      }),
    [demo.failRequests, demo.latency],
  )

  const log = useCallback((action: string, target: string) => {
    setAudit((prev) => [
      { id: `evt_${Math.random().toString(36).slice(2, 8)}`, at: NOW, actor: ME, actorKind: 'human', action, target, outcome: 'success', ip: '203.0.113.24' },
      ...prev,
    ])
  }, [])

  const value = useMemo<Store>(
    () => ({
      identities: demo.emptyWorkspace ? [] : identities,
      audit: demo.emptyWorkspace ? [] : audit,
      demo,
      setDemo: (patch) => setDemoState((d) => ({ ...d, ...patch })),
      theme,
      setTheme: setThemeState,
      simulateRequest,
      createIdentity: (input) =>
        simulateRequest(() => {
          const prefix = input.type === 'agent' ? 'agt' : input.type === 'service' ? 'svc' : 'key'
          const identity: Identity = {
            id: `${prefix}_${Math.random().toString(36).slice(2, 9)}`,
            name: input.name,
            type: input.type,
            owner: input.owner,
            environment: input.environment,
            description: input.description || 'No description.',
            runtime: input.type === 'agent' ? 'Claude · tool use' : undefined,
            scopes: [],
            status: 'active',
            createdAt: NOW,
            lastUsedAt: null,
            expiresAt: input.expiresInDays ? NOW + input.expiresInDays * DAY : null,
            requestsLast24h: 0,
          }
          setIdentities((prev) => [identity, ...prev])
          if (demo.emptyWorkspace) setDemoState((d) => ({ ...d, emptyWorkspace: false }))
          log('identity.create', identity.name)
          return identity
        }),
      setStatus: (ids, status) =>
        simulateRequest(() => {
          setIdentities((prev) => prev.map((i) => (ids.includes(i.id) ? { ...i, status } : i)))
          const names = identities.filter((i) => ids.includes(i.id)).map((i) => i.name)
          const action = status === 'revoked' ? 'identity.revoke' : status === 'disabled' ? 'identity.disable' : 'identity.enable'
          names.forEach((n) => log(action, n))
        }),
      setScopes: (id, scopes) =>
        simulateRequest(() => {
          setIdentities((prev) => prev.map((i) => (i.id === id ? { ...i, scopes } : i)))
        }),
      rotate: (id) =>
        simulateRequest(() => {
          setIdentities((prev) =>
            prev.map((i) =>
              i.id === id
                ? { ...i, status: i.status === 'expiring' ? 'active' : i.status, expiresAt: i.expiresAt ? NOW + 90 * DAY : null }
                : i,
            ),
          )
          const name = identities.find((i) => i.id === id)?.name ?? id
          log('identity.credential.rotate', name)
        }),
    }),
    [identities, audit, demo, theme, simulateRequest, log],
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside <StoreProvider>')
  return ctx
}

/**
 * Simulates the initial fetch for a screen: loading → data | error, with retry.
 * `deps` re-runs the request (e.g. when demo settings change).
 */
// eslint-disable-next-line react-refresh/only-export-components
export function useInitialLoad(key: string) {
  const { demo } = useStore()
  const [state, setState] = useState<{ status: 'loading' | 'ready' | 'error'; error?: string }>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    setState({ status: 'loading' })
    const t = setTimeout(
      () => setState(demo.failRequests ? { status: 'error', error: "The server didn't respond in time." } : { status: 'ready' }),
      latencyMs[demo.latency] + 200,
    )
    return () => clearTimeout(t)
  }, [key, attempt, demo.failRequests, demo.latency, demo.emptyWorkspace])
  return { ...state, retry: () => setAttempt((a) => a + 1) }
}
