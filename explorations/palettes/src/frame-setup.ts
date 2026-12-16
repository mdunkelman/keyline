/**
 * Runs before the app is imported. Each preview frame is pinned to one theme
 * and one palette, and must not disturb the explorer around it.
 */
import { palettes, paletteCss } from './palettes'

export const params = new URLSearchParams(location.search)
export const kind = params.get('view') === 'components' ? 'components' : 'app'
const theme = params.get('theme') === 'dark' ? 'dark' : 'light'
let paletteId = params.get('palette') ?? 'basalt'

// Sandboxed hosts (such as an artifact viewer) can block storage outright;
// give the app an in-memory stand-in so it still boots.
try {
  void window.localStorage.length
} catch {
  const data = new Map<string, string>()
  const shim = {
    get length() { return data.size },
    key: (i: number) => [...data.keys()][i] ?? null,
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, String(v)),
    removeItem: (k: string) => void data.delete(k),
    clear: () => data.clear(),
  }
  Object.setPrototypeOf(shim, Storage.prototype)
  Object.defineProperty(window, 'localStorage', { value: shim, configurable: true })
}

// Frames share one origin, so they'd share the app's saved theme in
// localStorage. Keep that one key in memory, per frame.
const memory = new Map<string, string>([['keyline-theme', theme]])
const getItem = Storage.prototype.getItem
const setItem = Storage.prototype.setItem
Storage.prototype.getItem = function (key) {
  return key === 'keyline-theme' ? (memory.get(key) ?? null) : getItem.call(this, key)
}
Storage.prototype.setItem = function (key, value) {
  if (key === 'keyline-theme') {
    memory.set(key, value)
    queueMicrotask(report)
  } else setItem.call(this, key, value)
}
document.documentElement.dataset.theme = theme

// The app moves focus to <main> on route changes. Only allow programmatic
// focus while this frame has focus, so frames never steal it from the explorer.
const focus = HTMLElement.prototype.focus
HTMLElement.prototype.focus = function (options) {
  if (document.hasFocus()) focus.call(this, options)
}

if (kind === 'app') {
  const route = params.get('route')
  if (route) location.hash = route
}

// Messages carry only palette ids, routes and token colors: nothing private.
// '*' because sandboxed hosts give frames an opaque ("null") origin.
function send(msg: object) {
  if (parent !== window) parent.postMessage(msg, '*')
}

const style = document.createElement('style')
style.id = 'kl-palette'
document.head.append(style)

const tokenNames = Object.keys(palettes.find((p) => p.light)!.light!)

/** Sends the resolved token values back, so the explorer reports what is actually rendered. */
function report() {
  const css = getComputedStyle(document.documentElement)
  const values = Object.fromEntries(tokenNames.map((n) => [n, css.getPropertyValue(`--color-${n}`).trim()]))
  send({ type: 'tokens', paletteId, theme: document.documentElement.dataset.theme, values })
}

function applyPalette(id: string) {
  const p = palettes.find((x) => x.id === id) ?? palettes[0]
  paletteId = p.id
  style.textContent = paletteCss(p)
  report()
}
applyPalette(paletteId)

window.addEventListener('message', (e) => {
  // Sandboxed hosts give frames an opaque origin, so trust the sender, not the origin.
  if (e.source !== parent) return
  const msg = e.data as { type: string; id?: string; hash?: string }
  if (msg.type === 'palette' && msg.id && msg.id !== paletteId) applyPalette(msg.id)
  if (msg.type === 'route' && kind === 'app' && msg.hash && msg.hash !== location.hash) location.hash = msg.hash
})

if (kind === 'app') {
  window.addEventListener('hashchange', () => send({ type: 'route', hash: location.hash }))
}
send({ type: 'ready' })
