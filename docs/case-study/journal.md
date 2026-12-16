# Build journal

## 2026-12-16 — Setup and direction exploration
- Scaffolded Vite + React + TypeScript, Tailwind v4, React Aria Components and Storybook (with docs, a11y and Vitest addons).
- Built `explorations/directions.html`: three visual directions (Ledger, Meridian, Basalt) rendered on the *same* markup for a realistic service-identity list. Only CSS variables differ between them, which already proves out the token architecture: tabs, badges and table headers change character through tokens alone.
- Basalt finding: amber fails contrast as a focus ring on white, so the light theme uses an ink focus ring and the dark theme uses amber. This is an early example of tokens encoding an accessibility decision.
