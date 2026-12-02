# Tasca — note di progetto per Claude

> Leggi anche `AGENTS.md`: regole Expo (API cambiano a ogni SDK: verificare sempre su docs versionate / typings in `node_modules`).

## Cos'è
**Tasca** è un portafoglio di carte fedeltà per iOS e Android: si scansiona il codice a barre/QR di una carta,
la carta compare in una griglia a 3 colonne nella Home; toccandola si apre a luminosità massima con il codice grande
(stile Wallet). Gratuita, senza account, senza server, senza pubblicità e senza tracciamento.

## Stack
- Expo SDK **58** (React Native 0.88, React 19.3), Expo Router (file-based, `src/app/`), TypeScript strict, React Compiler attivo.
- Codici a barre: `bwip-js/generic` → `toSVG()` → `react-native-svg` `SvgXml`. Supporta tutti i formati di expo-camera.
- Scansione: `expo-camera` `CameraView` (+ `scanFromURLAsync` per foto: su iOS solo QR).
- Persistenza: `expo-file-system` (nuova API `File`/`Directory`/`Paths`, NON legacy).
- Build/rilascio: EAS (piano gratuito: 15 build iOS + 15 Android/mese, coda a bassa priorità).

## Struttura
```
src/app/_layout.tsx      Stack + StoreProvider + tema (anchor 'index')
src/app/index.tsx        Home: griglia 3 colonne, ricerca (header search bar), filtri categoria/preferite, ordinamento, FAB
src/app/card/[id].tsx    Dettaglio: luminosità max (ripristinata in uscita), keep-awake, codice, copia, condividi, foto fronte/retro
src/app/edit.tsx         Nuova/modifica carta (modal). Parametri: id | code, format, name, color, category
src/app/scan.tsx         Scanner a schermo intero. mode=pick → restituisce il codice al form via lib/scanBus
src/app/photo.tsx        Fotocamera con riquadro della carta: scatta e ritaglia al riquadro (risultato via lib/photoBus)
src/app/add.tsx          Deep link tasca://add?name&code&format&color&category → redirect a /edit
src/app/settings.tsx     Luminosità, vibrazione, export/import backup, info
src/lib/storage.ts       Lettura/scrittura dati (atomica + .bak), immagini, migrazioni schema
src/lib/store.tsx        Context React con tutte le azioni sulle carte; sortCards()
src/lib/barcode.ts       Mappatura formati, normalizzazione tipo scansionato, guessFormat, renderBarcode con fallback
src/lib/backup.ts        Export JSON (con immagini base64) via share sheet; import con DocumentPicker
src/lib/i18n.ts          Testi IT (default) + EN, scelti da expo-localization
src/lib/theme.ts         Token di design (colori chiaro/scuro, vetro, ombre, raggi, tipografia), palette carte, icone categorie
src/components/glass.tsx Liquid Glass: AmbientBackground, GlassSurface, GlassButton, PressableScale
src/lib/stores.ts        Suggerimenti nomi negozi (solo testo + colore, nessun logo/marchio grafico)
```

## Stile grafico (Liquid Glass)
- Accento corallo `#FF6A4D` (scuro `#FF8466`), denim `#3B5B8C` per i secondari: in armonia con l'icona.
- Ogni schermata disegna `<AmbientBackground />`; superfici con `GlassSurface`, pulsanti con `GlassButton`/`Button`.
- Vetro: `GlassView` nativo su iOS 26, `expo-blur` su iOS precedenti, vetro statico su Android (60fps).
- Ombre con `boxShadow` (stringhe in `theme`), angoli con `borderCurve: 'continuous'`: non usare `overflow: 'hidden'` sulla stessa View che ha l'ombra.
- Il riquadro del codice nel dettaglio resta BIANCO PURO (leggibilità alla cassa).

## ⚠️ Regole critiche sui dati (NON violarle)
1. **I dati degli utenti non devono MAI andare persi con un aggiornamento.**
   - Stanno in `Paths.document/tasca/data.json` (+ `data.bak.json`) e `Paths.document/tasca/images/`.
   - Documents NON viene toccata dagli aggiornamenti; è inclusa nel backup iCloud (iOS) e Google Auto Backup (`android.allowBackup: true`).
   - **Non cambiare mai** percorso/nome cartella, `ios.bundleIdentifier`, `android.package` dopo la prima pubblicazione.
2. Le immagini si salvano per **nome file**, mai per URI assoluto (su iOS il path del container cambia a ogni update).
3. Ogni modifica allo schema di `AppData`/`LoyaltyCard`: incrementare `CURRENT_SCHEMA_VERSION` e aggiungere il ramo in `migrate()`
   in `storage.ts` mantenendo compatibilità con TUTTE le versioni precedenti (e con i file di backup vecchi).
4. Scrittura atomica: tmp → copia vecchio in .bak → move. Non sostituire con scritture dirette.

## Identificativi
- Nome: **Tasca** · slug `tasca` · scheme `tasca`
- Bundle iOS / package Android: `app.tasca.cards` (scelto da Claude; si può cambiare SOLO prima della prima pubblicazione)
- Versione: `expo.version` in app.json (versione visibile). Build number gestito da EAS (`appVersionSource: remote`, `autoIncrement`).

## Comandi
```bash
npm start                      # dev server (Expo Go va bene per quasi tutto; serve dev build per i permessi nativi personalizzati)
npx tsc --noEmit               # typecheck
npx expo lint                  # lint
npx expo-doctor                # controllo dipendenze/config
npx expo install <pkg>         # SEMPRE al posto di npm install per pacchetti nativi
npx eas-cli@latest build --platform all --profile production
npx eas-cli@latest submit --platform all --latest
npx eas-cli@latest build --platform all --profile production --auto-submit   # build + invio in un colpo
npx eas-cli@latest build --platform android --profile preview               # APK di prova da installare
```
Prima di dichiarare finito un lavoro: `tsc`, `expo lint`, `expo-doctor` e `npx expo export --platform android` (verifica bundle).

## Flusso di rilascio
- **Prima volta (manuale, utente):** `eas login`, `eas init` (crea projectId in app.json), primo `eas build`, creazione app su
  App Store Connect e Google Play Console, primo upload su Play Console (Google richiede il primo AAB caricato a mano),
  service account Google JSON per `eas submit`, chiave API App Store Connect.
- **Dopo (Claude):** aggiornare `expo.version` se release visibile, commit, `eas build --auto-submit`.
  Android va sul track `internal` come bozza (vedi eas.json → promuovere da Play Console o cambiare track).
- Workflow GitHub `.github/workflows/release.yml` (manuale) fa lo stesso dal cloud: richiede secret `EXPO_TOKEN`.

## Funzionalità implementate (v1.0)
Scansione (camera + da foto) · inserimento manuale con riconoscimento formato · 13 formati di codice + "solo numero" ·
griglia 3 colonne con foto o tessera colorata · ricerca · filtri per categoria e preferite · ordinamento intelligente (preferite + uso/recenza) ·
luminosità massima + schermo sempre acceso nel dettaglio · copia numero · foto fronte/retro · intestatario e note ·
condivisione carta via link `tasca://add` · backup/ripristino file · tema chiaro/scuro · IT/EN · feedback aptico · menu rapido con pressione prolungata.

## Idee future (proposte all'utente)
Widget home screen / Quick Actions sull'icona · aggiunta a Apple Wallet / Google Wallet · promemoria geolocalizzati vicino al negozio ·
coupon/buoni con scadenza e notifiche locali · sincronizzazione iCloud/Google Drive automatica · Face ID per carte sensibili ·
Apple Watch / Wear OS · tablet (attualmente `supportsTablet: false`).

## Convenzioni
- Testi UI sempre in `src/lib/i18n.ts` (IT + EN), mai stringhe hard-coded nei componenti.
- Codice in TypeScript, commenti in italiano.
- Non toccare `ios/` e `android/` (generati da CNG, sono in .gitignore).
- Repository GitHub: nome `tasca` (da creare dall'utente). Commit con messaggi chiari in italiano o inglese.
