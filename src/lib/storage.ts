/**
 * Persistenza locale.
 *
 * I dati stanno in <Documents>/tasca/ :
 *  - data.json       → carte + impostazioni
 *  - data.bak.json   → copia della versione precedente (recupero in caso di file corrotto)
 *  - images/         → foto delle carte (riferite per NOME file, mai per percorso assoluto)
 *
 * La cartella Documents NON viene cancellata dagli aggiornamenti dell'app (né iOS né Android),
 * ed è inclusa nel backup automatico di iCloud (iOS) e Google (Android, allowBackup=true).
 * Lo schema ha un numero di versione: ogni modifica futura DEVE passare da `migrate()`.
 */
import { Directory, File, Paths } from 'expo-file-system';

import { AppData, CURRENT_SCHEMA_VERSION, DEFAULT_SETTINGS, LoyaltyCard } from './types';

const rootDir = new Directory(Paths.document, 'tasca');
export const imagesDir = new Directory(rootDir, 'images');
const dataFile = new File(rootDir, 'data.json');
const tmpFile = new File(rootDir, 'data.tmp.json');
const bakFile = new File(rootDir, 'data.bak.json');

function ensureDirs() {
  if (!rootDir.exists) rootDir.create({ intermediates: true, idempotent: true });
  if (!imagesDir.exists) imagesDir.create({ intermediates: true, idempotent: true });
}

export function emptyData(): AppData {
  return { schemaVersion: CURRENT_SCHEMA_VERSION, cards: [], settings: { ...DEFAULT_SETTINGS } };
}

/** Porta dati di qualunque versione precedente allo schema corrente. Non rimuovere mai rami vecchi. */
export function migrate(raw: any): AppData {
  if (!raw || typeof raw !== 'object') return emptyData();
  const cards: LoyaltyCard[] = Array.isArray(raw.cards) ? raw.cards.filter(isValidCard).map(normalizeCard) : [];
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    cards,
    settings: { ...DEFAULT_SETTINGS, ...(raw.settings ?? {}) },
  };
}

function isValidCard(c: any): boolean {
  return c && typeof c.id === 'string' && typeof c.name === 'string' && typeof c.code === 'string';
}

function normalizeCard(c: any): LoyaltyCard {
  const now = Date.now();
  return {
    id: c.id,
    name: c.name,
    code: c.code,
    format: c.format ?? 'code128',
    color: c.color ?? '#4F46E5',
    category: c.category ?? 'other',
    frontImage: c.frontImage || undefined,
    backImage: c.backImage || undefined,
    notes: c.notes || undefined,
    cardholder: c.cardholder || undefined,
    favorite: !!c.favorite,
    usageCount: Number(c.usageCount) || 0,
    lastUsedAt: c.lastUsedAt || undefined,
    createdAt: c.createdAt || now,
    updatedAt: c.updatedAt || now,
  };
}

function tryRead(file: File): AppData | null {
  try {
    if (!file.exists) return null;
    return migrate(JSON.parse(file.textSync()));
  } catch {
    return null;
  }
}

export function loadData(): AppData {
  ensureDirs();
  return tryRead(dataFile) ?? tryRead(bakFile) ?? emptyData();
}

/** Scrittura atomica: tmp → (backup del vecchio) → rinomina. */
export function saveData(data: AppData) {
  ensureDirs();
  if (tmpFile.exists) tmpFile.delete();
  tmpFile.create();
  tmpFile.writeSync(JSON.stringify(data));
  if (dataFile.exists) dataFile.copySync(bakFile, { overwrite: true });
  tmpFile.moveSync(dataFile, { overwrite: true });
}

export function imageUri(name?: string): string | undefined {
  if (!name) return undefined;
  return new File(imagesDir, name).uri;
}

export function deleteImage(name?: string) {
  if (!name) return;
  try {
    const f = new File(imagesDir, name);
    if (f.exists) f.delete();
  } catch {
    // ignora
  }
}

/** Copia un'immagine (uri temporaneo) nella cartella permanente e restituisce il nome del file. */
export async function persistImage(srcUri: string, prefix: string): Promise<string> {
  ensureDirs();
  const name = `${prefix}-${Date.now().toString(36)}.jpg`;
  await new File(srcUri).copy(new File(imagesDir, name));
  return name;
}

export function newId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}
