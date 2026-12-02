# Tasca — testi per App Store Connect

Copia e incolla i campi così come sono. Tra parentesi trovi il limite di caratteri di Apple: tutti i testi lo rispettano.
Lingua principale: **Italiano**. Puoi aggiungere anche la localizzazione **Inglese (U.S.)** (sezione in fondo): ti porta più utenti e non costa nulla.

---

## 🇮🇹 Italiano (lingua principale)

### Nome (max 30)
```
Tasca – Carte Fedeltà
```
> Se Apple dice che il nome è già usato, alternative: `Tasca: carte fedeltà`, `Tasca Wallet Carte`, `Tasca – Tessere e Carte`.

### Sottotitolo (max 30)
```
Tessere e punti sempre con te
```

### Testo promozionale (max 170, modificabile in ogni momento senza nuova revisione)
```
Tutte le tue tessere fedeltà in un'unica app: scansiona il codice una volta e mostralo alla cassa con un tocco. Gratis, senza account e senza pubblicità.
```

### Descrizione (max 4000)
```
Basta portafogli gonfi di tessere. Con Tasca hai tutte le tue carte fedeltà sempre in tasca, sul telefono.

Scansiona il codice a barre o il QR code di una carta e in un secondo è pronta. Alla cassa la apri con un tocco: il codice appare grande, lo schermo va alla luminosità massima e resta acceso finché serve, così il lettore la legge al primo colpo.

SEMPLICE E VELOCE
• Aggiungi una carta inquadrando il codice con la fotocamera, partendo da una foto o digitando il numero
• Riconosce i formati più diffusi: EAN-13, EAN-8, UPC, Code 128, Code 39, Code 93, ITF, Codabar, QR Code, PDF417, Aztec e Data Matrix
• Per le carte senza codice grafico puoi salvare anche solo il numero
• Tocca il numero per copiarlo, utile per gli acquisti online

ORDINATA COME VUOI TU
• Griglia chiara con tutte le tue carte, colorate o con la foto della tessera
• Le carte che usi di più salgono in cima da sole
• Preferite, categorie (spesa, bellezza, farmacia, carburante…) e ricerca istantanea
• Foto di fronte e retro, intestatario e note (PIN, scadenza dei punti, vantaggi…)
• Pressione prolungata per le azioni rapide

PRIVACY AL PRIMO POSTO
• Nessun account, nessuna registrazione
• Nessuna pubblicità e nessun tracciamento
• Le carte restano solo sul tuo iPhone: niente server, niente cloud di terzi
• Sono incluse nel backup iCloud del dispositivo e non si perdono con gli aggiornamenti
• Puoi esportare un file di backup e reimportarlo quando vuoi

E IN PIÙ
• Condividi una carta con un familiare con un semplice link
• Tema chiaro e scuro automatico
• In italiano e in inglese

Tasca è gratuita. Nessun abbonamento, nessun acquisto in-app.

Tasca non è affiliata ad alcun negozio o programma fedeltà: tutti i marchi appartengono ai rispettivi proprietari.
```

### Parole chiave (max 100, separate da virgola, senza spazi dopo la virgola)
```
card,wallet,portafoglio,codice a barre,qr,supermercato,negozi,fidelity,sconti,scanner,club
```
> Non ripetere parole già presenti in nome/sottotitolo (Apple le indicizza già) e **non** inserire nomi di altre app o di catene di negozi: è motivo di rifiuto.

### URL
| Campo | Valore |
|---|---|
| URL di supporto | `https://hyperfagianni.github.io/tasca/` |
| URL marketing (facoltativo) | `https://hyperfagianni.github.io/tasca/` |
| URL privacy policy | `https://hyperfagianni.github.io/tasca/privacy.html` |

### Copyright
```
2026 <il tuo nome e cognome>
```

---

## Informazioni generali dell'app

| Campo | Valore |
|---|---|
| Bundle ID | `app.tasca.cards` |
| SKU (codice interno, a scelta) | `tasca-ios-001` |
| Categoria principale | **Shopping** |
| Categoria secondaria | **Utility** |
| Prezzo | Gratis (fascia 0) |
| Disponibilità | Tutti i paesi (o solo quelli che vuoi) |
| Acquisti in-app | Nessuno |
| Versione | 1.0.0 |

### Classificazione per età (questionario)
Rispondi **No / Nessuno** a tutte le domande: niente violenza, contenuti sessuali, gioco d'azzardo, contenuti generati dagli utenti, chat, browser web, ecc.
Risultato atteso: **4+**.

### Privacy dell'app ("Etichetta privacy" in App Store Connect › App Privacy)
- Domanda "Raccogli dati da questa app?" → **No, non raccogliamo dati da questa app.**
- Motivo: tutti i dati (carte, foto) restano sul dispositivo; nessun server, nessuna analisi, nessuna pubblicità.
  I backup sono file che l'utente salva dove vuole: non passano da noi.
- Risultato sulla pagina dello Store: **"Dati non raccolti"**.

### Crittografia (export compliance)
Già dichiarato in `app.json` (`ITSAppUsesNonExemptEncryption: false`): App Store Connect non te lo chiederà.
Se lo chiede: **"Nessuno degli algoritmi menzionati sopra"** / l'app non usa crittografia non esente.

### Diritti sui contenuti
"La tua app contiene, mostra o accede a contenuti di terze parti?" → **No**.

### Note per la revisione (App Review Information › Notes)
```
Tasca is a loyalty card wallet. No account or login is required and the app has no server: all data stays on the device.

How to test:
1. Tap the "+" button (or "Aggiungi la prima carta" / "Add your first card").
2. Point the camera at any barcode or QR code (e.g. a product barcode). Alternatively tap "Inserisci a mano" / "Enter manually", type a store name (e.g. "Test") and the number 8012345678907, then tap "Salva" / "Save".
3. Tap the card in the grid: the barcode is shown full size, screen brightness is raised and restored when leaving the screen.
4. Long-press a card for quick actions (favorite, edit, delete). Settings (gear icon) contains backup export/import.

Permissions: the camera is used only to read card barcodes and to take photos of the card; the photo library is used only if the user chooses to add a card picture or read a code from an image.
The app UI is in Italian or English depending on the device language.
```
- **Account demo:** non serve (togli la spunta "Accesso richiesto").
- **Contatto:** nome, cognome, telefono ed email tuoi (Apple li usa solo per contattarti durante la revisione, non sono pubblici).

---

## 🇬🇧 English (U.S.) — localizzazione aggiuntiva facoltativa

### Name (max 30)
```
Tasca – Loyalty Cards
```

### Subtitle (max 30)
```
Your store cards in one place
```

### Promotional Text (max 170)
```
All your loyalty cards in one app: scan the barcode once, then show it at checkout with a single tap. Free, no account, no ads.
```

### Description (max 4000)
```
No more wallet stuffed with plastic. With Tasca all your loyalty cards are always in your pocket, on your phone.

Scan a card's barcode or QR code and it's ready in a second. At checkout, open it with one tap: the code is shown big, brightness goes to maximum and the screen stays on, so the scanner reads it the first time.

SIMPLE AND FAST
• Add a card by pointing the camera at its code, from a photo, or by typing the number
• Supports the most common formats: EAN-13, EAN-8, UPC, Code 128, Code 39, Code 93, ITF, Codabar, QR Code, PDF417, Aztec and Data Matrix
• Cards without a printed code? Save just the number
• Tap the number to copy it, handy for online shopping

ORGANIZED YOUR WAY
• A clean grid with all your cards, colored or with a photo of the card
• The cards you use most move to the top automatically
• Favorites, categories (groceries, beauty, pharmacy, fuel…) and instant search
• Front and back photos, cardholder name and notes (PIN, points expiry, perks…)
• Long-press for quick actions

PRIVACY FIRST
• No account, no sign-up
• No ads, no tracking
• Your cards stay on your iPhone only: no servers, no third-party cloud
• Included in your device's iCloud Backup and never lost with updates
• Export a backup file and restore it whenever you want

AND MORE
• Share a card with a family member with a simple link
• Automatic light and dark mode
• Available in English and Italian

Tasca is free. No subscriptions, no in-app purchases.

Tasca is not affiliated with any store or loyalty program: all trademarks belong to their respective owners.
```

### Keywords (max 100)
```
wallet,barcode,qr,rewards,membership,supermarket,shop,scanner,points,club,fidelity,member
```

### URLs
Uguali alla versione italiana.

---

## Screenshot

Cartella `store/screenshots/<lingua>/` — 5 immagini per lingua in due misure (PNG senza trasparenza), nell'ordine:

| Slot in App Store Connect | Cartella | Misura |
|---|---|---|
| **iPhone con Dynamic Island (display medio)** — obbligatorio | `medio-1206x2622/` | 1206 × 2622 |
| iPhone con Dynamic Island (display grande) — consigliato | `grande-1320x2868/` | 1320 × 2868 |

Gli altri iPhone li ricava Apple ridimensionando. iPhone Duo, iPad e Apple Watch non servono (l'app è solo per iPhone).

Ordine:

| # | File | Messaggio |
|---|---|---|
| 1 | `01-carte.png` | Tutte le tue carte fedeltà, sempre in tasca |
| 2 | `02-cassa.png` | Alla cassa basta un tocco |
| 3 | `03-scansione.png` | Inquadra il codice e la carta è pronta |
| 4 | `04-personalizza.png` | Organizzala come vuoi tu |
| 5 | `05-privacy.png` | Niente account, niente pubblicità |

- Carica `it/…` nella localizzazione Italiano e `en/…` in quella Inglese. Se lo slot "display grande" non compare, cercalo in **Visualizza tutte le dimensioni in Gestione risorse multimediali**.
- I negozi negli screenshot sono **inventati** (SuperSole, Rosa Beauty…): non usare mai loghi o nomi di catene reali,
  Apple rifiuta l'app per violazione di marchi.
- Per rigenerarli dopo una modifica all'app: `node store/screenshots/generate.mjs`.
