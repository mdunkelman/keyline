/**
 * Tiny OKLCH ↔ sRGB toolkit for the palette study.
 * Palettes are authored in OKLCH (perceptual lightness), then gamut-mapped
 * to sRGB hex by reducing chroma, so equal L reads as equal lightness
 * across hues — which keeps contrast predictable between palettes.
 */
export type LCH = { l: number; c: number; h: number }

const srgbToLinear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
const linearToSrgb = (v: number) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055)

function oklabToLinear(L: number, a: number, b: number): [number, number, number] {
  const l_ = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m_ = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s_ = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [
    4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_,
    -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_,
    -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_,
  ]
}

function lchToLinear({ l, c, h }: LCH) {
  const r = (h * Math.PI) / 180
  return oklabToLinear(l, c * Math.cos(r), c * Math.sin(r))
}

const inGamut = (rgb: number[]) => rgb.every((v) => v >= -0.0001 && v <= 1.0001)

/** OKLCH → hex, reducing chroma until the color fits in sRGB. */
export function toHex(color: LCH): string {
  let c = color.c
  let rgb = lchToLinear({ ...color, c })
  while (!inGamut(rgb) && c > 0) {
    c = Math.max(0, c - 0.002)
    rgb = lchToLinear({ ...color, c })
  }
  return (
    '#' +
    rgb
      .map((v) => Math.round(Math.min(1, Math.max(0, linearToSrgb(Math.min(1, Math.max(0, v))))) * 255))
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
  )
}

export function parseHex(hex: string): [number, number, number] {
  const h = hex.replace('#', '')
  const full = h.length === 3 ? [...h].map((x) => x + x).join('') : h.slice(0, 6)
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) / 255) as [number, number, number]
}

/** Parses the colors getComputedStyle returns: hex, rgb() or rgba(). Alpha is ignored. */
export function parseColor(value: string): [number, number, number] | null {
  const v = value.trim()
  if (v.startsWith('#')) return parseHex(v)
  const m = v.match(/rgba?\(([^)]+)\)/)
  if (!m) return null
  const parts = m[1].split(/[\s,/]+/).filter(Boolean).slice(0, 3).map(Number)
  return parts.map((p) => p / 255) as [number, number, number]
}

export function toOklch(hex: string): LCH {
  const [r, g, b] = parseHex(hex).map(srgbToLinear)
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  const c = Math.hypot(A, B)
  const h = ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360
  return { l: L, c, h }
}

export function luminance(rgb: [number, number, number]) {
  const [r, g, b] = rgb.map(srgbToLinear)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** WCAG 2.x contrast ratio. */
export function contrast(a: string | [number, number, number], b: string | [number, number, number]) {
  const la = luminance(typeof a === 'string' ? parseColor(a)! : a)
  const lb = luminance(typeof b === 'string' ? parseColor(b)! : b)
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)
}

/** Perceptual distance (ΔE OK, ×100) — used to check brand vs. warning separation. */
export function deltaE(a: string, b: string) {
  const p = toOklch(a)
  const q = toOklch(b)
  const ax = p.c * Math.cos((p.h * Math.PI) / 180)
  const ay = p.c * Math.sin((p.h * Math.PI) / 180)
  const bx = q.c * Math.cos((q.h * Math.PI) / 180)
  const by = q.c * Math.sin((q.h * Math.PI) / 180)
  return Math.hypot(p.l - q.l, ax - bx, ay - by) * 100
}

/**
 * Finds the lightness (moving from `start` toward `towards`) at which a color of
 * the given hue/chroma first reaches `target` contrast against every background.
 */
export function solveL(
  h: number,
  c: number,
  backgrounds: string[],
  target: number,
  start: number,
  towards: 'darker' | 'lighter',
): string {
  const step = towards === 'darker' ? -0.005 : 0.005
  for (let l = start; l > 0 && l < 1; l += step) {
    const hex = toHex({ l, c, h })
    if (backgrounds.every((bg) => contrast(hex, bg) >= target)) return hex
  }
  return towards === 'darker' ? '#000000' : '#ffffff'
}
