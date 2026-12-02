import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

import { base64ToBytes, bytesToBase64 } from './base64';
import { imagesDir, migrate } from './storage';
import { LoyaltyCard } from './types';

interface BackupFile {
  app: 'tasca';
  backupVersion: 1;
  exportedAt: string;
  data: { schemaVersion: number; cards: LoyaltyCard[] };
  images: Record<string, string>; // nome file → base64
}

function readImage(name?: string): string | null {
  if (!name) return null;
  try {
    const f = new File(imagesDir, name);
    return f.exists ? bytesToBase64(f.bytesSync()) : null;
  } catch {
    return null;
  }
}

export async function exportBackup(cards: LoyaltyCard[]): Promise<void> {
  const images: Record<string, string> = {};
  for (const c of cards) {
    for (const name of [c.frontImage, c.backImage]) {
      const b64 = readImage(name);
      if (name && b64) images[name] = b64;
    }
  }
  const payload: BackupFile = {
    app: 'tasca',
    backupVersion: 1,
    exportedAt: new Date().toISOString(),
    data: { schemaVersion: 1, cards },
    images,
  };
  const date = new Date().toISOString().slice(0, 10);
  const file = new File(Paths.cache, `tasca-backup-${date}.json`);
  if (file.exists) file.delete();
  file.create();
  file.writeSync(JSON.stringify(payload));
  await Sharing.shareAsync(file.uri, { mimeType: 'application/json', UTI: 'public.json', dialogTitle: 'Tasca backup' });
}

/** Restituisce le carte lette dal backup (già con immagini ripristinate), null se annullato. Lancia errore se non valido. */
export async function pickBackup(): Promise<LoyaltyCard[] | null> {
  const res = await DocumentPicker.getDocumentAsync({ type: ['application/json', 'text/plain', '*/*'], copyToCacheDirectory: true });
  if (res.canceled) return null;
  const text = await new File(res.assets[0].uri).text();
  const parsed = JSON.parse(text) as BackupFile;
  if (parsed?.app !== 'tasca' || !parsed.data) throw new Error('invalid');
  const { cards } = migrate(parsed.data);
  if (!imagesDir.exists) imagesDir.create({ intermediates: true, idempotent: true });
  for (const [name, b64] of Object.entries(parsed.images ?? {})) {
    if (!/^[\w.-]+$/.test(name)) continue; // evita percorsi malevoli
    const f = new File(imagesDir, name);
    if (f.exists) continue;
    f.create();
    f.writeSync(base64ToBytes(b64));
  }
  return cards;
}
