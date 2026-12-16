import { definePreview } from '@storybook/react-vite'
import addonA11y from '@storybook/addon-a11y'
import addonDocs from '@storybook/addon-docs'
import { useEffect } from 'react'
import '../src/index.css'
import { docsTheme } from './theme'

type Theme = 'light' | 'dark'

export default definePreview({
  addons: [addonA11y(), addonDocs()],
  globalTypes: {
    theme: {
      description: 'Keyline color theme',
      toolbar: {
        title: 'Theme',
        icon: 'contrast',
        items: [
          { value: 'light', title: 'Light', icon: 'sun' },
          { value: 'dark', title: 'Dark', icon: 'moon' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: 'light' },
  decorators: [
    (Story, context) => {
      const theme = (context.globals.theme ?? 'light') as Theme
      // Tokens are scoped to [data-theme]; setting it on <html> also themes portalled
      // overlays (menus, dialogs, tooltips) that render outside the story root.
      useEffect(() => {
        document.documentElement.dataset.theme = theme
      }, [theme])
      const fullscreen = context.parameters.layout === 'fullscreen'
      return (
        <div
          data-theme={theme}
          className={fullscreen ? 'min-h-screen bg-canvas text-fg' : 'rounded-lg bg-canvas p-6 text-fg'}
        >
          <Story />
        </div>
      )
    },
  ],
  parameters: {
    layout: 'padded',
    controls: { expanded: true, sort: 'requiredFirst' },
    a11y: {
      // Fail the test run on any axe violation.
      test: 'error',
      // React Aria's LiveAnnouncer is a visually hidden node used to make screen reader
      // announcements; after announcing, it can reference text that has unmounted. It isn't
      // user-facing content, so it's the only thing excluded.
      context: { include: ['body'], exclude: ['[data-live-announcer]'] },
    },
    backgrounds: { disable: true },
    docs: { theme: docsTheme, codePanel: true },
    options: {
      storySort: {
        order: ['Introduction', 'Foundations', ['Color', 'Typography', 'Spacing & radius', 'Elevation'], 'Components', 'Patterns'],
      },
    },
  },
})
