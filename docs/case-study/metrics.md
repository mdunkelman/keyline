# Metrics (measured 2026-12-16; updated 2026-12-17)

| Metric | Value |
|---|---|
| Component folders | 19 (20 exported components incl. IconButton, SearchField) |
| Stories | 85 across 22 story files (Foundations/Showcase for the case-study hero; Foundations/Accent switcher for its live demo) |
| Interaction tests (`play` functions) | 34, including 2 end-to-end app flows |
| Accessibility | axe runs on all 85 stories and fails the run on violations; 12 stories render the dark theme |
| Test result | 85 / 85 passing (2026-12-17) |
| A11y issues found and fixed | 7 (see a11y-findings.md) |
| Semantic token declarations | 98 `--color-*` lines across light and dark |
| Brand layer | 9 `--kl-brand-*` variables per theme (accent-subtle-hover added in D14); the only place an accent is defined |
| Palette studies | 2 (7 tinted palettes; 6 accents on one shared foundation), applied to the real app and components |
| Hardcoded hex colors in components and app | 0 |
| Component source | ~1,440 lines (excluding stories) |
| Example app source | ~1,700 lines |
| App bundle | JS 636 kB (191 kB gzip) · CSS 53 kB (10.5 kB gzip), after D14 |
| Selection vs surface (ΔE) | 2.8 → 7.2 light, 3.4 → 6.3 dark (D14); leading rule 13.3:1 light, 11.5:1 dark |
| Case-study page | 8 sections; 20 real screenshots (re-cropped at 2x), 4 live demos, one 12 s keyboard recording (0.3 MB); 0 broken images, 0 console errors and no horizontal overflow at 1440 px and on iPhone 13 |
| Accent switcher | 6 accents × light and dark: 0 axe violations each (scripted run against the built Storybook) |

Not yet measured: Lighthouse scores for the deployed app (run after deploy).
