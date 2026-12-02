/**
 * Genera e verifica gli screenshot per l'App Store in italiano e inglese.
 *
 * Misure (App Store Connect › iPhone con Dynamic Island):
 *   - display medio  1206×2622  (obbligatoria)  → schermo 402×874 pt
 *   - display grande 1320×2868  (consigliata)   → schermo 440×956 pt
 * Ogni misura è disegnata alla risoluzione nativa del suo iPhone (niente ridimensionamenti).
 *
 * Le schermate sono ricostruite in HTML con gli stessi colori, misure, testi (src/lib/i18n.ts),
 * icone (Ionicons) e codici a barre (bwip-js) dell'app, poi fotografate con Chrome headless.
 * I nomi dei negozi sono di fantasia: niente marchi reali negli screenshot (linea guida Apple 5.2).
 *
 * Test di visualizzazione automatico: per ogni immagine controlla che nessun testo o elemento sia
 * tagliato, esca dallo schermo o finisca sotto la barra home, e che il PNG abbia la misura giusta.
 * Se trova problemi li elenca ed esce con errore.
 *
 * Uso:  node store/screenshots/generate.mjs
 * Output: store/screenshots/<it|en>/<medio-1206x2622|grande-1320x2868>/*.png
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const { toSVG } = require('bwip-js/node');

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..', '..');
const ICON_DIR = join(ROOT, 'node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons');
const GLYPHS = JSON.parse(readFileSync(join(ICON_DIR, 'glyphmaps/Ionicons.json'), 'utf8'));
const ICON_FONT = pathToFileURL(join(ICON_DIR, 'Fonts/Ionicons.ttf')).href;

const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
].filter(Boolean);
const CHROME = CHROME_CANDIDATES.find((p) => existsSync(p));
if (!CHROME) throw new Error('Chrome non trovato: imposta CHROME_PATH');

// ---- Tema (copiato da src/lib/theme.ts) ----
const LIGHT = {
  text: '#0B0B0F', textSecondary: 'rgba(60,60,67,0.62)', border: 'rgba(60,60,67,0.14)', accent: '#FF6A4D', accentText: '#FFFFFF', star: '#F5A524',
  glassFill: 'rgba(255,255,255,0.55)', glassFillStrong: 'rgba(255,255,255,0.78)', glassEdgeLight: 'rgba(255,255,255,0.95)', glassEdgeDark: 'rgba(0,0,0,0.07)',
  specular: 'linear-gradient(135deg, rgba(255,255,255,0.45) 0%, rgba(255,255,255,0.08) 42%, rgba(255,255,255,0) 60%)',
  inputFill: 'rgba(118,118,128,0.10)',
  ambient: 'radial-gradient(circle at 0% 0%, rgba(255,150,110,0.30) 0%, rgba(255,150,110,0) 55%), radial-gradient(circle at 100% 100%, rgba(80,120,200,0.22) 0%, rgba(80,120,200,0) 60%), linear-gradient(180deg, #F7F1EC 0%, #EEF0F7 100%)',
  shadowSm: '0px 1px 2px rgba(0,0,0,0.06), 0px 4px 12px rgba(0,0,0,0.06)',
  shadowMd: '0px 2px 4px rgba(0,0,0,0.06), 0px 10px 28px rgba(0,0,0,0.10)',
  shadowLg: '0px 4px 8px rgba(0,0,0,0.08), 0px 18px 48px rgba(0,0,0,0.18)',
  shadowAccent: '0px 4px 10px rgba(255,106,77,0.30), 0px 16px 36px rgba(255,106,77,0.28)',
};
const DARK = {
  text: '#F5F5F7', textSecondary: 'rgba(235,235,245,0.62)', border: 'rgba(255,255,255,0.12)', accent: '#FF8466', accentText: '#FFFFFF', star: '#FFC53D',
  glassFill: 'rgba(28,30,40,0.45)', glassFillStrong: 'rgba(36,38,50,0.72)', glassEdgeLight: 'rgba(255,255,255,0.22)', glassEdgeDark: 'rgba(0,0,0,0.35)',
  specular: 'linear-gradient(135deg, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0.03) 42%, rgba(255,255,255,0) 60%)',
  inputFill: 'rgba(118,118,128,0.24)',
  ambient: 'radial-gradient(circle at 0% 0%, rgba(80,92,170,0.38) 0%, rgba(80,92,170,0) 55%), radial-gradient(circle at 100% 100%, rgba(255,106,77,0.16) 0%, rgba(255,106,77,0) 60%), linear-gradient(180deg, #07080C 0%, #0E1220 100%)',
  shadowSm: '0px 1px 2px rgba(0,0,0,0.30), 0px 4px 12px rgba(0,0,0,0.25)',
  shadowMd: '0px 2px 4px rgba(0,0,0,0.30), 0px 10px 28px rgba(0,0,0,0.40)',
  shadowLg: '0px 4px 8px rgba(0,0,0,0.35), 0px 18px 48px rgba(0,0,0,0.55)',
  shadowAccent: '0px 4px 10px rgba(255,132,102,0.30), 0px 16px 36px rgba(255,106,77,0.30)',
};
const CARD_SPECULAR = 'linear-gradient(135deg, rgba(255,255,255,0.32) 0%, rgba(255,255,255,0.06) 38%, rgba(255,255,255,0) 55%)';
const CARD_COLORS = ['#4F46E5', '#2563EB', '#0891B2', '#059669', '#16A34A', '#65A30D', '#CA8A04', '#EA580C', '#DC2626', '#DB2777', '#9333EA', '#475569', '#111827', '#B45309', '#0F766E', '#BE123C'];
const CATEGORY_ICONS = { grocery: 'cart-outline', fashion: 'shirt-outline', beauty: 'sparkles-outline', pharmacy: 'medkit-outline', electronics: 'phone-portrait-outline', home: 'hammer-outline', fuel: 'car-outline', food: 'restaurant-outline', sport: 'football-outline', travel: 'airplane-outline', books: 'book-outline', other: 'pricetag-outline' };
const CATEGORY_ORDER = Object.keys(CATEGORY_ICONS);
const CARD_RATIO = 1.586;

function readableOn(hex) {
  const h = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.62 ? '#111114' : '#FFFFFF';
}

// ---- Testi (da src/lib/i18n.ts) + titoli promozionali ----
const L = {
  it: {
    appName: 'Tasca', search: 'Cerca carte', all: 'Tutte', favorites: 'Preferite', sortSmart: 'Più usate', sortName: 'A–Z', sortRecent: 'Recenti',
    cardsCount: (n) => `${n} carte`, edit: 'Modifica', share: 'Condividi', favorite: 'Preferita', tapToCopy: 'Tocca il numero per copiarlo',
    usedTimes: (n) => `Usata ${n} volte`, scanTitle: 'Scansiona carta', scanHint: 'Inquadra il codice a barre o il QR code della carta',
    fromPhoto: 'Da foto', manualEntry: 'Inserisci a mano', newCard: 'Nuova carta', cancel: 'Annulla', save: 'Salva', storeName: 'Nome negozio',
    cardNumber: 'Numero / codice', format: 'Formato codice', formatAuto: 'rilevato in automatico', formatChange: 'Cambia', color: 'Colore', category: 'Categoria', settings: 'Impostazioni', display: 'Visualizzazione',
    maxBrightness: 'Luminosità massima', maxBrightnessHint: 'Alza la luminosità quando mostri una carta, per una lettura più facile alla cassa.',
    haptics: 'Vibrazione', hapticsHint: 'Feedback tattile durante la scansione.', backupSection: 'Backup e ripristino',
    autoBackupInfoIos: 'Le tue carte restano sul telefono e non vengono cancellate dagli aggiornamenti. Sono incluse nel backup iCloud del dispositivo (Impostazioni › il tuo nome › iCloud › Backup iCloud).',
    exportBackup: 'Esporta backup', exportBackupHint: 'Crea un file con tutte le carte e le foto: salvalo su Drive, iCloud o mandalo a te stesso.',
    importBackup: 'Importa backup', importBackupHint: 'Ripristina le carte da un file di backup di Tasca (quelle già presenti non vengono duplicate).',
    about: 'Informazioni', version: 'Versione', privacyText: 'Tasca funziona senza account e senza server: i dati restano solo sul tuo dispositivo e nei backup che scegli tu.',
    categories: { grocery: 'Spesa', fashion: 'Moda', beauty: 'Bellezza', pharmacy: 'Farmacia', electronics: 'Elettronica', home: 'Casa e fai da te', fuel: 'Carburante', food: 'Ristoranti e bar', sport: 'Sport', travel: 'Viaggi', books: 'Libri e cultura', other: 'Altro' },
    holder: 'Mario Rossi', notes: 'Punti in scadenza il 31 marzo. Sconto 10% ogni martedì.',
    stores: ['SuperSole', 'Rosa Beauty', 'TechPoint', 'Mercato Bio', 'Sport Arena', 'Farmacia Blu', 'Pagina 12', 'Casa Brico', 'Caffè Aurora', 'Moda Urbana', 'Benzina Più', 'Viaggi Sud'],
    heads: [
      ['Tutte le tue carte fedeltà,', 'sempre in tasca'],
      ['Alla cassa', 'basta un tocco'],
      ['Inquadra il codice', 'e la carta è pronta'],
      ['Organizzala', 'come vuoi tu'],
      ['Niente account,', 'niente pubblicità'],
    ],
    subs: [
      'Il portafoglio finalmente leggero',
      'Codice grande e luminosità al massimo',
      'Codici a barre e QR letti in un istante',
      'Colori, categorie, foto e note',
      'Le tue carte restano solo sul tuo telefono',
    ],
  },
  en: {
    appName: 'Tasca', search: 'Search cards', all: 'All', favorites: 'Favorites', sortSmart: 'Most used', sortName: 'A–Z', sortRecent: 'Recent',
    cardsCount: (n) => `${n} cards`, edit: 'Edit', share: 'Share', favorite: 'Favorite', tapToCopy: 'Tap the number to copy it',
    usedTimes: (n) => `Used ${n} times`, scanTitle: 'Scan card', scanHint: 'Point the camera at the card barcode or QR code',
    fromPhoto: 'From photo', manualEntry: 'Enter manually', newCard: 'New card', cancel: 'Cancel', save: 'Save', storeName: 'Store name',
    cardNumber: 'Number / code', format: 'Code format', formatAuto: 'detected automatically', formatChange: 'Change', color: 'Color', category: 'Category', settings: 'Settings', display: 'Display',
    maxBrightness: 'Maximum brightness', maxBrightnessHint: 'Raise brightness when showing a card, for easier scanning at checkout.',
    haptics: 'Haptics', hapticsHint: 'Haptic feedback while scanning.', backupSection: 'Backup & restore',
    autoBackupInfoIos: 'Your cards stay on your phone and are never erased by updates. They are included in your device iCloud Backup.',
    exportBackup: 'Export backup', exportBackupHint: 'Create a file with all cards and photos: save it to Drive, iCloud or send it to yourself.',
    importBackup: 'Import backup', importBackupHint: 'Restore cards from a Tasca backup file (existing cards are not duplicated).',
    about: 'About', version: 'Version', privacyText: 'Tasca works with no account and no server: your data stays on your device and in the backups you choose.',
    categories: { grocery: 'Groceries', fashion: 'Fashion', beauty: 'Beauty', pharmacy: 'Pharmacy', electronics: 'Electronics', home: 'Home & DIY', fuel: 'Fuel', food: 'Food & drinks', sport: 'Sport', travel: 'Travel', books: 'Books & culture', other: 'Other' },
    holder: 'Alex Morgan', notes: 'Points expire on March 31. 10% off every Tuesday.',
    stores: ['SunMart', 'Rose Beauty', 'TechPoint', 'Green Market', 'Sport Arena', 'Blue Pharmacy', 'Page 12', 'Home Tools', 'Aurora Café', 'Urban Style', 'FuelPlus', 'TravelSouth'],
    heads: [
      ['All your loyalty cards,', 'right in your pocket'],
      ['At checkout,', 'just one tap'],
      ['Point the camera,', 'your card is ready'],
      ['Organize it', 'your way'],
      ['No account.', 'No ads.'],
    ],
    subs: [
      'A lighter wallet, finally',
      'Big barcode, maximum brightness',
      'Barcodes and QR codes read instantly',
      'Colors, categories, photos and notes',
      'Your cards stay on your phone only',
    ],
  },
};


// Carte demo: [indice nome, colore, categoria, preferita]
const DEMO = [
  [0, '#16A34A', 'grocery', true], [1, '#DB2777', 'beauty', true], [2, '#111827', 'electronics', false],
  [3, '#65A30D', 'grocery', false], [4, '#0891B2', 'sport', false], [5, '#2563EB', 'pharmacy', false],
  [6, '#B45309', 'books', false], [7, '#EA580C', 'home', false], [8, '#BE123C', 'food', false],
  [9, '#9333EA', 'fashion', false], [10, '#CA8A04', 'fuel', false], [11, '#0F766E', 'travel', false],
];

/**
 * Dimensioni richieste da App Store Connect (PNG RGB, senza trasparenza).
 * w/h = punti logici dell'iPhone di riferimento; ×3 = pixel dello screenshot.
 */
const SIZES = [
  { dir: 'medio-1206x2622', w: 402, h: 874, label: 'iPhone con Dynamic Island (display medio)' },
  { dir: 'grande-1320x2868', w: 440, h: 956, label: 'iPhone con Dynamic Island (display grande)' },
];

// Dispositivo corrente (impostato prima di generare ogni pagina)
let D = SIZES[0];
const HOME_INDICATOR_ZONE = 34; // pt in basso riservati alla barra home: nessun contenuto deve finirci sotto

// ---- Utilità ----
const icon = (name, size, color, extra = '') =>
  `<span class="ion" style="font-size:${size}px;color:${color};${extra}">&#${GLYPHS[name]};</span>`;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

function ean13(d12) {
  const sum = [...d12].reduce((s, c, i) => s + Number(c) * (i % 2 ? 3 : 1), 0);
  return d12 + ((10 - (sum % 10)) % 10);
}

/** Come BarcodeView: SVG nero su bianco con quiet zone. */
function barcode(bcid, text, maxWidth) {
  const svg = toSVG({ bcid, text, scale: 3, paddingwidth: 0, paddingheight: 0, ...(bcid === 'qrcode' ? { eclevel: 'M' } : { height: 18 }) });
  const [, vw, vh] = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(svg).map(Number);
  const twoD = bcid === 'qrcode';
  const pad = twoD ? 16 : 20;
  const inner = maxWidth - pad * 2;
  let w = inner, h;
  if (twoD) { w = Math.min(inner, 260); h = (vh / vw) * w; } else { h = Math.min(Math.max((vh / vw) * w, 90), 140); }
  const sized = svg.replace('<svg ', `<svg width="${w}" height="${h}" preserveAspectRatio="${twoD ? 'xMidYMid meet' : 'none'}" `);
  return `<div class="chk" style="background:#fff;border-radius:12px;padding:${pad}px;display:flex;justify-content:center">${sized}</div>`;
}

function initials(name) {
  const w = name.trim().split(/\s+/);
  return w.length === 1 ? w[0].slice(0, 2).toUpperCase() : (w[0][0] + w[1][0]).toUpperCase();
}

/** Come CardFace: angoli squircle, ombra morbida, riflesso diagonale, bordo luminoso. */
function cardFace(name, color, width, favorite = false) {
  const h = width / CARD_RATIO;
  const small = width < 160;
  const fs = small ? (name.length > 10 ? 13 : 18) : 28;
  const label = name.length > 14 && small ? initials(name) : name;
  const r = Math.round(width * 0.09);
  return `<div class="chk" style="position:relative;width:${width}px;height:${h}px;border-radius:${r}px;box-shadow:${small ? LIGHT.shadowMd : LIGHT.shadowLg}">
    <div style="position:absolute;inset:0;border-radius:${r}px;background:${color};overflow:hidden;display:flex;align-items:center;justify-content:center">
      <div class="fit-text" style="position:relative;color:${readableOn(color)};font-size:${fs}px;font-weight:700;letter-spacing:-.2px;text-align:center;padding:0 8px;line-height:1.15;max-width:100%">${esc(label)}</div>
    </div>
    <div style="position:absolute;inset:0;border-radius:${r}px;background:${CARD_SPECULAR}"></div>
    <div style="position:absolute;inset:0;border-radius:${r}px;border:1px solid;border-color:rgba(255,255,255,.55) rgba(0,0,0,.10) rgba(0,0,0,.14) rgba(255,255,255,.40)"></div>
    ${favorite ? `<div style="position:absolute;top:5px;right:5px;background:rgba(255,255,255,.92);border-radius:10px;padding:2px;display:flex;box-shadow:0 1px 3px rgba(0,0,0,.2)">${icon('star', small ? 10 : 14, '#F59E0B')}</div>` : ''}
  </div>`;
}

/** Stile CSS di una superficie in vetro (come GlassSurface). */
const glass = (th, r, { strong = false, shadow = th.shadowSm } = {}) =>
  `border-radius:${r}px;background:${th.specular},${strong ? th.glassFillStrong : th.glassFill};-webkit-backdrop-filter:blur(30px) saturate(180%);backdrop-filter:blur(30px) saturate(180%);border:1px solid;border-color:${th.glassEdgeLight} ${th.glassEdgeDark} ${th.glassEdgeDark} ${th.glassEdgeLight};box-shadow:${shadow || 'none'};`;

function chip(th, label, selected, iconName) {
  const fg = selected ? th.accentText : th.text;
  const look = selected
    ? `background:${th.specular},${th.accent};border:1px solid;border-color:rgba(255,255,255,.5) rgba(0,0,0,.08) rgba(0,0,0,.08) rgba(255,255,255,.5);box-shadow:${th.shadowAccent};border-radius:18px;`
    : glass(th, 18, { strong: true });
  return `<div class="chk" style="display:inline-flex;align-items:center;flex-shrink:0;padding:7px 14px;${look}margin:0 8px 8px 0">
    ${iconName ? icon(iconName, 14, fg, 'margin-right:5px') : ''}<span style="color:${fg};font-size:15px;font-weight:${selected ? 600 : 500};letter-spacing:-.1px;white-space:nowrap">${esc(label)}</span></div>`;
}

function statusBar(color) {
  return `<div style="position:absolute;top:0;left:0;right:0;height:54px;z-index:5;display:flex;align-items:center;justify-content:space-between;padding:6px 30px 0 50px;color:${color}">
    <span style="font-size:17px;font-weight:600;letter-spacing:-.2px">9:41</span>
    <span style="display:flex;gap:6px;align-items:center">
      <svg width="19" height="12" viewBox="0 0 19 12"><g fill="${color}"><rect x="0" y="8" width="3.2" height="4" rx="1"/><rect x="5" y="5.5" width="3.2" height="6.5" rx="1"/><rect x="10" y="3" width="3.2" height="9" rx="1"/><rect x="15" y="0" width="3.2" height="12" rx="1"/></g></svg>
      <svg width="17" height="12" viewBox="0 0 17 12"><path fill="${color}" d="M8.5 2.2c2.3 0 4.4.9 6 2.4l1.2-1.2C13.8 1.5 11.3.4 8.5.4S3.2 1.5 1.3 3.4l1.2 1.2c1.6-1.5 3.7-2.4 6-2.4zm0 3.5c1.4 0 2.6.5 3.6 1.4l1.2-1.2C12 4.7 10.3 4 8.5 4S5 4.7 3.7 5.9l1.2 1.2c1-.9 2.2-1.4 3.6-1.4zm0 3.5c.5 0 1 .2 1.3.5L8.5 11 7.2 9.7c.3-.3.8-.5 1.3-.5z"/></svg>
      <svg width="27" height="13" viewBox="0 0 27 13"><rect x=".5" y=".5" width="23" height="12" rx="3.5" fill="none" stroke="${color}" opacity=".4"/><rect x="2" y="2" width="20" height="9" rx="2" fill="${color}"/><path d="M25 4.5v4c.8-.3 1.3-1.1 1.3-2s-.5-1.7-1.3-2z" fill="${color}" opacity=".5"/></svg>
    </span></div>
  <div style="position:absolute;top:11px;left:50%;transform:translateX(-50%);width:124px;height:36px;background:#000;border-radius:20px;z-index:6"></div>`;
}

const homeIndicator = (color) =>
  `<div style="position:absolute;bottom:8px;left:50%;transform:translateX(-50%);width:140px;height:5px;border-radius:3px;background:${color};z-index:6"></div>`;

/** Pulsante in vetro (come GlassButton / barre native di iOS 26). */
const glassBtn = (th, inner, { pill = false, size = 44 } = {}) =>
  `<div class="chk" style="height:${size}px;min-width:${size}px;${glass(th, size / 2, { strong: true })}display:flex;align-items:center;justify-content:center;${pill ? 'padding:0 16px;' : ''}">${inner}</div>`;

const ambient = (th) => `<div style="position:absolute;inset:0;background:${th.ambient}"></div>`;

/*
 * Classi usate dal layout automatico e dal test (vedi FIT_AND_CHECK):
 *  .fit-row  riga a scorrimento orizzontale: i figli che non entrano interi vengono nascosti
 *  .blk      blocco verticale: se finisce sotto la zona sicura (barra home) viene nascosto, insieme ai successivi
 *  .chk      elemento che deve essere visibile per intero
 */

// ---- Schermate (D.w × D.h punti) ----
function screenHome(t) {
  const th = LIGHT;
  const H_PAD = 16, GAP = 14;
  const tile = Math.floor((D.w - H_PAD * 2 - GAP * 2) / 3);
  const cards = DEMO.map(([i, color, cat, fav]) => ({ name: t.stores[i], color, cat, fav }));
  const used = CATEGORY_ORDER.filter((c) => cards.some((k) => k.cat === c));
  const grid = cards.map((c) => `<div class="blk" style="width:${tile}px;margin-bottom:20px">${cardFace(c.name, c.color, tile, c.fav)}
      <div class="fit-text" style="font-size:12.5px;font-weight:600;letter-spacing:.1px;margin-top:8px;text-align:center;color:${th.text};white-space:nowrap">${esc(c.name)}</div></div>`).join('');
  const seg = (label, on) => `<span style="padding:6px 11px;border-radius:13px;font-size:12px;font-weight:600;white-space:nowrap;${on ? `background:${th.accent};color:${th.accentText};box-shadow:${th.shadowAccent}` : `color:${th.textSecondary}`}">${label}</span>`;
  const searchBottom = HOME_INDICATOR_ZONE + 2;
  return `<div class="screen">
    ${ambient(th)}
    ${statusBar('#000')}
    <div style="position:absolute;top:58px;right:16px;z-index:4">${glassBtn(th, icon('settings-outline', 22, th.text))}</div>
    <div style="position:absolute;top:112px;left:0;right:0">
      <div class="fit-row" style="display:flex;margin:0 16px;padding-top:6px">${chip(th, t.all, true)}${chip(th, t.favorites, false, 'star')}${used.map((c) => chip(th, t.categories[c], false, CATEGORY_ICONS[c])).join('')}</div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin:6px 0 18px;padding:0 16px">
        <span style="color:${th.textSecondary};font-size:13px;font-weight:500">${t.cardsCount(cards.length)}</span>
        <span class="chk" style="display:flex;padding:3px;${glass(th, 16)}">${seg(t.sortSmart, true)}${seg(t.sortName)}${seg(t.sortRecent)}</span>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:0 ${GAP}px;padding:0 ${H_PAD}px">${grid}</div>
    </div>
    <div class="chk" style="position:absolute;right:22px;bottom:${searchBottom + 72}px;width:62px;height:62px;border-radius:31px;background:linear-gradient(180deg,rgba(255,255,255,.22) 0%,rgba(255,255,255,0) 55%),${th.accent};border:1px solid;border-color:rgba(255,255,255,.6) rgba(0,0,0,.08) rgba(0,0,0,.1) rgba(255,255,255,.5);display:flex;align-items:center;justify-content:center;box-shadow:${th.shadowAccent};z-index:4">${icon('add', 32, th.accentText)}</div>
    <div class="chk" style="position:absolute;left:24px;right:24px;bottom:${searchBottom}px;height:50px;${glass(th, 25, { strong: true, shadow: th.shadowMd })}display:flex;align-items:center;padding:0 16px;color:#8A8A8E;font-size:17px;z-index:4">
      ${icon('search', 19, th.text, 'margin-right:10px')}<span style="flex:1">${t.search}</span>${icon('mic', 18, '#8A8A8E')}</div>
    ${homeIndicator('#000')}
  </div>`;
}

function navBar(th, { back, title }) {
  return `<div style="position:absolute;top:58px;left:16px;right:16px;height:44px;display:flex;align-items:center;justify-content:space-between;z-index:4">
    ${back ? glassBtn(th, `${icon('chevron-back', 22, th.text)}<span style="color:${th.text};font-size:17px;margin:0 6px 0 2px">${esc(back)}</span>`, { pill: true }) : '<span></span>'}
    <span style="position:absolute;left:0;right:0;text-align:center;font-size:17px;font-weight:600;color:${th.text};pointer-events:none">${esc(title)}</span>
    <span></span>
  </div>`;
}

function screenDetail(t) {
  const th = LIGHT;
  const cw = Math.min(D.w, 520) - 32;
  const code = ean13('801234567890');
  const action = (ic, label, color) => `<div class="chk" style="flex:1;display:flex;flex-direction:column;align-items:center;padding:14px 0;${glass(th, 20)}">
      ${icon(ic, 22, color ?? th.accent)}<span style="font-size:12px;font-weight:600;margin-top:5px;color:${th.text}">${label}</span></div>`;
  return `<div class="screen">
    ${ambient(th)}
    ${statusBar('#000')}
    ${navBar(th, { back: t.appName, title: t.stores[0] })}
    <div style="padding:118px 16px 0;display:flex;flex-direction:column;align-items:center">
      <div class="blk chk" style="width:${cw}px;padding:8px;${glass(th, 34, { shadow: th.shadowLg })}">
        <div style="background:#fff;border-radius:26px;border:0.5px solid rgba(0,0,0,.08);padding:16px 2px 18px;display:flex;flex-direction:column;align-items:center">
          <div style="display:flex;align-items:center;margin-bottom:6px"><span style="width:10px;height:10px;border-radius:5px;background:#16A34A;margin-right:8px"></span><span style="color:#0B0B0F;font-size:19px;font-weight:700;letter-spacing:-.3px">${esc(t.stores[0])}</span></div>
          ${barcode('ean13', code.slice(0, 12), cw - 20)}
          <div style="color:#0B0B0F;font-size:21px;font-weight:600;letter-spacing:2.5px;margin-top:8px;font-variant-numeric:tabular-nums">${code}</div>
          <div style="display:flex;align-items:center;gap:4px;margin-top:4px">${icon('copy-outline', 13, '#8E8E93')}<span style="color:#8E8E93;font-size:12px;font-weight:500">${t.tapToCopy}</span></div>
          <div style="color:#3A3A3C;font-size:14px;font-weight:500;margin-top:8px">${t.holder}</div>
        </div>
      </div>
      <div class="blk" style="display:flex;gap:12px;width:${cw}px;margin:18px 0">${action('star', t.favorite, th.star)}${action('share-outline', t.share)}${action('create-outline', t.edit)}</div>
      <div class="blk" style="margin-top:8px">${cardFace(t.stores[0], '#16A34A', Math.min(cw, 260))}</div>
      <div class="blk" style="width:${cw}px;margin-top:20px;display:flex;align-items:center;justify-content:center;color:${th.textSecondary};font-size:13px">${icon('cart-outline', 16, th.textSecondary)}<span style="margin-left:4px">${t.categories.grocery} · ${t.usedTimes(24)}</span></div>
      <div class="blk chk" style="width:${cw}px;margin-top:14px;padding:16px;${glass(th, 22)}color:${th.text};font-size:16px;line-height:22px">${esc(t.notes)}</div>
    </div>
    ${homeIndicator('#000')}
  </div>`;
}

function screenScan(t) {
  // Scena "fotocamera": una carta (nome di fantasia) su un tavolo, inquadrata nella cornice dello scanner.
  const th = DARK;
  const frameW = D.w * 0.78;
  const frameH = frameW / CARD_RATIO;
  const cardW = frameW - 26;
  const cardH = frameH - 26;
  const bcW = cardW * 0.72;
  const back = `<div class="chk" style="width:${cardW}px;height:${cardH}px;border-radius:14px;background:linear-gradient(160deg,#f7f7f2,#e6e4dc);box-shadow:0 18px 40px rgba(0,0,0,.55);transform:rotate(-2.5deg);display:flex;flex-direction:column;align-items:center;overflow:hidden">
      <div style="align-self:stretch;height:24px;background:#16A34A;color:#fff;font-weight:800;font-size:12px;letter-spacing:.5px;padding:4px 12px;flex-shrink:0">${esc(t.stores[0])}</div>
      <div style="flex:1;display:flex;align-items:center;justify-content:center">
        <div style="background:#fff;border-radius:8px;padding:8px 12px">${toSVG({ bcid: 'ean13', text: '801234567890', scale: 2, height: 12, paddingwidth: 0, paddingheight: 0 }).replace('<svg ', `<svg width="${bcW - 24}" height="${cardH - 24 - 46}" preserveAspectRatio="none" `)}</div>
      </div>
    </div>`;
  const btn = (ic, label) => `<div class="chk" style="display:flex;flex-direction:column;align-items:center;padding:12px 20px;min-width:140px;${glass(th, 22, { shadow: th.shadowMd })}">
      ${icon(ic, 22, '#fff')}<span style="color:#fff;margin-top:4px;font-size:14px;font-weight:600;white-space:nowrap">${label}</span></div>`;
  return `<div class="screen" style="background:radial-gradient(ellipse at 50% 45%,#6b5a48 0%,#3f342a 45%,#1d1813 100%)">
    <div style="position:absolute;inset:0;background:repeating-linear-gradient(95deg,rgba(255,255,255,.025) 0 3px,rgba(0,0,0,.03) 3px 9px);filter:blur(1px)"></div>
    ${statusBar('#fff')}
    <div style="position:absolute;top:62px;left:16px;right:16px;display:flex;align-items:center;justify-content:space-between;z-index:3">
      ${glassBtn(th, icon('close', 24, '#fff'))}
      <span class="chk" style="padding:9px 16px;${glass(th, 18, { shadow: 'none' })}color:#fff;font-size:16px;font-weight:600;letter-spacing:-.2px">${t.scanTitle}</span>
      ${glassBtn(th, icon('flashlight-outline', 20, '#fff'))}
    </div>
    <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center">
      <div style="position:relative;width:${frameW}px;height:${frameH}px;display:flex;align-items:center;justify-content:center">
        ${back}
        <div style="position:absolute;inset:0;border:2px solid rgba(255,255,255,.95);border-radius:24px;box-shadow:0 0 24px rgba(255,255,255,.35)"></div>
      </div>
      <div style="color:#fff;margin-top:20px;font-size:15px;font-weight:500;text-align:center;padding:0 40px;text-shadow:0 0 8px rgba(0,0,0,.6)">${t.scanHint}</div>
    </div>
    <div style="position:absolute;left:0;right:0;bottom:${HOME_INDICATOR_ZONE + 20}px;display:flex;justify-content:space-evenly">${btn('image-outline', t.fromPhoto)}${btn('keypad-outline', t.manualEntry)}</div>
    ${homeIndicator('#fff')}
  </div>`;
}

function screenEdit(t) {
  const th = LIGHT;
  const cw = Math.min(D.w, 600) - 32;
  const name = t.stores[8];
  const color = '#BE123C';
  const input = (v, extra = '') => `<div class="chk" style="background:${th.inputFill};border-radius:14px;padding:13px 14px;font-size:17px;color:${th.text};${extra}">${esc(v)}</div>`;
  const label = (s) => `<div style="font-size:13px;font-weight:600;text-transform:uppercase;letter-spacing:.6px;margin:0 0 8px 6px;color:${th.textSecondary}">${s}</div>`;
  const swatch = (c) => {
    const on = c === color;
    return `<div class="chk" style="width:34px;height:34px;border-radius:17px;margin:0 11px 11px 0;background:${c};display:flex;align-items:center;justify-content:center;box-shadow:${on ? `0 0 0 3px ${th.glassFillStrong}, 0 0 0 5px ${c}` : th.shadowSm}">${on ? icon('checkmark', 18, readableOn(c)) : ''}</div>`;
  };
  const sheetTop = 66;
  return `<div class="screen" style="background:#000">
    ${statusBar('#fff')}
    <div style="position:absolute;top:${sheetTop - 10}px;left:22px;right:22px;height:30px;border-radius:12px 12px 0 0;background:#3a3a40"></div>
    <div style="position:absolute;top:${sheetTop}px;left:0;right:0;bottom:0;border-radius:14px 14px 0 0;overflow:hidden">
      ${ambient(th)}
      <div style="position:relative;height:60px;display:flex;align-items:center;justify-content:space-between;padding:0 16px">
        ${glassBtn(th, `<span style="color:${th.text};font-size:17px">${t.cancel}</span>`, { pill: true })}
        <span style="position:absolute;left:0;right:0;text-align:center;font-size:17px;font-weight:600;color:${th.text};pointer-events:none">${t.newCard}</span>
        ${glassBtn(th, `<span style="color:${th.accent};font-size:17px;font-weight:700">${t.save}</span>`, { pill: true })}
      </div>
      <div style="position:relative;padding:8px 16px">
        <!-- Modulo già scorso verso il basso: l'anteprima della carta (in cima) è uscita dalla vista,
             così si vedono colori e categorie, il tema di questo screenshot. -->
        <div class="blk" style="padding:14px 16px 16px;margin-bottom:16px;${glass(th, 22)}">
          ${label(t.storeName)}${input(name, 'margin-bottom:16px')}
          ${label(t.cardNumber)}
          <div style="display:flex;align-items:center">
            <div style="flex:1">${input('4471 2290 5513', 'font-variant-numeric:tabular-nums')}</div>
            <div class="chk" style="width:48px;height:48px;border-radius:24px;background:linear-gradient(180deg,rgba(255,255,255,.22) 0%,rgba(255,255,255,0) 55%),${th.accent};margin-left:10px;display:flex;align-items:center;justify-content:center;box-shadow:${th.shadowAccent}">${icon('scan-outline', 22, th.accentText)}</div>
          </div>
          <div style="margin-top:14px;display:flex;justify-content:center"><div style="border-radius:16px;box-shadow:0 1px 2px rgba(0,0,0,.06),0 6px 18px rgba(0,0,0,.10)">${barcode('code128', '4471 2290 5513', Math.min(cw - 32, 360))}</div></div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:12px;font-size:13px">
            <span style="color:${th.textSecondary}">${t.format}: <b style="color:${th.text};font-weight:600">Code 128</b> · ${t.formatAuto}</span>
            <span style="color:${th.accent};font-weight:600;margin-left:12px">${t.formatChange}</span>
          </div>
        </div>
        <div class="no-clip-check" style="padding:14px 16px 8px;${glass(th, 22)}">
          <div class="blk">${label(t.color)}
            <div style="display:flex;flex-wrap:wrap;margin-bottom:8px">${CARD_COLORS.map(swatch).join('')}</div></div>
          <div class="blk">${label(t.category)}</div>
          <div style="display:flex;flex-wrap:wrap">${CATEGORY_ORDER.map((c) => chip(th, t.categories[c], c === 'food', CATEGORY_ICONS[c]).replace('class="chk"', 'class="chk blk"')).join('')}</div>
        </div>
      </div>
    </div>
    ${homeIndicator('#000')}
  </div>`;
}

function screenSettings(t) {
  const th = DARK;
  const hair = `border-bottom:0.5px solid ${th.border}`;
  const section = (title, body, footer) => `<div class="blk" style="margin-bottom:26px">
      <div style="font-size:13px;font-weight:600;text-transform:uppercase;letter-spacing:.6px;margin:0 0 8px 6px;color:${th.textSecondary}">${title}</div>
      <div style="${glass(th, 22)}">${body}</div>
      ${footer ? `<div style="font-size:13px;margin:8px 6px 0;line-height:18px;color:${th.textSecondary}">${footer}</div>` : ''}</div>`;
  const toggle = (title, hint, last) => `<div style="display:flex;align-items:center;padding:14px 16px;${last ? '' : hair}">
      <div style="flex:1;padding-right:12px"><div style="font-size:16px;font-weight:600;color:${th.text}">${title}</div><div style="font-size:13px;margin-top:2px;line-height:18px;color:${th.textSecondary}">${hint}</div></div>
      <div class="chk" style="width:64px;height:28px;border-radius:14px;background:${th.accent};position:relative;flex-shrink:0"><div style="position:absolute;right:2px;top:2px;width:38px;height:24px;border-radius:12px;background:#fff"></div></div></div>`;
  const action = (ic, title, hint, last) => `<div style="display:flex;align-items:center;padding:14px 16px;${last ? '' : hair}">
      <div style="width:30px;height:30px;border-radius:8px;background:${th.accent};display:flex;align-items:center;justify-content:center;margin-right:12px;flex-shrink:0">${icon(ic, 17, th.accentText)}</div>
      <div style="flex:1"><div style="font-size:16px;font-weight:600;color:${th.text}">${title}</div><div style="font-size:13px;margin-top:2px;line-height:18px;color:${th.textSecondary}">${hint}</div></div>
      ${icon('chevron-forward', 18, th.textSecondary, 'flex-shrink:0')}</div>`;
  const info = (a, b, last) => `<div style="display:flex;padding:14px 16px;${last ? '' : hair}"><span style="flex:1;font-size:16px;font-weight:600;color:${th.text}">${a}</span><span style="color:${th.textSecondary}">${b}</span></div>`;
  return `<div class="screen">
    ${ambient(th)}
    ${statusBar('#fff')}
    ${navBar(th, { back: t.appName, title: t.settings })}
    <div style="position:relative;padding:122px 16px 0">
      ${section(t.display, toggle(t.maxBrightness, t.maxBrightnessHint) + toggle(t.haptics, t.hapticsHint, true))}
      ${section(t.backupSection, action('share-outline', t.exportBackup, t.exportBackupHint) + action('download-outline', t.importBackup, t.importBackupHint, true), t.autoBackupInfoIos)}
      ${section(t.about, info(t.version, '1.0.0') + info(t.appName, t.cardsCount(12), true), t.privacyText)}
    </div>
    ${homeIndicator('#fff')}
  </div>`;
}

/**
 * Script eseguito nella pagina dopo il caricamento dei font:
 *  1. layout: nasconde i chip che non entrano nelle righe orizzontali e i blocchi che finirebbero sotto la barra home
 *  2. test: cerca ogni testo/elemento tagliato, fuori dallo schermo del telefono o fuori dall'immagine,
 *     e scrive l'elenco dei problemi (JSON) in #report
 */
const FIT_AND_CHECK = () => `
(async () => {
  await document.fonts.ready;
  await new Promise((r) => setTimeout(r, 100));
  const screen = document.querySelector('.screen-clip');
  const S = Number(screen.dataset.scale);
  const sr = screen.getBoundingClientRect();
  const safe = { left: sr.left, top: sr.top, right: sr.right, bottom: sr.bottom - ${HOME_INDICATOR_ZONE} * S };

  // 1. layout (disattivato in autoverifica, per dimostrare che il test trova i tagli)
  if (!${SELFTEST}) {
  document.querySelectorAll('.fit-row').forEach((row) => {
    const rr = row.getBoundingClientRect();
    [...row.children].forEach((c) => { if (c.getBoundingClientRect().right > rr.right + 0.5) c.style.visibility = 'hidden'; });
  });
  const blocks = [...document.querySelectorAll('.blk')];
  let cut = false;
  for (const b of blocks) {
    if (!cut && b.getBoundingClientRect().bottom > safe.bottom + 0.5) cut = true;
    if (cut) b.style.visibility = 'hidden';
  }
  }

  // 2. test
  const issues = [];
  const visible = (el) => getComputedStyle(el).visibility !== 'hidden' && el.getClientRects().length > 0;
  const clipAncestors = (el) => {
    const out = [];
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
      const o = getComputedStyle(p).overflow;
      if (o !== 'visible') out.push(p);
    }
    return out;
  };
  const inside = (r, b) => r.left >= b.left - 0.6 && r.right <= b.right + 0.6 && r.top >= b.top - 0.6 && r.bottom <= b.bottom + 0.6;
  const describe = (el, txt) => (txt || el.textContent || el.className || el.tagName).trim().replace(/\\s+/g, ' ').slice(0, 50);
  const canvas = { left: 0, top: 0, right: document.body.offsetWidth, bottom: document.body.offsetHeight };

  const checkRect = (el, r, txt) => {
    if (!r.width || !r.height) return;
    const inPhone = screen.contains(el);
    if (!inside(r, canvas)) return issues.push({ what: describe(el, txt), why: 'esce dall\\'immagine' });
    if (inPhone && !inside(r, sr)) return issues.push({ what: describe(el, txt), why: 'esce dallo schermo del telefono' });
    if (inPhone && r.bottom > safe.bottom + 0.6 && r.top < safe.bottom) return issues.push({ what: describe(el, txt), why: 'finisce sotto la barra home' });
    for (const p of clipAncestors(el)) {
      if (p.classList.contains('screen-clip') || p.classList.contains('no-clip-check')) continue;
      if (!inside(r, p.getBoundingClientRect())) return issues.push({ what: describe(el, txt), why: 'tagliato dal contenitore' });
    }
  };

  // testi (ogni nodo di testo visibile)
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = walker.nextNode()); ) {
    const el = n.parentElement;
    if (!n.textContent.trim() || !el || el.closest('script,style,#report,svg') || !visible(el)) continue;
    if (el.classList.contains('ion')) continue; // icone: controllate dal loro contenitore
    const range = document.createRange();
    range.selectNodeContents(n);
    for (const r of range.getClientRects()) checkRect(el, r, n.textContent);
    if (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflow !== 'visible')
      issues.push({ what: describe(el), why: 'testo troncato' });
  }
  // testo più largo della tessera (.fit-text)
  document.querySelectorAll('.fit-text').forEach((el) => {
    if (!visible(el)) return;
    const range = document.createRange();
    range.selectNodeContents(el);
    const tr = range.getBoundingClientRect();
    const box = el.parentElement.getBoundingClientRect();
    if (tr.left < box.left - 0.6 || tr.right > box.right + 0.6) issues.push({ what: describe(el), why: 'testo più largo della tessera' });
  });
  // elementi che devono vedersi interi
  document.querySelectorAll('.chk').forEach((el) => { if (visible(el)) checkRect(el, el.getBoundingClientRect()); });

  document.getElementById('report').textContent = JSON.stringify(issues);
})();
`;

// Autoverifica del test: SCREENSHOT_SELFTEST=1 node store/screenshots/generate.mjs
// (disattiva il layout automatico, genera solo it/medio in una cartella temporanea e DEVE trovare problemi)
const SELFTEST = process.env.SCREENSHOT_SELFTEST === '1';

// ---- Impaginazione promozionale (D.w × D.h CSS px, ×3 = pixel finali) ----
const SCREENS = [screenHome, screenDetail, screenScan, screenEdit, screenSettings];
const NAMES = ['01-carte', '02-cassa', '03-scansione', '04-personalizza', '05-privacy'];

function page(t, i) {
  const [h1, h2] = t.heads[i];
  const k = D.w / 440; // scala dei testi promozionali rispetto al layout di riferimento
  const headerH = Math.round(178 * k + 10);
  const bottomGap = Math.round(18 * k);
  const BEZEL = 10;
  // Il telefono occupa tutto lo spazio sotto il titolo; lo schermo mostra l'app alla risoluzione reale del dispositivo
  const S = (D.h - headerH - bottomGap - BEZEL * 2) / D.h;
  const phoneW = D.w * S + BEZEL * 2;
  const phoneH = D.h * S + BEZEL * 2;
  const bg = i % 2 === 0 ? 'linear-gradient(165deg,#FF9A6B 0%,#FF6A4D 50%,#EE4B3A 100%)' : 'linear-gradient(165deg,#4C72A8 0%,#3B5B8C 55%,#2A4269 100%)';
  return `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=block" rel="stylesheet">
<style>
@font-face{font-family:Ionicons;src:url('${ICON_FONT}') format('truetype')}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:${D.w}px;height:${D.h}px;overflow:hidden}
body{font-family:Inter,-apple-system,'Segoe UI',sans-serif;background:${bg};-webkit-font-smoothing:antialiased;position:relative}
.ion{font-family:Ionicons;font-style:normal;line-height:1;display:inline-block}
.screen{position:absolute;inset:0;overflow:hidden}
#report{display:none}
</style></head><body>
<div style="position:absolute;top:${-120 * k}px;right:${-140 * k}px;width:${420 * k}px;height:${420 * k}px;border-radius:50%;background:rgba(255,255,255,.06)"></div>
<div style="position:absolute;bottom:${-160 * k}px;left:${-160 * k}px;width:${420 * k}px;height:${420 * k}px;border-radius:50%;background:rgba(255,255,255,.05)"></div>
<div style="position:absolute;top:${Math.round(44 * k)}px;left:0;right:0;text-align:center;color:#fff;padding:0 ${Math.round(16 * k)}px">
  <div style="font-size:${(31 * k).toFixed(1)}px;font-weight:900;line-height:1.12;letter-spacing:-.6px;white-space:nowrap">${esc(h1)}<br>${esc(h2)}</div>
  <div style="font-size:${(16 * k).toFixed(1)}px;font-weight:500;margin-top:${Math.round(10 * k)}px;opacity:.85;white-space:nowrap">${esc(t.subs[i])}</div>
</div>
<div class="chk" style="position:absolute;left:${(D.w - phoneW) / 2}px;top:${D.h - phoneH - bottomGap}px;width:${phoneW}px;height:${phoneH}px;border-radius:${58 * k}px;background:#0d0d12;padding:${BEZEL}px;box-shadow:0 30px 60px rgba(0,0,0,.35),inset 0 0 0 2px #2c2c34">
  <div class="screen-clip" data-scale="${S}" style="width:${D.w * S}px;height:${D.h * S}px;border-radius:${48 * k}px;overflow:hidden;position:relative">
    <div style="width:${D.w}px;height:${D.h}px;transform:scale(${S});transform-origin:0 0;position:relative">${SCREENS[i](t)}</div>
  </div>
</div>
<pre id="report">pending</pre>
<script>${FIT_AND_CHECK()}</script>
</body></html>`;
}

// ---- Generazione + test ----
const { PNG } = require('pngjs');

/** Screenshot PNG convertito in RGB senza canale alfa (Apple rifiuta la trasparenza). */
function toRgb(pngPath) {
  const img = PNG.sync.read(readFileSync(pngPath));
  writeFileSync(pngPath, PNG.sync.write(img, { colorType: 2, inputHasAlpha: true }));
  return img;
}

const chromeArgs = (size) => [
  '--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files',
  '--force-device-scale-factor=3', `--window-size=${size.w},${size.h}`, '--virtual-time-budget=8000',
];

const TMP = join(HERE, '.tmp');
mkdirSync(TMP, { recursive: true });
const problems = [];

for (const size of SELFTEST ? SIZES.slice(0, 1) : SIZES) {
  D = size;
  for (const lang of SELFTEST ? ['it'] : Object.keys(L)) {
    const out = SELFTEST ? join(TMP, 'selftest', size.dir) : join(HERE, lang, size.dir);
    mkdirSync(out, { recursive: true });
    for (let i = 0; i < SCREENS.length; i++) {
      const html = join(TMP, `${lang}-${size.dir}-${i}.html`);
      writeFileSync(html, page(L[lang], i));
      const url = pathToFileURL(html).href;
      const png = join(out, `${NAMES[i]}.png`);

      // 1) screenshot
      execFileSync(CHROME, [...chromeArgs(size), `--screenshot=${png}`, url], { stdio: 'ignore' });
      const img = toRgb(png);

      // 2) test di visualizzazione sulla stessa pagina
      const dom = execFileSync(CHROME, [...chromeArgs(size), '--dump-dom', url], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
      const m = /<pre id="report">([\s\S]*?)<\/pre>/.exec(dom);
      const raw = m ? m[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#39;/g, "'") : 'pending';
      const issues = raw === 'pending' ? [{ what: '(pagina)', why: 'test non eseguito: font o script non caricati' }] : JSON.parse(raw);

      // 3) dimensioni del file
      const want = [size.w * 3, size.h * 3];
      if (img.width !== want[0] || img.height !== want[1]) issues.push({ what: 'file PNG', why: `misura ${img.width}×${img.height}, attesa ${want[0]}×${want[1]}` });

      const tag = `${lang}/${size.dir}/${NAMES[i]}`;
      if (issues.length) {
        problems.push(...issues.map((x) => ({ tag, ...x })));
        console.log('✗', tag, `(${issues.length} problemi)`);
      } else {
        console.log('✓', tag);
      }
    }
  }
}

if (SELFTEST) {
  console.log(problems.length
    ? `\nAutoverifica OK: con il layout automatico disattivato il test trova ${problems.length} problemi.`
    : '\nAutoverifica FALLITA: il test non ha trovato nulla.');
  for (const p of problems.slice(0, 15)) console.log(` - ${p.tag}: "${p.what}" → ${p.why}`);
  process.exit(problems.length ? 0 : 1);
}
if (problems.length) {
  console.log('\nPROBLEMI DI VISUALIZZAZIONE:');
  for (const p of problems) console.log(` - ${p.tag}: "${p.what}" → ${p.why}`);
  process.exit(1);
}
console.log('\nTutti gli screenshot superano il test: nessun elemento tagliato, misure corrette, PNG senza trasparenza.');
