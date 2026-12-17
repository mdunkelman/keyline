// Exports Keyline's shipped tokens (src/tokens/*.css) to figma/tokens.json.
// The Figma library is built from this file, and later parity checks compare
// Figma's variables against it, so the CSS stays the single source of truth.
// Usage: node figma/export-tokens.mjs
import { readFileSync, writeFileSync } from 'node:fs'

const read = (f) => readFileSync(new URL(`../src/tokens/${f}`, import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
const decls = (block) => Object.fromEntries([...block.matchAll(/--([\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]))
const block = (css, selector) => {
  const i = css.indexOf(selector)
  if (i < 0) throw new Error(`missing ${selector}`)
  let depth = 0, start = css.indexOf('{', i)
  for (let j = start; j < css.length; j++) {
    if (css[j] === '{') depth++
    if (css[j] === '}' && --depth === 0) return css.slice(start + 1, j)
  }
}

const prim = decls(block(read('primitives.css'), ':root'))
const brandCss = read('brand.css')
const brand = { light: decls(block(brandCss, ':root')), dark: decls(block(brandCss, '[data-theme="dark"]')) }
const sem = read('semantic.css')
const theme = decls(block(sem, '@theme'))
const dark = decls(block(sem, '[data-theme="dark"]'))

// Primitives: { "gray/50": "#f3f4f6", ... }
const primitives = {}
for (const [k, v] of Object.entries(prim)) {
  const m = k.match(/^kl-(\w+)-(\d+)$/)
  if (m && v.startsWith('#')) primitives[`${m[1]}/${m[2]}`] = v.toLowerCase()
}

// A semantic value is a primitive alias ({ref}), a brand alias resolved to a primitive, or a raw color.
const resolve = (value, mode) => {
  const v = value.match(/^var\(--kl-brand-([\w-]+)\)$/)
  if (v) return resolve(brand[mode][`kl-brand-${v[1]}`], mode)
  const p = value.match(/^var\(--kl-(\w+)-(\d+)\)$/)
  if (p) return { ref: `${p[1]}/${p[2]}` }
  const rgb = value.match(/^rgb\((\d+) (\d+) (\d+) \/ ([\d.]+)\)$/)
  if (rgb) return { rgba: rgb.slice(1, 5).map(Number) }
  if (value === 'transparent' || value === 'currentColor') return null
  throw new Error(`unresolved ${value}`)
}

const color = { light: {}, dark: {} }
for (const [k, v] of Object.entries(theme)) {
  if (!k.startsWith('color-') || v === 'initial') continue
  const name = k.slice(6)
  const r = resolve(v, 'light')
  if (r) color.light[name] = r
}
for (const name of Object.keys(color.light)) {
  const d = dark[`color-${name}`]
  color.dark[name] = d ? resolve(d, 'dark') : color.light[name]
}

const px = (v) => Math.round(parseFloat(v) * (v.endsWith('rem') ? 16 : 1) * 100) / 100
const type = {}
for (const [k, v] of Object.entries(theme)) {
  const m = k.match(/^text-([\w]+)$/)
  if (m) type[m[1]] = { size: px(v), lineHeight: px(theme[`text-${m[1]}--line-height`]) }
}
const radius = Object.fromEntries(Object.entries(theme).filter(([k]) => k.startsWith('radius-')).map(([k, v]) => [k.slice(7), px(v)]))
const shadow = {
  light: Object.fromEntries(Object.entries(theme).filter(([k]) => k.startsWith('shadow-')).map(([k, v]) => [k.slice(7), v])),
  dark: Object.fromEntries(Object.entries(dark).filter(([k]) => k.startsWith('shadow-')).map(([k, v]) => [k.slice(7), v])),
}
const tracking = { tight: -2, label: 6 } // percent, from --tracking-tight (-0.02em) and --tracking-label (0.06em)
if (theme['tracking-tight'] !== '-0.02em' || theme['tracking-label'] !== '0.06em') throw new Error('tracking changed: update export')

const out = {
  source: 'src/tokens/primitives.css, brand.css, semantic.css',
  primitives, color, type, tracking, radius, shadow,
  spacing: [0, 1, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 24, 28, 32, 40, 48, 64], // Tailwind's 4px-based scale as used in Keyline
  fonts: { sans: 'Geist', mono: 'Geist Mono' },
}
writeFileSync(new URL('./tokens.json', import.meta.url), JSON.stringify(out, null, 1) + '\n')
console.log(`primitives ${Object.keys(primitives).length}, color ${Object.keys(color.light).length}×2, type ${Object.keys(type).length}, radius ${Object.keys(radius).length}, shadows ${Object.keys(shadow.light).length}`)
