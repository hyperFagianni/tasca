import { useColorScheme } from 'react-native';

import { CategoryId } from './types';

/** Accento corallo, in armonia con l'icona (tasca di jeans su fondo corallo). */
export const ACCENT = '#FF6A4D';

const light = {
  isDark: false,
  // tinta "piatta" di riferimento (barre Android, schermate senza sfondo ambientale)
  background: '#F5F1EE',
  surface: 'rgba(255,255,255,0.72)',
  surfaceAlt: 'rgba(255,255,255,0.5)',
  text: '#0B0B0F',
  textSecondary: 'rgba(60,60,67,0.62)',
  textTertiary: 'rgba(60,60,67,0.38)',
  border: 'rgba(60,60,67,0.14)',
  accent: ACCENT,
  accentText: '#FFFFFF',
  denim: '#3B5B8C',
  danger: '#E5484D',
  star: '#F5A524',
  // Liquid Glass
  glassFill: 'rgba(255,255,255,0.55)',
  glassFillStrong: 'rgba(255,255,255,0.78)',
  glassEdgeLight: 'rgba(255,255,255,0.95)',
  glassEdgeDark: 'rgba(0,0,0,0.07)',
  specular: 'linear-gradient(135deg, rgba(255,255,255,0.45) 0%, rgba(255,255,255,0.08) 42%, rgba(255,255,255,0) 60%)',
  inputFill: 'rgba(118,118,128,0.10)',
  ambient: [
    'radial-gradient(circle at 0% 0%, rgba(255,150,110,0.30) 0%, rgba(255,150,110,0) 55%)',
    'radial-gradient(circle at 100% 100%, rgba(80,120,200,0.22) 0%, rgba(80,120,200,0) 60%)',
    'linear-gradient(180deg, #F7F1EC 0%, #EEF0F7 100%)',
  ].join(', '),
  shadowSm: '0px 1px 2px rgba(0,0,0,0.06), 0px 4px 12px rgba(0,0,0,0.06)',
  shadowMd: '0px 2px 4px rgba(0,0,0,0.06), 0px 10px 28px rgba(0,0,0,0.10)',
  shadowLg: '0px 4px 8px rgba(0,0,0,0.08), 0px 18px 48px rgba(0,0,0,0.18)',
  shadowAccent: '0px 4px 10px rgba(255,106,77,0.30), 0px 16px 36px rgba(255,106,77,0.28)',
};

const dark: typeof light = {
  isDark: true,
  background: '#07080C',
  surface: 'rgba(40,42,54,0.62)',
  surfaceAlt: 'rgba(255,255,255,0.08)',
  text: '#F5F5F7',
  textSecondary: 'rgba(235,235,245,0.62)',
  textTertiary: 'rgba(235,235,245,0.36)',
  border: 'rgba(255,255,255,0.12)',
  accent: '#FF8466',
  accentText: '#FFFFFF',
  denim: '#7EA2D8',
  danger: '#FF6B6B',
  star: '#FFC53D',
  glassFill: 'rgba(28,30,40,0.45)',
  glassFillStrong: 'rgba(36,38,50,0.72)',
  glassEdgeLight: 'rgba(255,255,255,0.22)',
  glassEdgeDark: 'rgba(0,0,0,0.35)',
  specular: 'linear-gradient(135deg, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0.03) 42%, rgba(255,255,255,0) 60%)',
  inputFill: 'rgba(118,118,128,0.24)',
  ambient: [
    'radial-gradient(circle at 0% 0%, rgba(80,92,170,0.38) 0%, rgba(80,92,170,0) 55%)',
    'radial-gradient(circle at 100% 100%, rgba(255,106,77,0.16) 0%, rgba(255,106,77,0) 60%)',
    'linear-gradient(180deg, #07080C 0%, #0E1220 100%)',
  ].join(', '),
  shadowSm: '0px 1px 2px rgba(0,0,0,0.30), 0px 4px 12px rgba(0,0,0,0.25)',
  shadowMd: '0px 2px 4px rgba(0,0,0,0.30), 0px 10px 28px rgba(0,0,0,0.40)',
  shadowLg: '0px 4px 8px rgba(0,0,0,0.35), 0px 18px 48px rgba(0,0,0,0.55)',
  shadowAccent: '0px 4px 10px rgba(255,132,102,0.30), 0px 16px 36px rgba(255,106,77,0.30)',
};

export type Theme = typeof light;

export function useTheme(): Theme {
  return useColorScheme() === 'dark' ? dark : light;
}

/** Raggi (sempre con curva continua "squircle", vedi `borderCurve`). */
export const RADIUS = { input: 14, panel: 22, code: 26, chip: 999 } as const;

/** Intensità della sfocatura (expo-blur, quando il vetro nativo di iOS 26 non è disponibile). */
export const BLUR = { bar: 40, panel: 30, button: 50 } as const;

/** Animazioni: molla per la pressione, durata per le comparse. */
export const MOTION = { pressScale: 0.96, spring: { stiffness: 400, damping: 30, mass: 1 }, fade: 220 } as const;

/** Gerarchia tipografica (font di sistema: SF Pro su iOS). */
export const TYPE = {
  title: { fontSize: 28, fontWeight: '700', letterSpacing: -0.4 },
  headline: { fontSize: 17, fontWeight: '600', letterSpacing: -0.2 },
  body: { fontSize: 16, fontWeight: '400', letterSpacing: -0.1 },
  callout: { fontSize: 15, fontWeight: '500', letterSpacing: -0.1 },
  footnote: { fontSize: 13, fontWeight: '400', letterSpacing: 0 },
  caption: { fontSize: 12, fontWeight: '600', letterSpacing: 0.1 },
  section: { fontSize: 13, fontWeight: '600', letterSpacing: 0.6, textTransform: 'uppercase' },
} as const;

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
