import '@fontsource-variable/geist'
import '@fontsource-variable/geist-mono'
import './explorer.css'
import { StrictMode, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { contrast, deltaE } from './color'
import { palettes, studies, type Palette, type Study } from './palettes'

type Theme = 'light' | 'dark'
type Mode = Theme | 'split'
type Kind = 'app' | 'components'
type Tokens = Record<string, string>

const views = [
  { id: 'identities', label: 'Identities', kind: 'app', route: '#/identities' },
  { id: 'detail', label: 'Identity detail', kind: 'app', route: '#/identities/svc_6Gh2m09' },
  { id: 'audit', label: 'Audit log', kind: 'app', route: '#/audit' },
  { id: 'components', label: 'Components', kind: 'components', route: '' },
] as const

/** Logical width of each preview; frames are scaled down to fit. */
const FRAME_WIDTH = 1240

// ---------- URL state (so a comparison can be shared as a link) ----------

function readUrl() {
  const q = new URLSearchParams(location.search)
  const ids = palettes.map((p) => p.id)
  const pick = (v: string | null, fallback: string) => (v && ids.includes(v) ? v : fallback)
  const mode = q.get('mode')
  const view = views.find((v) => v.id === q.get('view')) ?? views[0]
  return {
    a: pick(q.get('p'), palettes[0].id),
    b: q.get('vs') && ids.includes(q.get('vs')!) ? q.get('vs')! : null,
    mode: (mode === 'light' || mode === 'dark' || mode === 'split' ? mode : 'split') as Mode,
    view: view.id as string,
  }
}

// ---------- Checks ----------

const checks: { label: string; fg: string; bg: string; min: number }[] = [
  { label: 'Body text', fg: 'fg', bg: 'canvas', min: 4.5 },
  { label: 'Muted text on surface', fg: 'fg-muted', bg: 'surface', min: 4.5 },
  { label: 'Subtle text on canvas', fg: 'fg-subtle', bg: 'canvas', min: 4.5 },
  { label: 'Input border on field', fg: 'line-input', bg: 'field', min: 3 },
  { label: 'Primary button label', fg: 'on-accent', bg: 'accent', min: 4.5 },
  { label: 'Primary label, hover', fg: 'on-accent', bg: 'accent-hover', min: 4.5 },
  { label: 'Accent text on surface', fg: 'accent-text', bg: 'surface', min: 4.5 },
  { label: 'Accent badge', fg: 'accent-text', bg: 'accent-subtle', min: 4.5 },
  { label: 'Focus ring on canvas', fg: 'focus', bg: 'canvas', min: 3 },
  { label: 'Focus ring on surface', fg: 'focus', bg: 'surface', min: 3 },
  { label: 'Success badge', fg: 'success-text', bg: 'success-subtle', min: 4.5 },
  { label: 'Warning badge', fg: 'warning-text', bg: 'warning-subtle', min: 4.5 },
  { label: 'Danger badge', fg: 'danger-text', bg: 'danger-subtle', min: 4.5 },
  { label: 'Info badge', fg: 'info-text', bg: 'info-subtle', min: 4.5 },
]

const separations = ['warning', 'danger', 'success', 'info'] as const

const swatchTokens = [
  'canvas', 'surface', 'surface-hover', 'line', 'line-input', 'fg', 'fg-muted', 'fg-subtle',
  'accent', 'accent-hover', 'on-accent', 'accent-subtle', 'accent-line', 'accent-text', 'focus',
  'success-solid', 'warning-solid', 'danger-solid', 'info-solid',
]

// ---------- Frame ----------

interface FrameProps {
  paletteId: string
  theme: Theme
  kind: Kind
  route: string
  hidden: boolean
  label: string
  register: (win: Window | null, key: string) => void
  frameKey: string
  /** Grid placement. Frames are never reordered in the DOM: moving an iframe reloads it. */
  area: { row: number; column: number }
}

function Frame({ paletteId, theme, kind, route, hidden, label, register, frameKey, area }: FrameProps) {
  const ref = useRef<HTMLIFrameElement>(null)
  const cell = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  // src is fixed for the life of the frame; later palette and route changes are posted in.
  const [src] = useState(
    () =>
      `./preview.html?theme=${theme}&view=${kind}&palette=${paletteId}` +
      (kind === 'app' ? `&route=${encodeURIComponent(route)}` : ''),
  )

  useLayoutEffect(() => {
    const el = cell.current!
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    register(ref.current?.contentWindow ?? null, frameKey)
    return () => register(null, frameKey)
  }, [register, frameKey])

  useEffect(() => {
    ref.current?.contentWindow?.postMessage({ type: 'palette', id: paletteId }, '*')
  }, [paletteId])

  // Hidden frames keep running (so switching modes is instant) at a fallback size.
  const w = size.w || 640
  const h = size.h || 820
  const scale = Math.min(1, w / FRAME_WIDTH)
  const openHref = `./preview.html?theme=${theme}&view=${kind}&palette=${paletteId}${kind === 'app' ? route : ''}`

  return (
    <figure className="frame" hidden={hidden} style={{ gridRow: area.row, gridColumn: area.column }}>
      <figcaption>
        <span className="frame-label">
          <span className={`mode-dot ${theme}`} aria-hidden />
          {label}
        </span>
        <a href={openHref} target="_blank" rel="noreferrer" className="frame-open">
          Open full size<span aria-hidden> ↗</span>
        </a>
      </figcaption>
      <div className="frame-cell" ref={cell}>
        {(
          <iframe
            ref={ref}
            src={src}
            title={label}
            style={{
              width: FRAME_WIDTH,
              height: h / scale,
              transform: `scale(${scale})`,
            }}
            onLoad={() => register(ref.current?.contentWindow ?? null, frameKey)}
          />
        )}
      </div>
    </figure>
  )
}

// ---------- Explorer ----------

function Swatches({ colors }: { colors: string[] }) {
  return (
    <span className="chips" aria-hidden>
      {colors.map((c, i) => (
        <span key={i} style={{ background: c }} />
      ))}
    </span>
  )
}

function ratioClass(r: number, min: number) {
  return r >= min ? 'pass' : 'fail'
}

function Details({ palette, tokens }: { palette: Palette; tokens: Partial<Record<Theme, Tokens>> }) {
  return (
    <aside className="details" aria-label={`${palette.name} details`}>
      <h2>{palette.name}</h2>
      <p className="mood">{palette.mood}</p>
      <ul className="notes">
        {palette.notes.map((n) => (
          <li key={n}>{n}</li>
        ))}
      </ul>

      {(['light', 'dark'] as const).map((theme) => {
        const t = tokens[theme]
        return (
          <section key={theme} className="detail-block">
            <h3>{theme === 'light' ? 'Light' : 'Dark'}</h3>
            {!t ? (
              <p className="muted">Measuring…</p>
            ) : (
              <>
                <ul className="token-grid">
                  {swatchTokens.map((name) => (
                    <li key={name} title={`--color-${name}: ${t[name]}`}>
                      <span className="token-chip" style={{ background: t[name] }} />
                      <span className="token-name">{name}</span>
                      <code>{t[name]}</code>
                    </li>
                  ))}
                </ul>
                <table className="checks">
                  <caption>Contrast (WCAG 2.2 AA)</caption>
                  <tbody>
                    {checks.map((c) => {
                      const r = contrast(t[c.fg], t[c.bg])
                      return (
                        <tr key={c.label}>
                          <th scope="row">{c.label}</th>
                          <td className={ratioClass(r, c.min)}>
                            {r.toFixed(2)}
                            <span className="sr-only"> to 1, {r >= c.min ? 'passes' : 'fails'} {c.min}:1</span>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
                <table className="checks">
                  <caption>Brand vs. status (ΔE OK)</caption>
                  <tbody>
                    {separations.map((s) => {
                      const d = deltaE(t.accent, t[`${s}-solid`])
                      const shared = s === 'info' && palette.infoSharesAccent
                      const verdict = shared ? 'Shared by design' : d >= 20 ? 'Clear' : d >= 15 ? 'Close' : 'Too close'
                      return (
                        <tr key={s}>
                          <th scope="row">
                            <span className="pair">
                              <span style={{ background: t.accent }} />
                              <span style={{ background: t[`${s}-solid`] }} />
                            </span>
                            Accent / {s}
                          </th>
                          <td className={shared ? 'shared' : d >= 20 ? 'pass' : d >= 15 ? 'warn' : 'fail'}>
                            {d.toFixed(0)} <span className="verdict">{verdict}</span>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </>
            )}
          </section>
        )
      })}
      <p className="footnote">
        Values are read back from the rendered frames. ΔE is the perceptual distance in OKLab ×100: 20 or more reads as
        clearly different. The original amber sits at about 15 from warning, the issue these studies try to fix.
        {palette.infoSharesAccent &&
          ' Info takes the accent hue on purpose: a blue or violet brand leaves no separate blue for info, so both read as neutral emphasis. Success, warning and danger never change.'}
      </p>
    </aside>
  )
}

function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: T
  options: { id: T; label: string; hint?: string }[]
  onChange: (v: T) => void
}) {
  return (
    <fieldset className="segmented">
      <legend className="sr-only">{label}</legend>
      {options.map((o) => (
        <label key={o.id} className={value === o.id ? 'on' : ''} title={o.hint}>
          <input type="radio" name={label} value={o.id} checked={value === o.id} onChange={() => onChange(o.id)} />
          {o.label}
        </label>
      ))}
    </fieldset>
  )
}

function Explorer() {
  const initial = useMemo(readUrl, [])
  const [study, setStudy] = useState<Study>(palettes.find((p) => p.id === initial.a)!.study)
  const list = palettes.filter((p) => p.study === study)
  const [a, setA] = useState(initial.a)
  const [b, setB] = useState<string | null>(initial.b)
  const [mode, setMode] = useState<Mode>(initial.mode)
  const [viewId, setViewId] = useState(initial.view)
  const [route, setRoute] = useState<string>(views.find((v) => v.id === initial.view)!.route)
  const [showDetails, setShowDetails] = useState(true)
  const [tokens, setTokens] = useState<Record<string, Tokens>>({})
  const frames = useRef(new Map<string, Window>())

  const view = views.find((v) => v.id === viewId) ?? views[0]
  const kind: Kind = view.kind
  const pa = palettes.find((p) => p.id === a)!
  const pb = b ? palettes.find((p) => p.id === b)! : null

  // Keep the URL in sync, so a specific comparison can be shared.
  useEffect(() => {
    const q = new URLSearchParams({ p: a, mode, view: viewId })
    if (b) q.set('vs', b)
    try {
      history.replaceState(null, '', `?${q}`)
    } catch {
      // Some sandboxed hosts disallow URL changes; the study works without them.
    }
  }, [a, b, mode, viewId])

  const register = useCallback((win: Window | null, key: string) => {
    if (win) frames.current.set(key, win)
    else frames.current.delete(key)
  }, [])

  const paletteFor = useCallback(
    (key: string) => (key.startsWith('b-') ? b : a),
    [a, b],
  )

  // Messages from frames: readiness, measured tokens, in-app navigation.
  useEffect(() => {
    function onMessage(e: MessageEvent) {
      // Accept messages only from our own preview frames (origins can be opaque in sandboxes).
      const key = [...frames.current].find(([, w]) => w === e.source)?.[0]
      if (!key) return
      const msg = e.data as { type: string; paletteId?: string; theme?: Theme; values?: Tokens; hash?: string }
      if (msg.type === 'tokens' && msg.paletteId && msg.theme && msg.values) {
        setTokens((t) => ({ ...t, [`${msg.paletteId}-${msg.theme}`]: msg.values! }))
      }
      if (msg.type === 'ready') {
        const win = frames.current.get(key)!
        const id = paletteFor(key)
        if (id) win.postMessage({ type: 'palette', id }, '*')
        if (kind === 'app') win.postMessage({ type: 'route', hash: route }, '*')
      }
      if (msg.type === 'route' && msg.hash && msg.hash !== route) {
        setRoute(msg.hash)
        const match = views.find((v) => v.route === msg.hash)
        setViewId(match ? match.id : 'custom')
      }
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [paletteFor, route, kind])

  // Broadcast route changes to every frame (frames ignore their own route).
  useEffect(() => {
    if (kind !== 'app') return
    for (const w of frames.current.values()) w.postMessage({ type: 'route', hash: route }, '*')
  }, [route, kind])

  const step = useCallback(
    (dir: 1 | -1) => {
      const i = list.findIndex((p) => p.id === a)
      setA(list[(i + dir + list.length) % list.length].id)
    },
    [a, list],
  )

  // Keyboard shortcuts, ignored while typing or when a modifier is held.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const t = e.target as HTMLElement
      if (t.closest('input[type="text"], select, textarea') || t.matches('input[type="radio"]')) return
      if (e.key === 'ArrowDown' || e.key === 'j') step(1)
      else if (e.key === 'ArrowUp' || e.key === 'k') step(-1)
      else if (e.key === 'l') setMode('light')
      else if (e.key === 'd') setMode('dark')
      else if (e.key === 's') setMode('split')
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [step])

  const slots = pb ? ([['a', pa], ['b', pb]] as const) : ([['a', pa]] as const)
  const visibleThemes: Theme[] = mode === 'split' ? ['light', 'dark'] : [mode]
  const appView = viewId === 'custom' ? { label: 'Console' } : view

  return (
    <div className={`shell ${showDetails ? '' : 'no-details'}`}>
      <nav className="rail" aria-label="Palettes">
        <header>
          <p className="eyebrow">Keyline · exploration</p>
          <h1>Palette study</h1>
          <div className="study-switch">
            <Segmented<Study>
              label="Study"
              value={study}
              onChange={(next) => {
                setStudy(next)
                setA(palettes.find((p) => p.study === next)!.id)
                setB(null)
              }}
              options={studies.map((x) => ({ id: x.id, label: x.label }))}
            />
          </div>
          <p className="intro">{studies.find((x) => x.id === study)!.intro}</p>
        </header>
        <fieldset className="palette-list">
          <legend className="sr-only">Palette</legend>
          {list.map((p, i) => (
            <label key={p.id} className={`palette ${p.id === a ? 'on' : ''} ${p.id === b ? 'compared' : ''}`}>
              <input type="radio" name="palette" value={p.id} checked={p.id === a} onChange={() => setA(p.id)} />
              <span className="palette-head">
                <span className="palette-name">{p.name}</span>
                <span className="palette-index" aria-hidden>
                  {String(study === 'tinted' ? i : i + 1).padStart(2, '0')}
                </span>
              </span>
              <span className="palette-mood">{p.mood}</span>
              <span className="palette-chips">
                <Swatches colors={p.swatches.light} />
                <Swatches colors={p.swatches.dark} />
              </span>
            </label>
          ))}
        </fieldset>
        <footer className="shortcuts">
          <kbd>↑</kbd>
          <kbd>↓</kbd> palette · <kbd>L</kbd> <kbd>D</kbd> <kbd>S</kbd> mode
        </footer>
      </nav>

      <main className="stage-wrap">
        <div className="toolbar">
          <Segmented
            label="Screen"
            value={viewId}
            onChange={(id) => {
              setViewId(id)
              const v = views.find((x) => x.id === id)!
              if (v.kind === 'app') setRoute(v.route)
            }}
            options={views.map((v) => ({ id: v.id as string, label: v.label }))}
          />
          <Segmented<Mode>
            label="Mode"
            value={mode}
            onChange={setMode}
            options={[
              { id: 'light', label: 'Light', hint: 'L' },
              { id: 'dark', label: 'Dark', hint: 'D' },
              { id: 'split', label: 'Light + dark', hint: 'S' },
            ]}
          />
          <label className="compare">
            <span>Compare with</span>
            <select value={b ?? ''} onChange={(e) => setB(e.target.value || null)}>
              <option value="">Nothing</option>
              {list
                .filter((p) => p.id !== a)
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
            </select>
          </label>
          <button
            type="button"
            className="details-toggle"
            aria-pressed={showDetails}
            onClick={() => setShowDetails((s) => !s)}
          >
            Details
          </button>
        </div>

        {/* Palettes side by side; light above dark, so each frame keeps the full width. */}
        <div
          className="stage"
          style={{
            gridTemplateColumns: `repeat(${slots.length}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${visibleThemes.length}, minmax(0, 1fr))`,
          }}
        >
          {slots.map(([slot, p], column) =>
            (['light', 'dark'] as const).map((theme) => {
              const key = `${slot}-${theme}-${kind}`
              return (
                <Frame
                  key={key}
                  frameKey={key}
                  paletteId={p.id}
                  theme={theme}
                  kind={kind}
                  route={route}
                  hidden={!visibleThemes.includes(theme)}
                  label={`${p.name} · ${theme === 'light' ? 'Light' : 'Dark'} · ${kind === 'app' ? appView.label : 'Components'}`}
                  register={register}
                  area={{ row: Math.max(1, visibleThemes.indexOf(theme) + 1), column: column + 1 }}
                />
              )
            }),
          )}
        </div>
      </main>

      {showDetails && <Details palette={pa} tokens={{ light: tokens[`${a}-light`], dark: tokens[`${a}-dark`] }} />}
    </div>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Explorer />
  </StrictMode>,
)
