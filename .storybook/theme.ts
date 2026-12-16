import { create } from 'storybook/theming'

const shared = {
  brandTitle: 'Keyline',
  brandUrl: './',
  brandTarget: '_self',
  fontBase: '"Geist Variable", ui-sans-serif, system-ui, sans-serif',
  fontCode: '"Geist Mono Variable", ui-monospace, monospace',
  colorPrimary: '#e8a60c',
  colorSecondary: '#946805',
  appBorderRadius: 6,
  inputBorderRadius: 4,
}

export const managerTheme = create({
  base: 'light',
  ...shared,
  appBg: '#f4f4f2',
  appContentBg: '#ffffff',
  appPreviewBg: '#f4f4f2',
  appBorderColor: '#e4e4e0',
  textColor: '#111110',
  textMutedColor: '#66665f',
  barBg: '#ffffff',
  barTextColor: '#66665f',
  barSelectedColor: '#946805',
  barHoverColor: '#111110',
  inputBg: '#ffffff',
  inputBorder: '#c2c2bc',
})

export const docsTheme = create({
  base: 'light',
  ...shared,
  appContentBg: '#ffffff',
  textColor: '#111110',
})
