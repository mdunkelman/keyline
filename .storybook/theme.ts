import { create } from 'storybook/theming'

const shared = {
  brandTitle: 'Keyline',
  brandUrl: './',
  brandTarget: '_self',
  fontBase: '"Geist Variable", ui-sans-serif, system-ui, sans-serif',
  fontCode: '"Geist Mono Variable", ui-monospace, monospace',
  colorPrimary: '#192029',
  colorSecondary: '#192029',
  appBorderRadius: 6,
  inputBorderRadius: 4,
}

export const managerTheme = create({
  base: 'light',
  ...shared,
  appBg: '#f3f4f6',
  appContentBg: '#ffffff',
  appPreviewBg: '#f3f4f6',
  appBorderColor: '#e1e4e8',
  textColor: '#151617',
  textMutedColor: '#5a5c5d',
  barBg: '#ffffff',
  barTextColor: '#5a5c5d',
  barSelectedColor: '#192029',
  barHoverColor: '#151617',
  inputBg: '#ffffff',
  inputBorder: '#bfc2c5',
})

export const docsTheme = create({
  base: 'light',
  ...shared,
  appContentBg: '#ffffff',
  textColor: '#151617',
})
