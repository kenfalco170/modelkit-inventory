---
description: Regole di progetto permanenti per MyModelKit (gestione automatica changelog e versionamento)
---

# Regole di Progetto — MyModelKit

## Aggiornamento obbligatorio del Changelog e della Versione

Il numero di versione e la cronologia delle modifiche mostrati nella pagina **Setup** vengono letti automaticamente dal file [`changelog.js`](./changelog.js) (array `window.APP_CHANGELOG`, ordinato dalla versione più recente alla meno recente).

Ogni volta che completi una modifica alle funzionalità, all'interfaccia grafica, al layout responsive o ai bug dell'app MyModelKit, **devi aggiornare [`changelog.js`](./changelog.js) prima di concludere il task**, seguendo queste regole:

1. **Quando aggiornare**:
   - Aggiorna sempre [`changelog.js`](./changelog.js) per qualsiasi modifica funzionale, grafica, di compatibilità o bugfix sull'applicazione.

2. **Schema di versionamento (Semantic Versioning)**:
   - **Patch** — Incrementa il **terzo numero** (es. `1.4.0` → `1.4.1`) per correzioni grafiche, fix responsive, bugfix o piccoli ritocchi.
   - **Minor** — Incrementa il **secondo numero** e azzera il terzo (es. `1.4.1` → `1.5.0`) per nuove funzionalità, nuovi pulsanti, nuove sezioni o cambi di struttura.

3. **Formato della voce nel changelog**:
   - Aggiungi una nuova voce **in cima** all'array `window.APP_CHANGELOG` (oppure aggiorna la voce del giorno stesso se sono state eseguite più modifiche nella medesima giornata).
   - Ogni voce deve includere:
     - `version`: numero di versione aggiornato (es. `'1.4.1'`);
     - `date`: data attuale in formato italiano abbreviato (es. `'12 Dic 2026'`);
     - `changes`: elenco di brevi voci testuali, chiare e in italiano, che riassumono ciò che è stato modificato.

4. **Allineamento cache PWA**:
   - Dopo aver modificato `changelog.js`, incrementa anche il query param `changelog.js?v=...` in `index.html` e il nome cache `CACHE_NAME` in `sw.js`, così la nuova versione e le relative note compaiono subito anche su installazioni PWA (PC, Android e iOS).
