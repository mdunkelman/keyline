import { useSyncExternalStore } from 'react'

/*
 * A minimal hash router. The app has four routes and is served from
 * GitHub Pages, where hash URLs avoid needing server-side rewrites.
 * Plain `href="#/…"` links (including React Aria Links) navigate natively.
 */

export type Route =
  | { name: 'identities' }
  | { name: 'identity'; id: string; tab?: string }
  | { name: 'audit' }
  | { name: 'settings' }
  | { name: 'notFound' }

function subscribe(cb: () => void) {
  window.addEventListener('hashchange', cb)
  return () => window.removeEventListener('hashchange', cb)
}

const getHash = () => window.location.hash || '#/identities'

export function parse(hash: string): Route {
  const [path] = hash.replace(/^#/, '').split('?')
  const parts = path.split('/').filter(Boolean)
  if (parts.length === 0 || (parts[0] === 'identities' && parts.length === 1)) return { name: 'identities' }
  if (parts[0] === 'identities' && parts[1]) return { name: 'identity', id: decodeURIComponent(parts[1]), tab: parts[2] }
  if (parts[0] === 'audit') return { name: 'audit' }
  if (parts[0] === 'settings') return { name: 'settings' }
  return { name: 'notFound' }
}

export function useRoute(): Route {
  return parse(useSyncExternalStore(subscribe, getHash))
}

export function navigate(path: string) {
  window.location.hash = path
}

export const paths = {
  identities: '#/identities',
  identity: (id: string, tab?: string) => `#/identities/${encodeURIComponent(id)}${tab ? `/${tab}` : ''}`,
  audit: '#/audit',
  settings: '#/settings',
}
