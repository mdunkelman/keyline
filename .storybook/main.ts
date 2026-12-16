import { defineMain } from '@storybook/react-vite/node';

export default defineMain({
  "stories": [
    "../src/**/*.mdx",
    "../src/**/*.stories.@(js|jsx|mjs|ts|tsx)"
  ],
  "addons": [
    "@storybook/addon-vitest",
    "@storybook/addon-a11y",
    "@storybook/addon-docs"
  ],
  "framework": "@storybook/react-vite",
  // Storybook 11 reads sidebar order from main.ts (it was `parameters.options.storySort` in preview).
  "storySorts": [
    { "order": ["Introduction", "Foundations", ["Color", "Typography", "Spacing & radius", "Elevation"], "Components", "Example app"] }
  ]
});