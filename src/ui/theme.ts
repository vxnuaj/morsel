import { Platform, useColorScheme } from 'react-native';

const light = {
  bg: '#F3F6F1',
  surface: '#FFFFFF',
  sunk: '#E6ECE3',
  ink: '#1C2620',
  muted: '#5B6A60',
  line: '#CFD9CC',
  accent: '#6A3D8F',
  accentInk: '#FFFFFF',
  accentSoft: '#ECE3F4',
  ok: '#2F7A4B',
  okSoft: '#DDEFE2',
  warn: '#A5620A',
  warnSoft: '#FBEBD2',
  bad: '#B3261E',
  badSoft: '#FBE0DD',
};

const dark: typeof light = {
  bg: '#121815',
  surface: '#1A221E',
  sunk: '#222C27',
  ink: '#E7EEE8',
  muted: '#9BAAA0',
  line: '#2F3B35',
  accent: '#C9A6E8',
  accentInk: '#1E1029',
  accentSoft: '#2E2338',
  ok: '#7FD39C',
  okSoft: '#1D3326',
  warn: '#F2B866',
  warnSoft: '#3A2B14',
  bad: '#FF8F86',
  badSoft: '#3E1C1A',
};

export type Palette = typeof light;

export function useColors(): Palette {
  return useColorScheme() === 'dark' ? dark : light;
}

export const fonts = {
  display: Platform.select({ ios: 'ui-rounded', default: undefined }),
  mono: Platform.select({ ios: 'ui-monospace', default: 'monospace' }),
};

export const space = { xs: 4, s: 8, m: 12, l: 16, xl: 24, xxl: 32 };
export const radius = { s: 8, m: 14, l: 20, pill: 999 };
