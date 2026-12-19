/* =============================================================================
   MYMODELKIT — CRONOLOGIA MODIFICHE (CHANGELOG)
   Elenco ordinato dalla versione più recente alla meno recente.
   Per aggiungere un aggiornamento, inserisci una nuova voce in cima all'array.
   ============================================================================= */

window.APP_CHANGELOG = [
  {
    version: '1.6.0',
    date: '19 Dic 2026',
    changes: [
      'Filtro "My Model Kit" attivo di default solo se è presente almeno un modellino nel catalogo personale (si attiva automaticamente al primo inserimento o importazione backup).',
      'Aggiunto il pulsante rapido "Modifica" accanto a "Dettagli" su tutte le schede dei modellini, con stile uniforme e layout 50/50 responsive su desktop e Android.'
    ]
  },
  {
    version: '1.5.0',
    date: '13 Dic 2026',
    changes: [
      'Aggiunta la funzione per ruotare le foto di 90° direttamente nella scheda di modifica dei modellini (sia dal pulsante rapido "↻ Ruota 90°" che su ogni singola miniatura).'
    ]
  },
  {
    version: '1.4.1',
    date: '13 Dic 2026',
    changes: [
      'Corretto il salvataggio e ripristino delle foto nei backup tra Android e PC (sia in modalità Unisci che Sostituisci).',
      'Serializzazione universale delle foto in formato JPEG Base64 (max 1200px) oltre ai file nello ZIP, con abbinamento sicuro per codice/modello.',
      'Aggiunto avviso dedicato in caso di esaurimento spazio di archiviazione del browser (QuotaExceededError).'
    ]
  },
  {
    version: '1.4.0',
    date: '12 Dic 2026',
    changes: [
      'Aggiunti i filtri rapidi indipendenti "My Model Kit" e "Lista desideri" nella barra di controllo.',
      'Stampa lista desideri contestuale visibile automaticamente quando il filtro "Lista desideri" è attivo.',
      'Nuove pagine dedicate a schermo intero per "Guida" e "Setup" con navigazione dedicata.',
      'Aggiunto il riquadro Contatti & Supporto con indirizzo email cliccabile nella pagina Setup.',
      'Ottimizzazione delle schede modello e dei modali per schermi smartphone Android.'
    ]
  }
];
