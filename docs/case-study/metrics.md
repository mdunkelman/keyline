# Metrics (measured 2026-12-16)

| Metric | Value |
|---|---|
| Component folders | 19 (20 exported components incl. IconButton, SearchField) |
| Stories | 82 across 20 story files |
| Interaction tests (`play` functions) | 33, including 2 end-to-end app flows |
| Accessibility | axe runs on all 82 stories and fails the run on violations; 11 stories render the dark theme |
| Test result | 82 / 82 passing (run twice in a row with no flakes) |
| A11y issues found and fixed | 7 (see a11y-findings.md) |
| Semantic token declarations | 98 `--color-*` lines across light and dark |
| Brand layer | 9 `--kl-brand-*` variables per theme (accent-subtle-hover added in D14); the only place an accent is defined |
| Palette studies | 2 (7 tinted palettes; 6 accents on one shared foundation), applied to the real app and components |
| Hardcoded hex colors in components and app | 0 |
| Component source | ~1,440 lines (excluding stories) |
| Example app source | ~1,700 lines |
| App bundle | JS 636 kB (191 kB gzip) · CSS 53 kB (10.5 kB gzip), after D14 |
| Selection vs surface (ΔE) | 2.8 → 7.2 light, 3.4 → 6.3 dark (D14); leading rule 13.3:1 light, 11.5:1 dark |

Not yet measured: Lighthouse scores for the deployed app (run after deploy).
