import { contrast, solveL, toHex, toOklch } from './color'

/**
 * Palette study. Every palette is generated from a handful of OKLCH
 * parameters and mapped onto Keyline's existing semantic token names, so
 * layouts, type and component anatomy stay identical — only color changes.
 *
 * Neutral steps keep the exact lightness of the current graphite ramp (so
 * hierarchy and contrast carry over); only their hue and chroma change.
 */

type Tokens = Record<string, string>

export interface PaletteSpec {
  id: string
  name: string
  /** One line on the character of the palette. */
  mood: string
  /** Why it might suit Keyline, and what to watch. */
  notes: string[]
  neutral: { h: number; c: number; cDark?: number; darkL?: Record<string, number> }
  accent: { h: number; c: number; l: number; dl: number; dc?: number }
  /** Hue overrides for status ramps, to keep them clear of the accent. */
  status?: Partial<Record<'success' | 'warning' | 'danger' | 'info', number>>
  /** Info takes the accent's hue (for blue/violet accents, where no separate info hue fits). */
  infoFollowsAccent?: boolean
}

export type Study = 'accent' | 'tinted'

export interface Palette extends Omit<PaletteSpec, 'neutral' | 'accent' | 'status' | 'infoFollowsAccent'> {
  study: Study
  /** Info deliberately shares the accent's hue, so brand/info distance is not a defect. */
  infoSharesAccent?: boolean
  /** null = the live Keyline tokens, untouched (no palette currently uses this). */
  light: Tokens | null
  dark: Tokens | null
  /** Four representative colors per mode, for the picker. */
  swatches: { light: string[]; dark: string[] }
}

// Current graphite ramp: lightness per step is reused by every palette.
const GRAPHITE: Record<string, string> = {
  0: '#ffffff', 25: '#fafaf9', 50: '#f4f4f2', 100: '#ededea', 150: '#e4e4e0', 200: '#d8d8d3',
  300: '#c2c2bc', 400: '#a1a19a', 450: '#8f8f88', 500: '#82827b', 550: '#6e6e67', 600: '#66665f',
  650: '#5c5c55', 700: '#4b4b46', 800: '#303030', 850: '#262624', 900: '#1c1c1b', 925: '#161615',
  950: '#111110', 1000: '#0b0b0a',
}

// Current status ramps (steps used by semantic tokens only).
const STATUS: Record<'success' | 'warning' | 'danger' | 'info', Record<number, string>> = {
  success: { 50: '#eff8f1', 200: '#b2dfbd', 300: '#84cd99', 500: '#349b57', 600: '#237c43', 700: '#1b6336', 800: '#164829', 950: '#0b1d12' },
  warning: { 50: '#fff3eb', 200: '#fbc49e', 300: '#f8a066', 400: '#f2833a', 500: '#e0651a', 700: '#983f0a', 800: '#6d2e0a', 950: '#27130a' },
  danger: { 50: '#fef2f1', 200: '#f8c0ba', 300: '#f39a90', 500: '#dc4c3c', 600: '#bd3729', 700: '#982b20', 800: '#6c2019', 950: '#27100e' },
  info: { 50: '#eff5fe', 200: '#bcd3f7', 300: '#8fb5f1', 400: '#6799ea', 600: '#2e62bd', 700: '#264f96', 800: '#1e3b6c', 950: '#0e192c' },
}

function neutralRamp({ h, c, cDark = c * 0.6, darkL }: PaletteSpec['neutral']) {
  const ramp: Record<string, string> = {}
  for (const [step, hex] of Object.entries(GRAPHITE)) {
    const l = darkL?.[step] ?? toOklch(hex).l
    // Tint fades toward white (pure white stays white), so surfaces read as
    // clean but still carry the palette's temperature.
    const chroma = l > 0.5 ? c * Math.min(1, (1 - l) / 0.07) : cDark
    ramp[step] = step === '0' ? '#ffffff' : toHex({ l, c: chroma, h })
  }
  return ramp
}

function statusRamp(tone: keyof typeof STATUS, hue?: number) {
  const ramp = STATUS[tone]
  if (hue === undefined) return ramp
  return Object.fromEntries(
    Object.entries(ramp).map(([k, hex]) => {
      const o = toOklch(hex)
      return [k, toHex({ ...o, h: hue })]
    }),
  ) as Record<number, string>
}

const pickOn = (fill: string, ink: string) => (contrast('#ffffff', fill) >= contrast(ink, fill) ? '#ffffff' : ink)

function build(spec: PaletteSpec, study: Study): Palette {
  const n = neutralRamp(spec.neutral)
  const { h, c, l, dl, dc = c } = spec.accent
  const st = {
    success: statusRamp('success', spec.status?.success),
    warning: statusRamp('warning', spec.status?.warning),
    danger: statusRamp('danger', spec.status?.danger),
    info: statusRamp('info', spec.infoFollowsAccent ? spec.accent.h : spec.status?.info),
  }

  // ---------- Light ----------
  const lFill = toHex({ l, c, h })
  const lOn = pickOn(lFill, n[1000])
  const lDarkText = lOn !== '#ffffff'
  const lSubtle = toHex({ l: 0.972, c: Math.min(c * 0.22, 0.03), h })
  const light: Tokens = {
    canvas: n[50], chrome: n[50], surface: n[0], 'surface-sunken': n[25], 'surface-raised': n[0],
    'surface-hover': n[100], 'surface-pressed': n[150], field: n[0], inverse: n[900],
    fg: n[950], 'fg-muted': n[650], 'fg-subtle': n[550], 'fg-disabled': n[400], 'fg-inverse': n[50],
    line: n[150], 'line-strong': n[200], 'line-input': n[450],
    accent: lFill,
    'accent-hover': toHex({ l: lDarkText ? l + 0.045 : l - 0.05, c, h }),
    'accent-pressed': toHex({ l: lDarkText ? l - 0.06 : l - 0.1, c, h }),
    'on-accent': lOn,
    'accent-subtle': lSubtle,
    'accent-line': toHex({ l: 0.85, c: c * 0.55, h }),
    'accent-text': solveL(h, c * 0.85, [lSubtle, n[0], n[50]], 4.6, 0.62, 'darker'),
    'success-subtle': st.success[50], 'success-line': st.success[200], 'success-text': st.success[700], 'success-solid': st.success[600],
    'warning-subtle': st.warning[50], 'warning-line': st.warning[200], 'warning-text': st.warning[700], 'warning-solid': st.warning[500],
    'danger-subtle': st.danger[50], 'danger-line': st.danger[200], 'danger-text': st.danger[700], 'danger-solid': st.danger[600],
    'danger-solid-hover': st.danger[700], 'on-danger': '#ffffff',
    'info-subtle': st.info[50], 'info-line': st.info[200], 'info-text': st.info[700], 'info-solid': st.info[600],
    'neutral-subtle': n[100], 'neutral-line': n[200], 'neutral-text': n[700],
  }
  // Focus: the accent itself when it clears 3:1 on light surfaces, else ink.
  light.focus = contrast(lFill, n[0]) >= 3 && contrast(lFill, n[50]) >= 3 ? lFill : n[950]

  // ---------- Dark ----------
  const dFill = toHex({ l: dl, c: dc, h })
  const dOn = pickOn(dFill, n[1000])
  const dDarkText = dOn !== '#ffffff'
  // Selected/subtle fills sit just above the surface, whatever its lightness.
  const dSubtle = toHex({ l: toOklch(n[925]).l + 0.035, c: Math.min(dc * 0.3, 0.045), h })
  const dark: Tokens = {
    canvas: n[1000], chrome: n[1000], surface: n[925], 'surface-sunken': n[950], 'surface-raised': n[900],
    'surface-hover': n[850], 'surface-pressed': n[800], field: n[950], inverse: n[100],
    fg: n[100], 'fg-muted': n[400], 'fg-subtle': n[450], 'fg-disabled': n[600], 'fg-inverse': n[950],
    line: n[850], 'line-strong': n[800], 'line-input': n[600],
    accent: dFill,
    'accent-hover': toHex({ l: dDarkText ? dl + 0.05 : dl - 0.05, c: dc, h }),
    'accent-pressed': toHex({ l: dDarkText ? dl - 0.06 : dl - 0.1, c: dc, h }),
    'on-accent': dOn,
    'accent-subtle': dSubtle,
    'accent-line': toHex({ l: 0.42, c: dc * 0.55, h }),
    'accent-text': solveL(h, dc * 0.85, [dSubtle, n[925], n[1000]], 4.6, 0.7, 'lighter'),
    'success-subtle': st.success[950], 'success-line': st.success[800], 'success-text': st.success[300], 'success-solid': st.success[500],
    'warning-subtle': st.warning[950], 'warning-line': st.warning[800], 'warning-text': st.warning[300], 'warning-solid': st.warning[400],
    'danger-subtle': st.danger[950], 'danger-line': st.danger[800], 'danger-text': st.danger[300], 'danger-solid': st.danger[600],
    'danger-solid-hover': st.danger[500], 'on-danger': '#ffffff',
    'info-subtle': st.info[950], 'info-line': st.info[800], 'info-text': st.info[300], 'info-solid': st.info[400],
    'neutral-subtle': n[850], 'neutral-line': n[800], 'neutral-text': n[300],
  }
  dark.focus = contrast(dFill, n[1000]) >= 3 && contrast(dFill, n[925]) >= 3 ? dFill : dark['accent-text']

  const { neutral: _n, accent: _a, status: _s, infoFollowsAccent, ...meta } = spec
  // With a shared foundation, show the accent family; with tinted ones, the ground too.
  const pick = (t: Tokens, keys: string[]) => keys.map((k) => t[k])
  return {
    ...meta,
    study,
    infoSharesAccent: infoFollowsAccent,
    light,
    dark,
    swatches:
      study === 'accent'
        ? {
            light: pick(light, ['accent-subtle', 'accent-line', 'accent', 'accent-text']),
            dark: pick(dark, ['accent-subtle', 'accent-line', 'accent', 'accent-text']),
          }
        : {
            light: [light.canvas, light.fg, light['accent-subtle'], light.accent],
            dark: [dark.canvas, dark.surface, dark['accent-subtle'], dark.accent],
          },
  }
}

const specs: PaletteSpec[] = [
  {
    id: 'iris',
    name: 'Ink & Iris',
    mood: 'Cool blue-black ink with a violet-leaning iris accent.',
    notes: [
      'Calm and precise; violet reads as "intelligent" without the default SaaS blue.',
      'Iris sits far from every status hue, so badges and alerts stay unambiguous.',
      'Watch: violet is popular in AI tooling. The ink neutrals are what keep it from feeling generic.',
    ],
    neutral: { h: 268, c: 0.016, cDark: 0.016 },
    accent: { h: 287, c: 0.19, l: 0.52, dl: 0.7, dc: 0.15 },
    status: { info: 218 },
  },
  {
    id: 'spruce',
    name: 'Spruce',
    mood: 'Sage-gray neutrals with a deep spruce teal.',
    notes: [
      'Quiet, trustworthy and slightly natural: suits a security product without looking like a terminal.',
      'Spruce leans blue (≈218°); success moves to a yellower green and info to indigo.',
      'Watch: the inherent trade-off of teal. In light mode it sits close to success green (ΔE 14); labels and icons carry the meaning, but it is the weakest separation in the set.',
    ],
    neutral: { h: 175, c: 0.014, cDark: 0.012 },
    accent: { h: 218, c: 0.1, l: 0.47, dl: 0.76, dc: 0.11 },
    status: { success: 138, info: 280 },
  },
  {
    id: 'plum',
    name: 'Plum',
    mood: 'Mauve-tinted grays with a dusky plum accent.',
    notes: [
      'The most distinctive option: warm, editorial and confident, unusual for enterprise tools.',
      'Plum leans violet (≈326°), well clear of danger red.',
      'Watch: in dark mode the lifted plum leans pink; judge it on the Console view.',
    ],
    neutral: { h: 330, c: 0.014, cDark: 0.014 },
    accent: { h: 326, c: 0.14, l: 0.45, dl: 0.72, dc: 0.14 },
  },
  {
    id: 'cobalt',
    name: 'Cobalt & Bone',
    mood: 'Warm paper neutrals with a saturated cobalt accent.',
    notes: [
      'Swiss-poster contrast: the warm neutrals stop cobalt from looking like default "link blue".',
      'Info moves to cyan so it never competes with the brand color.',
      'Watch: the closest to familiar enterprise blue; distinctiveness depends on the warm neutrals.',
    ],
    neutral: { h: 80, c: 0.016, cDark: 0.008 },
    accent: { h: 263, c: 0.21, l: 0.5, dl: 0.68, dc: 0.16 },
    status: { info: 200 },
  },
  {
    id: 'saffron',
    name: 'Midnight Saffron',
    mood: 'Navy-tinted neutrals with a warm saffron gold.',
    notes: [
      'Keeps the warmth of the current brand but trades industrial graphite for a deep, refined navy.',
      'Saffron is pushed toward yellow (≈94°) and warning toward red-orange (≈40°), roughly doubling the brand-to-warning distance of the current amber.',
      'Watch: yellow fills need dark text, so primary buttons read as bright and energetic.',
    ],
    neutral: { h: 258, c: 0.018, cDark: 0.03 },
    accent: { h: 94, c: 0.16, l: 0.84, dl: 0.85, dc: 0.16 },
    status: { warning: 40 },
  },
  {
    id: 'lichen',
    name: 'Lichen',
    mood: 'Near-neutral grays with an acid chartreuse accent.',
    notes: [
      'Contemporary and technical with a developer-tool edge, without the dark-terminal clichés.',
      'Accent text resolves to a deep olive in light mode so labels stay legible.',
      'Success shifts toward teal-green so it never reads as the brand.',
    ],
    neutral: { h: 140, c: 0.008, cDark: 0.008 },
    accent: { h: 124, c: 0.2, l: 0.87, dl: 0.88, dc: 0.2 },
    status: { success: 165 },
  },
  {
    id: 'ink',
    name: 'Monochrome Ink',
    mood: 'Cool near-neutral grays; the brand is ink itself, with no hue.',
    notes: [
      'The most restrained option: primary actions are solid ink, so status colors are the only hues in the product.',
      'Maximum separation from every status color, which suits dense operational screens.',
      'Watch: selection and the "accent" badge become gray; brand recognition moves to the logo and type.',
    ],
    neutral: { h: 255, c: 0.01, cDark: 0.008 },
    accent: { h: 255, c: 0.02, l: 0.24, dl: 0.93, dc: 0.012 },
  },
]

/**
 * Study 2: one neutral foundation for every option, so accents are judged
 * on identical ground. White surfaces, a faintly cool gray canvas in light
 * mode, and lifted, neutral charcoal (not near-black) in dark mode.
 */
const FOUNDATION: PaletteSpec['neutral'] = {
  h: 255,
  c: 0.006,
  cDark: 0.0025,
  // Charcoal: dark steps lifted ~0.03 L from the current near-black ramp.
  darkL: { 1000: 0.18, 950: 0.2, 925: 0.225, 900: 0.25, 850: 0.29, 800: 0.33 },
}

const accentSpecs: PaletteSpec[] = [
  {
    id: 'a-cobalt',
    name: 'Cobalt',
    mood: 'A clear, saturated true blue.',
    notes: [
      'The most familiar enterprise color: trustworthy and instantly readable as "interactive".',
      'Info follows the accent hue (a blue brand leaves no separate blue for info); success, warning and danger are unchanged.',
      'Watch: it is the least distinctive option, so brand recognition would rely on the logo, type and layout.',
    ],
    neutral: FOUNDATION,
    accent: { h: 256, c: 0.2, l: 0.55, dl: 0.69, dc: 0.17 },
    infoFollowsAccent: true,
  },
  {
    id: 'a-indigo',
    name: 'Indigo',
    mood: 'A deep, blue-leaning indigo.',
    notes: [
      'Darker and more saturated than cobalt in light mode: reads as serious and premium, and less like a default link color.',
      'Highest contrast for white labels in the set (≈8.8:1) and the strongest focus ring on white.',
      'Info follows the accent hue; success, warning and danger are unchanged.',
    ],
    neutral: FOUNDATION,
    accent: { h: 276, c: 0.2, l: 0.43, dl: 0.68, dc: 0.17 },
    infoFollowsAccent: true,
  },
  {
    id: 'a-iris',
    name: 'Iris',
    mood: 'A violet-leaning iris, lighter and warmer than indigo.',
    notes: [
      'The most expressive of the cool options; violet is distinctive without being loud.',
      'Info follows the accent hue; success, warning and danger are unchanged.',
      'Watch: violet is common in AI products, which may read as on-trend or as generic.',
    ],
    neutral: FOUNDATION,
    accent: { h: 298, c: 0.19, l: 0.54, dl: 0.73, dc: 0.15 },
    infoFollowsAccent: true,
  },
  {
    id: 'a-spruce',
    name: 'Spruce',
    mood: 'A deep blue-green teal.',
    notes: [
      'Calm and distinctive on a neutral base; it reads as "secure" without looking like a terminal.',
      'Info stays standard blue: a teal info would sit too close to success green.',
      'Watch: the accent itself sits close to success green in light mode (see the separation table); labels and icons carry the meaning.',
    ],
    neutral: FOUNDATION,
    accent: { h: 218, c: 0.1, l: 0.47, dl: 0.76, dc: 0.11 },
  },
  {
    id: 'a-ink',
    name: 'Monochrome Ink',
    mood: 'No brand hue: primary actions are solid ink. Chosen as the default (D13).',
    notes: [
      'Selected as Keyline\'s default theme. These are the values that now ship in src/tokens.',
      'Status colors become the only hues in the product, which makes problems stand out in dense screens.',
      'The largest separation from every status color in the set.',
      'Watch: selection and the "accent" badge become gray, so brand recognition moves to the logo and type.',
    ],
    neutral: FOUNDATION,
    accent: { h: 255, c: 0.02, l: 0.24, dl: 0.93, dc: 0.012 },
  },
  {
    id: 'a-amber',
    name: 'Amber (original accent)',
    mood: 'The original amber on the same neutral foundation, for reference.',
    notes: [
      'Isolates the accent from the warm graphite: compare it with the options above on identical ground.',
      'It still sits close to the warning orange (ΔE ≈ 15), which is the issue this study is trying to solve.',
    ],
    neutral: FOUNDATION,
    accent: { h: 80, c: 0.157, l: 0.768, dl: 0.822, dc: 0.158 },
  },
]

export const palettes: Palette[] = [
  ...accentSpecs.map((spec) => build(spec, 'accent')),
  {
    study: 'tinted',
    id: 'basalt',
    name: 'Basalt (original)',
    mood: 'Warm graphite with an amber accent: the original direction, for reference.',
    notes: [
      'The original Keyline tokens, frozen here when the system moved to Monochrome Ink (decision D13).',
    ],
    // Snapshot of the graphite and amber tokens before D13, resolved to hex.
    light: { 'canvas': '#f4f4f2', 'chrome': '#f4f4f2', 'surface': '#ffffff', 'surface-sunken': '#fafaf9', 'surface-raised': '#ffffff', 'surface-hover': '#ededea', 'surface-pressed': '#e4e4e0', 'field': '#ffffff', 'inverse': '#1c1c1b', 'fg': '#111110', 'fg-muted': '#5c5c55', 'fg-subtle': '#6e6e67', 'fg-disabled': '#a1a19a', 'fg-inverse': '#f4f4f2', 'line': '#e4e4e0', 'line-strong': '#d8d8d3', 'line-input': '#8f8f88', 'accent': '#e8a60c', 'accent-hover': '#f4bb2c', 'accent-pressed': '#c48a06', 'on-accent': '#0b0b0a', 'accent-subtle': '#fff9e8', 'accent-line': '#f8cd55', 'accent-text': '#6a4b07', 'focus': '#111110', 'success-subtle': '#eff8f1', 'success-line': '#b2dfbd', 'success-text': '#1b6336', 'success-solid': '#237c43', 'warning-subtle': '#fff3eb', 'warning-line': '#fbc49e', 'warning-text': '#983f0a', 'warning-solid': '#e0651a', 'danger-subtle': '#fef2f1', 'danger-line': '#f8c0ba', 'danger-text': '#982b20', 'danger-solid': '#bd3729', 'danger-solid-hover': '#982b20', 'on-danger': '#ffffff', 'info-subtle': '#eff5fe', 'info-line': '#bcd3f7', 'info-text': '#264f96', 'info-solid': '#2e62bd', 'neutral-subtle': '#ededea', 'neutral-line': '#d8d8d3', 'neutral-text': '#4b4b46' },
    dark: { 'canvas': '#0b0b0a', 'chrome': '#0b0b0a', 'surface': '#161615', 'surface-sunken': '#111110', 'surface-raised': '#1c1c1b', 'surface-hover': '#262624', 'surface-pressed': '#303030', 'field': '#111110', 'inverse': '#ededea', 'fg': '#ededea', 'fg-muted': '#a1a19a', 'fg-subtle': '#8f8f88', 'fg-disabled': '#66665f', 'fg-inverse': '#111110', 'line': '#262624', 'line-strong': '#303030', 'line-input': '#66665f', 'accent': '#f4bb2c', 'accent-hover': '#f8cd55', 'accent-pressed': '#e8a60c', 'on-accent': '#0b0b0a', 'accent-subtle': '#241b07', 'accent-line': '#6a4b07', 'accent-text': '#f8cd55', 'focus': '#f4bb2c', 'success-subtle': '#0b1d12', 'success-line': '#164829', 'success-text': '#84cd99', 'success-solid': '#349b57', 'warning-subtle': '#27130a', 'warning-line': '#6d2e0a', 'warning-text': '#f8a066', 'warning-solid': '#f2833a', 'danger-subtle': '#27100e', 'danger-line': '#6c2019', 'danger-text': '#f39a90', 'danger-solid': '#bd3729', 'danger-solid-hover': '#dc4c3c', 'on-danger': '#ffffff', 'info-subtle': '#0e192c', 'info-line': '#1e3b6c', 'info-text': '#8fb5f1', 'info-solid': '#6799ea', 'neutral-subtle': '#262624', 'neutral-line': '#303030', 'neutral-text': '#c2c2bc' },
    swatches: {
      light: ['#f4f4f2', '#111110', '#fff9e8', '#e8a60c'],
      dark: ['#0b0b0a', '#161615', '#241b07', '#f4bb2c'],
    },
  },
  ...specs.map((spec) => build(spec, 'tinted')),
]

export const studies: { id: Study; label: string; intro: string }[] = [
  {
    id: 'accent',
    label: 'Accent only',
    intro:
      'Five accents (plus the current amber for reference) on one identical neutral foundation. Only the accent and its interaction tokens change.',
  },
  {
    id: 'tinted',
    label: 'Full palettes',
    intro:
      '7 alternatives to the original graphite and amber, each with its own tinted neutrals. Only color tokens change; type, spacing and anatomy are identical.',
  },
]

/** CSS that re-points Keyline's semantic tokens. Specificity beats semantic.css in both modes. */
export function paletteCss(p: Palette) {
  if (!p.light || !p.dark) return ''
  const decl = (t: Tokens) =>
    Object.entries(t)
      .map(([k, v]) => `--color-${k}: ${v};`)
      .join('\n  ')
  return `:root:root {\n  ${decl(p.light)}\n}\n:root:root[data-theme="dark"], :root [data-theme="dark"][data-theme] {\n  ${decl(p.dark)}\n}`
}
