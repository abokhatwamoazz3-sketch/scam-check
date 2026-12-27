/**
 * Design tokens. Direction: Apple Human Interface + Obsidian & Gold.
 * Components read colours from here only, never as raw hex values.
 */
import { useColorScheme } from 'react-native';

export interface Theme {
  bg: string;
  surface: string;
  surface2: string;
  border: string;
  text: string;
  textDim: string;
  accent: string;
  accentHi: string;
  accentDeep: string;
  onAccent: string;
  /** Risk colours are kept apart from the brand gold. */
  risk: { high: string; medium: string; low: string; none: string };
  riskTint: { high: string; medium: string; low: string; none: string };
}

const dark: Theme = {
  bg: '#0A0A0B',
  surface: '#121214',
  surface2: '#1B1B1F',
  border: '#2A2A30',
  text: '#F5F5F4',
  textDim: '#A1A1A6',
  accent: '#D4AF37',
  accentHi: '#F0D67A',
  accentDeep: '#8C6D1F',
  onAccent: '#0A0A0B',
  risk: { high: '#FF6B6B', medium: '#FFB547', low: '#9FB4FF', none: '#5FD39A' },
  riskTint: { high: '#2A1416', medium: '#2A2012', low: '#161B2A', none: '#12241B' },
};

const light: Theme = {
  bg: '#F7F6F2',
  surface: '#FFFFFF',
  surface2: '#F0EEE8',
  border: '#DEDBD2',
  text: '#141416',
  textDim: '#5E5E66',
  accent: '#8C6D1F',
  accentHi: '#A8841F',
  accentDeep: '#6B5316',
  onAccent: '#FFFFFF',
  risk: { high: '#B42318', medium: '#9A5B00', low: '#2E48A8', none: '#1E7A4C' },
  riskTint: { high: '#FDECEA', medium: '#FFF4E0', low: '#ECF0FD', none: '#E8F6EE' },
};

export function useTheme(): Theme {
  return useColorScheme() === 'light' ? light : dark;
}

/** 8-point spacing scale. */
export const space = { xs: 4, s: 8, m: 12, l: 16, xl: 24, xxl: 32, xxxl: 48 } as const;

/** Type scale: tracking tightens as size grows, leading loosens as size shrinks. */
export const type = {
  display: { fontSize: 34, lineHeight: 38, letterSpacing: -0.9, fontWeight: '700' as const },
  title: { fontSize: 22, lineHeight: 26, letterSpacing: -0.4, fontWeight: '700' as const },
  headline: { fontSize: 17, lineHeight: 22, letterSpacing: -0.2, fontWeight: '600' as const },
  body: { fontSize: 16, lineHeight: 24, letterSpacing: 0, fontWeight: '400' as const },
  callout: { fontSize: 15, lineHeight: 22, letterSpacing: 0, fontWeight: '400' as const },
  footnote: { fontSize: 13, lineHeight: 18, letterSpacing: 0.05, fontWeight: '400' as const },
  label: { fontSize: 12, lineHeight: 16, letterSpacing: 1.6, fontWeight: '600' as const },
};
