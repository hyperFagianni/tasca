/** Formati di codice supportati (stessi nomi di expo-camera BarcodeType). */
export type CodeFormat =
  | 'qr'
  | 'ean13'
  | 'ean8'
  | 'upc_a'
  | 'upc_e'
  | 'code128'
  | 'code39'
  | 'code93'
  | 'itf14'
  | 'codabar'
  | 'pdf417'
  | 'aztec'
  | 'datamatrix'
  | 'none'; // solo numero, nessun codice grafico

export type CategoryId =
  | 'grocery'
  | 'fashion'
  | 'beauty'
  | 'pharmacy'
  | 'electronics'
  | 'home'
  | 'fuel'
  | 'food'
  | 'sport'
  | 'travel'
  | 'books'
  | 'other';

export interface LoyaltyCard {
  id: string;
  name: string;
  code: string;
  format: CodeFormat;
  color: string;
  category: CategoryId;
  /** Nome file (NON percorso assoluto: su iOS il percorso del container cambia tra un aggiornamento e l'altro). */
  frontImage?: string;
  backImage?: string;
  notes?: string;
  cardholder?: string;
  favorite: boolean;
  usageCount: number;
  lastUsedAt?: number;
  createdAt: number;
  updatedAt: number;
}

export type SortMode = 'smart' | 'name' | 'recent';

export interface Settings {
  maxBrightness: boolean;
  haptics: boolean;
  sortMode: SortMode;
}

export interface AppData {
  schemaVersion: number;
  cards: LoyaltyCard[];
  settings: Settings;
}

export const CURRENT_SCHEMA_VERSION = 1;

export const DEFAULT_SETTINGS: Settings = {
  maxBrightness: true,
  haptics: true,
  sortMode: 'smart',
};
