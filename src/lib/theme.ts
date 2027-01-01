export type ThemeName = 'light' | 'dark'

export interface ThemeColors {
  background: string
  foreground: string
  card: string
  border: string
  primary: string
  primaryForeground: string
  destructive: string
  destructiveSoft: string
  mutedForeground: string
  secondary: string
}

const lightColors: ThemeColors = {
  background: '#f7f6f2',
  foreground: '#151417',
  card: '#ffffff',
  border: '#ddd9d0',
  primary: '#f74c25',
  primaryForeground: '#ffffff',
  destructive: '#6f1d1b',
  destructiveSoft: '#f7e5e1',
  mutedForeground: '#605d68',
  secondary: '#efece5',
}

const darkColors: ThemeColors = {
  background: '#2b2b2b',
  foreground: '#fafafa',
  card: '#353535',
  border: '#525252',
  primary: '#f74c25',
  primaryForeground: '#ffffff',
  destructive: '#ff8a9a',
  destructiveSoft: '#4a2a2f',
  mutedForeground: '#a3a3a3',
  secondary: '#383838',
}

export function getColors(theme: ThemeName): ThemeColors {
  return theme === 'dark' ? darkColors : lightColors
}
