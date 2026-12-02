import { toSVG } from 'bwip-js/generic';

import { CodeFormat } from './types';

export const FORMATS: { id: CodeFormat; label: string; is2D: boolean }[] = [
  { id: 'code128', label: 'Code 128', is2D: false },
  { id: 'ean13', label: 'EAN-13', is2D: false },
  { id: 'ean8', label: 'EAN-8', is2D: false },
  { id: 'upc_a', label: 'UPC-A', is2D: false },
  { id: 'upc_e', label: 'UPC-E', is2D: false },
  { id: 'code39', label: 'Code 39', is2D: false },
  { id: 'code93', label: 'Code 93', is2D: false },
  { id: 'itf14', label: 'ITF', is2D: false },
  { id: 'codabar', label: 'Codabar', is2D: false },
  { id: 'qr', label: 'QR Code', is2D: true },
  { id: 'pdf417', label: 'PDF417', is2D: true },
  { id: 'aztec', label: 'Aztec', is2D: true },
  { id: 'datamatrix', label: 'Data Matrix', is2D: true },
  { id: 'none', label: '—', is2D: false },
];

export function formatLabel(f: CodeFormat) {
  return FORMATS.find((x) => x.id === f)?.label ?? f;
}

export function is2D(f: CodeFormat) {
  return FORMATS.find((x) => x.id === f)?.is2D ?? false;
}

/** Normalizza il tipo restituito dallo scanner (può variare tra piattaforme/versioni). */
export function normalizeScannedType(type: string | number | undefined): CodeFormat {
  const t = String(type ?? '').toLowerCase().replace(/[^a-z0-9]/g, '');
  if (t.includes('qr')) return 'qr';
  if (t.includes('ean13')) return 'ean13';
  if (t.includes('ean8')) return 'ean8';
  if (t.includes('upce')) return 'upc_e';
  if (t.includes('upca') || t === 'upc') return 'upc_a';
  if (t.includes('code128')) return 'code128';
  if (t.includes('code39')) return 'code39';
  if (t.includes('code93')) return 'code93';
  if (t.includes('itf') || t.includes('interleaved')) return 'itf14';
  if (t.includes('codabar')) return 'codabar';
  if (t.includes('pdf417')) return 'pdf417';
  if (t.includes('aztec')) return 'aztec';
  if (t.includes('datamatrix')) return 'datamatrix';
  return 'code128';
}

/** Indovina il formato migliore per un codice inserito a mano. */
export function guessFormat(code: string): CodeFormat {
  const c = code.trim();
  if (/^\d{13}$/.test(c) && eanValid(c)) return 'ean13';
  if (/^\d{8}$/.test(c) && eanValid(c)) return 'ean8';
  if (/^\d{12}$/.test(c) && eanValid('0' + c)) return 'upc_a';
  if (c.length > 40 || /^https?:\/\//i.test(c)) return 'qr';
  return 'code128';
}

function eanValid(digits: string): boolean {
  const d = digits.split('').map(Number);
  const check = d.pop()!;
  const sum = d.reverse().reduce((acc, n, i) => acc + n * (i % 2 === 0 ? 3 : 1), 0);
  return (10 - (sum % 10)) % 10 === check;
}

function bcidFor(format: CodeFormat, code: string): string {
  switch (format) {
    case 'qr':
      return 'qrcode';
    case 'upc_a':
      return 'upca';
    case 'upc_e':
      return 'upce';
    case 'itf14':
      return /^\d{13,14}$/.test(code) ? 'itf14' : 'interleaved2of5';
    case 'codabar':
      return 'rationalizedCodabar';
    case 'aztec':
      return 'azteccode';
    default:
      return format;
  }
}

export interface RenderedBarcode {
  svg: string;
  width: number;
  height: number;
  format: CodeFormat;
  /** true se il formato originale non era codificabile ed è stato usato un formato alternativo */
  fallback: boolean;
}

const cache = new Map<string, RenderedBarcode | null>();

function tryRender(format: CodeFormat, code: string): RenderedBarcode | null {
  const bcid = bcidFor(format, code);
  const opts: any = { bcid, text: code, scale: 3, paddingwidth: 0, paddingheight: 0 };
  if (!is2D(format)) opts.height = 18;
  if (bcid === 'itf14' || bcid === 'interleaved2of5') opts.includecheck = false;
  if (bcid === 'interleaved2of5' && code.length % 2 === 1) return null;
  if (bcid === 'qrcode') opts.eclevel = 'M';
  const svg = toSVG(opts);
  const m = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(svg);
  if (!m) return null;
  return { svg, width: Number(m[1]), height: Number(m[2]), format, fallback: false };
}

/** Genera lo SVG del codice. Se il formato non accetta il contenuto, ripiega su Code128 / QR. */
export function renderBarcode(format: CodeFormat, code: string): RenderedBarcode | null {
  if (!code || format === 'none') return null;
  const key = format + '|' + code;
  if (cache.has(key)) return cache.get(key)!;
  let result: RenderedBarcode | null = null;
  const attempts: CodeFormat[] = [format, is2D(format) ? 'qr' : 'code128', 'qr'];
  for (let i = 0; i < attempts.length && !result; i++) {
    try {
      const r = tryRender(attempts[i], code);
      if (r) result = { ...r, fallback: i > 0 };
    } catch {
      // prova il prossimo
    }
  }
  cache.set(key, result);
  return result;
}
