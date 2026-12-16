import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Palette study: a standalone build that reuses Keyline's real components and
// app from ../../src, with token overrides injected per preview frame.
// Run from the repo root:  pnpm exec vite --config explorations/palettes/vite.config.ts
const here = fileURLToPath(new URL('.', import.meta.url))

export default defineConfig({
  root: here,
  base: './',
  plugins: [react(), tailwindcss()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: { input: { index: `${here}index.html`, preview: `${here}preview.html` } },
  },
  server: { fs: { allow: [fileURLToPath(new URL('../..', import.meta.url))] } },
})
