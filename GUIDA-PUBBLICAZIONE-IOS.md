# Guida: pubblicare Tasca sull'App Store (iOS)

Checklist completa, in ordine. Le spunte ✅ sono già fatte.
Tutti i testi da copiare stanno in [store/app-store-testi.md](store/app-store-testi.md) e gli screenshot in [store/screenshots/](store/screenshots/).

**Tempo stimato:** 1–2 giorni per l'iscrizione Apple (a volte di più) + circa 1 ora di lavoro tuo + 1–3 giorni di revisione Apple.
**Costo:** 99 $/anno (Apple Developer Program). EAS Build è gratis (15 build iOS al mese).

---

## ✅ Già fatto
- [x] Codice dell'app, icona, splash, testi IT/EN
- [x] Repository GitHub `hyperFagianni/tasca`
- [x] Login su Expo e progetto EAS collegato (`@mattia.nico/tasca`)
- [x] Screenshot (display medio 1206×2622 e grande 1320×2868) in italiano e inglese
- [x] Testi per lo Store (nome, sottotitolo, descrizione, parole chiave, note per la revisione)
- [x] Pagine Privacy Policy e Supporto (cartella `docs/`)

---

## 0. Prima di iniziare: decisione da prendere
In `package.json` ci sono due librerie aggiunte ma **non ancora usate**: `expo-notifications` e `@react-native-community/datetimepicker`
(erano l'inizio della funzione "coupon con scadenza").
- [ ] Dimmi se **toglierle** per la v1.0 (consigliato: build più leggera, nessun avviso di Apple sulle notifiche push)
      oppure se vuoi **completare prima i coupon**.

---

## 1. Iscriviti all'Apple Developer Program
1. [ ] Sull'iPhone installa l'app **Apple Developer** (oppure vai su https://developer.apple.com/programs/enroll/).
2. [ ] Accedi con il tuo Apple ID (deve avere l'**autenticazione a due fattori** attiva).
3. [ ] Scegli **Individuale / Persona fisica**.
   - Il tuo **nome e cognome** compariranno sullo Store come "venditore".
   - Se vuoi far comparire il nome di un'azienda serve l'iscrizione come *Organizzazione*: richiede un numero D-U-N-S (gratuito, ma ci vogliono giorni o settimane).
4. [ ] Paga 99 $/anno e aspetta l'email "Welcome to the Apple Developer Program" (di solito da poche ore a 2 giorni).

## 2. Attiva le pagine Privacy e Supporto (GitHub Pages)
Apple vuole un URL pubblico per la privacy policy e uno per il supporto.
1. [ ] Vai su https://github.com/hyperFagianni/tasca/settings/pages
2. [ ] **Source:** *Deploy from a branch* → Branch **main** → cartella **/docs** → **Save**.
3. [ ] Dopo 1–2 minuti controlla che si aprano:
   - https://hyperfagianni.github.io/tasca/
   - https://hyperfagianni.github.io/tasca/privacy.html
4. [ ] Nella sezione **Issues** del repository verifica che le segnalazioni siano attive (sono il canale di contatto indicato nelle pagine).

## 3. Prima build iOS (dal tuo PC, va fatta a mano la prima volta)
Apri un terminale nella cartella del progetto e lancia:
```bash
npx eas-cli@latest build --platform ios --profile production
```
Rispondi così alle domande:
- [ ] *Do you want to log in to your Apple account?* → **Yes**, e inserisci Apple ID, password e codice a due fattori.
- [ ] *Select a team* → il tuo team (il tuo nome).
- [ ] *Bundle identifier `app.tasca.cards` not registered… register?* → **Yes**.
- [ ] *Generate a new Apple Distribution Certificate?* → **Yes**.
- [ ] *Generate a new Apple Provisioning Profile?* → **Yes**.
- [ ] *Push notifications…?* → **No**, se te lo chiede.

La build gira nel cloud di Expo (in coda gratuita può richiedere da 15 minuti a un'ora o più).
Puoi chiudere il terminale e seguirla da https://expo.dev/accounts/mattia.nico/projects/tasca/builds

## 4. Crea l'app in App Store Connect
1. [ ] Vai su https://appstoreconnect.apple.com → **App** → **+** → **Nuova app**.
2. [ ] Compila:
   | Campo | Valore |
   |---|---|
   | Piattaforme | iOS |
   | Nome | `Tasca – Carte Fedeltà` (se è già preso, prova le alternative in `store/app-store-testi.md`) |
   | Lingua principale | Italiano |
   | ID pacchetto (bundle ID) | `app.tasca.cards` (compare nel menu dopo il passo 3) |
   | SKU | `tasca-ios-001` |
   | Accesso utente | Accesso completo |
3. [ ] Dopo la creazione apri **Informazioni sull'app** e copia l'**Apple ID** dell'app (un numero tipo `6740000000`).
       **Mandamelo**: lo aggiungo in `eas.json`, così i prossimi invii saranno automatici.

## 5. Invia la build ad App Store Connect
Quando la build del passo 3 è finita:
```bash
npx eas-cli@latest submit --platform ios --latest
```
- [ ] Se chiede l'Apple ID dell'app, inserisci il numero del passo 4.
- [ ] Se chiede di creare una **App Store Connect API Key** → **Yes**: EAS la genera e la salva per te.
      Servirà anche per i rilasci automatici futuri.
- [ ] Dopo 10–30 minuti la build compare in App Store Connect › **TestFlight** (Apple la "elabora").

## 6. Prova l'app sul tuo iPhone (TestFlight), consigliato
1. [ ] In App Store Connect › **TestFlight** › **Test interni**: crea un gruppo e aggiungi te stesso.
2. [ ] Sull'iPhone installa l'app **TestFlight**, accetta l'invito e installa Tasca.
3. [ ] Prova: scansione di una carta vera, apertura alla cassa, foto, backup ed esportazione.
4. [ ] Facoltativo: se vuoi screenshot "veri", fai le catture dall'iPhone (tasto laterale + volume su).
       Devono avere una delle misure accettate da Apple (vedi `store/app-store-testi.md`). Altrimenti usa quelli già pronti.

## 7. Compila la scheda dello Store
In App Store Connect › la tua app › **Distribuzione** › versione **1.0** (iOS). Usa i testi di `store/app-store-testi.md`.
- [ ] **Screenshot › iPhone con Dynamic Island (display medio)** (obbligatorio): trascina i 5 file di `store/screenshots/it/medio-1206x2622/` nell'ordine 01→05.
- [ ] **Display grande** (consigliato, da *Visualizza tutte le dimensioni in Gestione risorse multimediali*): i 5 file di `store/screenshots/it/grande-1320x2868/`.
- [ ] **Testo promozionale**, **Descrizione**, **Parole chiave**, **URL di supporto**, **URL marketing**.
- [ ] **Build**: tocca **+** e scegli la build caricata al passo 5.
- [ ] **Copyright**: `2026 Nome Cognome`.
- [ ] **Informazioni per la revisione**: togli la spunta *Accesso richiesto*, inserisci i tuoi contatti e incolla le **Note** pronte.
- [ ] **Rilascio della versione**: *Rilascia manualmente* (consigliato la prima volta) oppure *automaticamente*.

Poi, nel menu a sinistra:
- [ ] **Informazioni sull'app**: sottotitolo, categoria principale **Shopping**, secondaria **Utility**, classificazione per età (tutto "No" → 4+),
      diritti sui contenuti → *non contiene contenuti di terze parti*.
- [ ] **Privacy dell'app**: URL privacy policy → *Inizia* → **"No, non raccogliamo dati da questa app"** → **Pubblica**.
- [ ] **Prezzi e disponibilità**: prezzo **Gratis**, paesi a scelta.
- [ ] **Stato di operatore commerciale (DSA, Unione Europea)**: Apple lo chiede per pubblicare nell'UE.
      Per un'app gratuita senza guadagni puoi dichiararti **non operatore commerciale** ("Non sono un trader").
      Se ti dichiari *trader*, il tuo indirizzo, telefono ed email diventano pubblici sullo Store.
- [ ] Facoltativo: **+ Aggiungi lingua → Inglese (U.S.)** e compila i testi inglesi con gli screenshot di `store/screenshots/en/` (stesse due misure).

## 8. Invia in revisione
- [ ] In alto a destra: **Aggiungi per la revisione** → **Invia ad App Review**.
- [ ] Attendi l'esito via email (di solito 24–48 ore).
  - **Approvata** con rilascio manuale → premi **Rilascia questa versione**. Sarà sullo Store entro qualche ora.
  - **Rifiutata** → incollami il messaggio di Apple (Resolution Center): ti dico cosa cambiare e preparo la correzione.

---

## Dopo la prima pubblicazione (aggiornamenti)
Da qui in avanti mi basta che tu me lo chieda. Io:
1. aggiorno `expo.version` in `app.json` (es. 1.0.1);
2. faccio commit e push;
3. lancio `npx eas-cli@latest build --platform ios --profile production --auto-submit`.

Tu devi solo andare su App Store Connect, creare la nuova versione, scrivere le "Novità" e inviarla in revisione.

Per lanciare i rilasci anche da GitHub (workflow `.github/workflows/release.yml`):
- [ ] crea un token su https://expo.dev/settings/access-tokens
- [ ] aggiungilo al repo come secret `EXPO_TOKEN` (GitHub › Settings › Secrets and variables › Actions).

## ⚠️ Da non fare mai
- Non cambiare il bundle ID `app.tasca.cards` dopo la pubblicazione (diventerebbe un'altra app e gli utenti perderebbero gli aggiornamenti).
- Non revocare il certificato di distribuzione da developer.apple.com senza motivo (EAS lo gestisce da solo).
- Non usare nomi o loghi di catene reali negli screenshot o nella descrizione.
- Non lasciare scadere l'iscrizione da 99 $/anno: l'app verrebbe tolta dallo Store (gli utenti che l'hanno già installata la conservano).

## Problemi frequenti
| Problema | Soluzione |
|---|---|
| "The app name you entered is already being used" | Usa un nome alternativo (vedi `store/app-store-testi.md`) |
| Il bundle ID non compare in App Store Connect | Prima fai il passo 3 (la build lo registra), oppure registralo su developer.apple.com › Identifiers |
| La build resta "In elaborazione" su TestFlight | Normale fino a 30 minuti; se dura di più controlla l'email di Apple |
| Apple chiede "Missing Compliance" | Rispondi "Nessuno degli algoritmi menzionati" (già dichiarato in `app.json`) |
| Rifiuto 5.1.1 / 2.1 | Mandami il testo del rifiuto |
