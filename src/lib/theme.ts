import { useColorScheme } from 'react-native';

import { CategoryId } from './types';

export const ACCENT = '#4F46E5';

const light = {
  background: '#F4F4F7',
  surface: '#FFFFFF',
  surfaceAlt: '#ECECF1',
  text: '#111114',
  textSecondary: '#6B6B76',
  border: '#DADAE2',
  accent: ACCENT,
  accentText: '#FFFFFF',
  danger: '#DC2626',
  star: '#F59E0B',
};

const dark: typeof light = {
  background: '#000000',
  surface: '#1C1C20',
  surfaceAlt: '#2A2A30',
  text: '#F5F5F7',
  textSecondary: '#A1A1AA',
  border: '#33333A',
  accent: '#818CF8',
  accentText: '#0B0B10',
  danger: '#F87171',
  star: '#FBBF24',
};

export type Theme = typeof light;

export function useTheme(): Theme {
  return useColorScheme() === 'dark' ? dark : light;
}

export const CARD_COLORS = [
  '#4F46E5', '#2563EB', '#0891B2', '#059669', '#16A34A', '#65A30D',
  '#CA8A04', '#EA580C', '#DC2626', '#DB2777', '#9333EA', '#475569',
  '#111827', '#B45309', '#0F766E', '#BE123C',
];

export const CATEGORY_ICONS: Record<CategoryId, string> = {
  grocery: 'cart-outline',
  fashion: 'shirt-outline',
  beauty: 'sparkles-outline',
  pharmacy: 'medkit-outline',
  electronics: 'phone-portrait-outline',
  home: 'hammer-outline',
  fuel: 'car-outline',
  food: 'restaurant-outline',
  sport: 'football-outline',
  travel: 'airplane-outline',
  books: 'book-outline',
  other: 'pricetag-outline',
};

export const CATEGORY_ORDER: CategoryId[] = [
  'grocery', 'fashion', 'beauty', 'pharmacy', 'electronics', 'home',
  'fuel', 'food', 'sport', 'travel', 'books', 'other',
];

/** Colore del testo leggibile sopra un dato colore di sfondo. */
export function readableOn(hex: string): string {
  const h = hex.replace('#', '');
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.62 ? '#111114' : '#FFFFFF';
}

export const CARD_RATIO = 1.586; // proporzioni ISO/IEC 7810 ID-1
