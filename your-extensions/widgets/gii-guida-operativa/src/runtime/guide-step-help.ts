export interface GuideStepHelp {
  paragraphs: string[]
  bullets?: string[]
  figure?: string
}

const exactHelp: Record<string, GuideStepHelp> = {
  'Consultare i dati del trasgressore.': {
    paragraphs: [
      'Con la pratica selezionata nell’Elenco pratiche, aprire la scheda Trasgressore nel pannello Dettaglio pratica selezionata. La scheda riepiloga i dati anagrafici e fiscali del soggetto, i recapiti e le altre informazioni già acquisite nella pratica.'
    ]
  },
  'Consultare le violazioni contestate.': {
    paragraphs: [
      'Con la pratica selezionata nell’Elenco pratiche, aprire la scheda Violazione nel pannello Dettaglio pratica selezionata. Sono riepilogate le violazioni registrate, con i dati specifici delle fattispecie selezionate e i relativi riferimenti al Regolamento irriguo.',
      'Quando è disponibile il collegamento al riferimento regolamentare, utilizzarlo per leggere l’articolo. Per la consultazione completa del Regolamento irriguo vedere Cap. 22.2.'
    ]
  },
  'Consultare i luoghi e i dati della rilevazione.': {
    paragraphs: [
      'Con la pratica selezionata nell’Elenco pratiche, aprire la scheda Luoghi e dati nel pannello Dettaglio pratica selezionata. Qui sono riepilogati la descrizione del luogo, le coordinate del punto, i dati catastali (Comune, Sezione, Foglio e Mappale), i Dati tecnici rilevati, le Annotazioni tecniche del Tecnico rilevatore e le matricole.',
      'Nella lavorazione tecnica gli stessi dati si trovano nella scheda Luoghi e dati tecnici.'
    ]
  },
  'Visualizzare la pratica sulla mappa.': {
    paragraphs: [
      'Con la pratica selezionata nell’Elenco pratiche, aprire la scheda Mappa nel pannello Dettaglio pratica selezionata. Se nella pratica è stato registrato un punto, la mappa lo visualizza nella relativa posizione; in assenza di localizzazione viene mostrata la relativa segnalazione.',
      'Gli strumenti della mappa sono gli stessi della lavorazione tecnica. In basso a destra si trovano Bussola, Posizione, Estensione precedente e successiva, Zoom, Home e Centra sul punto; quest’ultimo riporta la mappa sul punto della pratica ed è disattivato quando il punto non è presente. In alto si trovano Mappa di base, Misura, l’eventuale Elenco layer e Schermo intero.',
      'Per effettuare ricerche cartografiche su particelle, opere o infrazioni utilizzare invece la vista Mappa dalla Home o dal menu laterale. Le funzioni della vista Mappa sono descritte nel Cap. 20.'
    ]
  },
  'Consultare la Nota spese.': {
    paragraphs: [
      'Con la pratica selezionata nell’Elenco pratiche, aprire la scheda Nota spese nel pannello Dettaglio pratica selezionata. Vengono mostrati i costi già registrati, il riepilogo delle categorie e, quando presenti, i dati delle attrezzature interessate dalla violazione dell’art. 30. Per la compilazione della Nota spese vedere Cap. 18.'
    ]
  },
  'Consultare e aprire gli allegati.': {
    paragraphs: [
      'Con la pratica selezionata nell’Elenco pratiche, aprire la scheda Allegati nel pannello Dettaglio pratica selezionata. La documentazione è distinta, quando presente, tra allegati tecnici e allegati amministrativi. Selezionare il file che interessa per aprirlo nel visualizzatore. Per la gestione degli Allegati vedere Cap. 24.1.'
    ]
  },
  'Ricostruire l’iter della pratica.': {
    paragraphs: [
      'Con la pratica selezionata nell’Elenco pratiche, aprire la scheda Iter nel pannello Dettaglio pratica selezionata. Ogni blocco mostra il passaggio della pratica, il ruolo che l’ha lavorata, il destinatario, le date e, quando presenti, le modifiche ai dati, agli allegati e le motivazioni dei rimandi. La scheda consente quindi di verificare i passaggi già compiuti e individuare la fase corrente della pratica.',
      'Se la scheda Iter è già selezionata, selezionarla nuovamente per invertire l’ordine cronologico degli eventi. In questo modo è possibile passare rapidamente dagli eventi più recenti ai meno recenti e viceversa. Per la lettura dettagliata dell’Iter vedere Cap. 24.3.'
    ]
  },
  'Aprire Elenco pratiche e scegliere anzitutto la scheda coerente con lo scopo: In attesa mia, In attesa di altri o Tutte le pratiche.': {
    paragraphs: [
      'Aprire l’Elenco pratiche dalla Home oppure dal menu laterale. Le tre schede si trovano sopra la tabella delle pratiche. Selezionare la scheda In attesa mia per le pratiche che richiedono un proprio intervento, In attesa di altri per quelle presso altri ruoli oppure Tutte le pratiche per consultare l’intero insieme accessibile al proprio profilo.',
      'Il numero mostrato accanto al nome di ciascuna scheda indica quante pratiche contiene in quel momento.'
    ]
  },
  'Aprire il pannello filtri quando serve restringere l’elenco e impostare uno o più criteri disponibili.': {
    paragraphs: [
      'Il pulsante Filtri si trova sopra la tabella, a destra delle schede In attesa mia, In attesa di altri e Tutte le pratiche. Premendolo si apre, immediatamente sotto le schede, la fascia dei filtri; premendolo di nuovo la fascia si chiude, ma i filtri impostati restano attivi.',
      'I filtri possono essere utilizzati singolarmente oppure insieme e vengono applicati alla scheda selezionata. Sotto la fascia dei filtri è indicato quante pratiche sono mostrate rispetto a quelle presenti nella scheda, ad esempio «Mostrate 9 pratiche su 9 della scheda corrente».'
    ],
    bullets: [
      'Tipo: aprire il menu a tendina e scegliere Rilevazione, Rapporto o Atto per indicare a quale numero si riferisce il valore scritto nel campo Numero: il numero della rilevazione, il numero del rapporto tecnico o il numero dell’Atto di accertamento. Scegliendo Rapporto o Atto senza indicare un numero, l’elenco mostra tutte le pratiche alle quali è già stato attribuito, rispettivamente, il numero del rapporto tecnico o quello dell’Atto di accertamento.',
      'Numero: scrivere, con le sole cifre, il numero da cercare. La ricerca avviene sul numero esatto e non su parte di esso. Se nel menu Tipo non è stato scelto alcun valore, il numero viene cercato tra i numeri di rilevazione, di rapporto tecnico e di Atto di accertamento.',
      'Origine: aprire il menu a tendina per scegliere se vedere le pratiche nate da una rilevazione del Tecnico rilevatore (TR) o quelle create dall’Istruttore tecnico (IT).',
      'Area e Settore: aprire i menu a tendina per limitare l’elenco alle pratiche di un’Area e di un Settore. Quando si cambia l’Area, il Settore viene reimpostato su Tutti.',
      'Dal e Al: scrivere le date, oppure sceglierle dal calendario, per limitare l’elenco alle pratiche la cui data di rilevazione è compresa nell’intervallo indicato.',
      'Stato: aprire il menu a tendina per mostrare soltanto le pratiche che, nella colonna Il mio stato, hanno il valore selezionato.',
      'Pulisci filtri (pulsante con l’icona dell’imbuto barrato): rimuove tutti i criteri impostati.'
    ]
  },
  'Ordinare le colonne utili; per il lavoro corrente è normalmente utile mantenere visibile l’Ultimo aggiornamento.': {
    paragraphs: [
      'Per ordinare l’elenco fare clic sull’intestazione della colonna interessata. Il primo clic imposta l’ordine crescente, il secondo quello decrescente e il terzo rimuove quella colonna dall’ordinamento.',
      'È possibile utilizzare più colonne: il numero accanto al simbolo di ordinamento indica la priorità del criterio. Il pulsante circolare ↺, accanto a Filtri, ripristina l’ordinamento predefinito.'
    ]
  },
  'Per azzerare la ricerca utilizzare Pulisci filtri: questo evita che una pratica risulti apparentemente “scomparsa” a causa di un filtro rimasto attivo.': {
    paragraphs: [
      'Nella fascia dei filtri premere il pulsante Pulisci filtri, con l’icona dell’imbuto barrato. Il comando azzera Tipo, Numero, Origine, Area, Settore, intervallo di date e Stato e riporta la scheda selezionata al proprio insieme completo di pratiche.',
      'Se Pulisci filtri non è attivo, non risultano criteri di filtro impostati.'
    ]
  },
  'Selezionare una pratica per visualizzarne i dettagli e le azioni disponibili.': {
    paragraphs: [
      'Fare clic sulla riga della pratica interessata: la riga viene evidenziata e il pannello Dettaglio pratica selezionata, sulla destra, mostra i dati della pratica e le relative schede di consultazione.',
      'Nella parte inferiore della vista si aggiorna anche l’area Azioni, nella quale sono attivi soltanto i comandi disponibili per il proprio ruolo e per lo stato in cui si trova la pratica.'
    ]
  },
  'Archiviare un allarme quando il comando è disponibile.': {
    paragraphs: [
      'Nel pannello Allarmi e scadenze individuare l’allarme interessato e premere il pulsante Archivia sulla stessa riga.',
      'L’archiviazione rimuove la voce dal pannello degli allarmi attivi; non modifica lo stato della pratica né cancella gli eventi già registrati nell’Iter. Per il quadro completo degli allarmi vedere Cap. 25.1.'
    ]
  },
  'Aprire la pratica interessata dall’allarme o dalla scadenza.': {
    paragraphs: [
      'Nel pannello Allarmi e scadenze individuare la voce interessata e premere il pulsante Apri pratica.',
      'Il gestionale apre l’Elenco pratiche e seleziona automaticamente la pratica corrispondente.'
    ]
  },
  'Aprire Nuova pratica dalla Home o dal menu.': {
    paragraphs: [
      'Dalla Home selezionare la card Nuova pratica. Se ci si trova già in un’altra vista, utilizzare la voce Nuova pratica nel menu laterale.',
      'La vista si apre direttamente sulla scheda Trasgressore; se l’Istruttore tecnico è assegnato a più Settori, il gestionale richiede prima di scegliere quello della nuova pratica. Con un solo Settore la scelta non è richiesta.'
    ]
  },
  'Aprire Mappa e selezionare Dati catastali.': {
    paragraphs: [
      'Aprire la vista Mappa dalla Home o dal menu laterale. Nel pannello di ricerca selezionare la ricerca Dati catastali per visualizzare i criteri dedicati alla ricerca delle particelle.',
      'La ricerca viene costruita progressivamente a partire dal Comune e può essere affinata con Sezione, Foglio e Mappale.'
    ],
    figure: 'Figura – Mappa del gestionale'
  },
  'Aprire Dashboard e restare su Stato operativo per verificare il carico corrente.': {
    paragraphs: [
      'Aprire la vista Dashboard dalla Home o dal menu laterale. All’apertura viene mostrata la vista Stato operativo, che riepiloga il carico corrente e separa le pratiche In attesa mia da quelle In attesa di altri.',
      'Nella stessa schermata sono disponibili gli indicatori sulle pratiche ferme oltre la soglia e sulla fase sanzionatoria, oltre alle ripartizioni per fase e ruolo competente.'
    ],
    figure: 'Figura – Dashboard operativa'
  },
  'Usare Statistiche quando serve leggere il fenomeno per periodo, Settore o tipologia di infrazione.': {
    paragraphs: [
      'Nella parte superiore della Dashboard selezionare la scheda Statistiche. La vista mostra il quadro dinamico delle pratiche e mette a disposizione i periodi predefiniti e i filtri interattivi per Settore e tipologia di infrazione.',
      'Selezionando una voce nei riquadri di analisi, gli altri indicatori vengono aggiornati in base alla selezione.'
    ],
    figure: 'Figura – Dashboard statistiche'
  },
  'Aprire Regolamento irriguo.': {
    paragraphs: [
      'Aprire la vista Regolamento irriguo dalla Home o dal menu laterale. A sinistra viene mostrato l’indice, mentre a destra compare il testo dell’articolo selezionato.',
      'È possibile cercare direttamente un articolo o una parola oppure navigare le sezioni dell’indice.'
    ],
    figure: 'Figura – Consultazione del Regolamento irriguo'
  },
  'Controllare Trasgressore, Contestazioni, allegati e Iter e completare i soli dati resi modificabili nella fase corrente.': {
    paragraphs: [
      'Con la pratica selezionata e in carico, premere nell’area Azioni il pulsante con l’icona della matita, «Apri la gestione amministrativa della pratica»: si apre la lavorazione amministrativa, con la barra delle schede nella parte superiore. Nella scheda Trasgressore controllare i dati del soggetto al quale verrà notificato l’Atto; nella scheda Contestazioni controllare, nel Dettaglio contestazioni, le violazioni contestate e, negli Importi totali, gli importi calcolati dal gestionale; nella scheda Allegati controllare la documentazione della pratica.',
      'I dati in sola lettura non possono essere modificati dall’Istruttore amministrativo in nessuna scheda: se uno di essi non è corretto, esprimere l’esito Non conforme, come descritto al passaggio 5.'
    ],
    figure: 'Figura – Contestazioni nella lavorazione amministrativa'
  },
  'Aprire Gestisci istruttoria nella sezione Iter approvativo.': {
    paragraphs: [
      'Aprire la scheda Iter approvativo della pratica. Nella parte inferiore della pagina, nell’area Azioni, utilizzare il comando Gestisci istruttoria per aprire il pannello con gli esiti disponibili nella fase corrente.',
      'Prima di confermare un esito verificare il riepilogo mostrato nella stessa scheda, perché da qui si ricostruiscono anche gli eventuali rimandi e rientri di integrazione.'
    ],
    figure: 'Figura – Iter approvativo amministrativo'
  },
  'Controllare l’Anteprima fascicolo e la completezza della documentazione.': {
    paragraphs: [
      'Aprire la scheda Anteprima fascicolo dalla barra delle schede della lavorazione amministrativa e controllare che il fascicolo contenga tutti i documenti, nell’ordine previsto.',
      'Nel pannello laterale è possibile vedere quali documenti tecnici e amministrativi sono inclusi.'
    ],
    figure: 'Figura – Anteprima fascicolo'
  },
  'Usare Genera bozza per creare il documento Word della determinazione; se i dati cambiano e il sistema segnala che la bozza è da rigenerare, usare Rigenera bozza.': {
    paragraphs: [
      'Nella barra Azioni della scheda Iter approvativo premere il pulsante con l’icona della matita su un foglio, che porta il nome «Genera bozza»: il gestionale produce il documento Word della determinazione con i dati della pratica e lo scarica sul computer.',
      'Dopo la prima generazione lo stesso pulsante assume il nome «Rigenera bozza»: utilizzarlo quando il gestionale segnala che la bozza deve essere rigenerata.'
    ],
    figure: 'Figura – Proposta di contestazione e determinazione'
  },
  'Aprire la sezione Notifica e completare, nell’ordine consentito dall’interfaccia, Modalità di pagamento, Tipo di notifica e Spese di notifica.': {
    paragraphs: [
      'Con la pratica selezionata e in carico, aprire la lavorazione amministrativa con il pulsante con l’icona della matita dell’area Azioni e selezionare la scheda Notifica. I dati si compilano nella sezione Preparazione dell’Atto e della notifica.',
      'Scegliere la Modalità di pagamento (Cap. 15), il Tipo di notifica e indicare le Spese di notifica. Le Spese di notifica concorrono al totale da pagare e devono essere indicate anche quando non sono previste: in questo caso scrivere 0,00.'
    ],
    figure: 'Figura – Notifica e dati di pagamento'
  },
  'Aprire le Azioni e scegliere l’azione “… non competente”.': {
    paragraphs: [
      'Con la pratica selezionata nell’Elenco pratiche, premere il pulsante Gestisci istruttoria nell’area Azioni, aprire il menu a tendina Azione e selezionare la voce che riporta il nome del Settore della pratica seguito da «non competente», ad esempio «Settore Distretto 2 Serramanna non competente».',
      'Se la voce non compare nel menu, la rilevazione non può essere segnalata: è stata creata da un Istruttore tecnico, ha già il numero del rapporto tecnico oppure, nel punto della rilevazione, il Tecnico rilevatore non ha dovuto scegliere fra più Settori.'
    ]
  },
  'Selezionare il Settore ritenuto competente.': {
    paragraphs: [
      'Sotto il menu Azione compare il menu a tendina Settore ritenuto competente: aprirlo e selezionare il Settore al quale appartiene la rilevazione. Il menu propone soltanto i Settori della stessa Area fra i quali il Tecnico rilevatore ha dovuto scegliere; se il Settore alternativo è uno solo, allora è già selezionato.'
    ]
  },
  'Inserire la Motivazione e confermare.': {
    paragraphs: [
      'Nel campo Motivazione, che è obbligatorio, spiegare perché la rilevazione è di competenza del Settore indicato, ad esempio a quale distretto, tratto di rete o manufatto si riferisce la violazione.',
      'Il pannello avverte che, se il Capo Settore trasferirà la rilevazione, i dati inseriti nell’istruttoria andranno persi e saranno ripristinati i valori inviati dal Tecnico rilevatore. Premere quindi il pulsante Conferma.'
    ]
  },
  'Valutare la segnalazione: Settore indicato, motivazione e, se utile, posizione del punto nella scheda Mappa del Dettaglio pratica.': {
    paragraphs: [
      'Con la pratica selezionata, premere il pulsante Gestisci istruttoria nell’area Azioni: in testa al pannello sono riportati il Settore indicato dall’Istruttore tecnico e la sua motivazione.',
      'Per verificare dove si trova il punto della rilevazione, aprire la scheda Mappa nel pannello Dettaglio pratica selezionata.'
    ]
  },
  'Se la segnalazione è fondata, scegliere “Trasferisci al Settore …”, inserire eventuali Ulteriori annotazioni e confermare.': {
    paragraphs: [
      'Nel menu a tendina Azione del pannello Gestisci istruttoria selezionare la voce «Trasferisci al …», seguita dal nome del Settore indicato dall’Istruttore tecnico. Nel campo Ulteriori annotazioni è possibile aggiungere, facoltativamente, indicazioni per il Capo Settore di destinazione.',
      'Il pannello avverte che, con il trasferimento, i dati inseriti nell’istruttoria vanno persi e sono ripristinati i valori inviati dal Tecnico rilevatore. Premere il pulsante Conferma: la rilevazione passa al Capo Settore del Settore indicato, che deve prenderla in carico.'
    ]
  },
  'Se la segnalazione non è fondata, rimandare la pratica all’Istruttore tecnico indicando la motivazione.': {
    paragraphs: [
      'Nel menu a tendina Azione del pannello Gestisci istruttoria selezionare la voce «Rimanda all’Istruttore tecnico» e compilare il pannello come descritto nel paragrafo 6.1, passaggio 5, spiegando nel campo di testo perché la rilevazione resta di competenza del Settore. Premere quindi il pulsante Conferma. La pratica torna all’Istruttore tecnico, che la prende di nuovo in carico e prosegue l’istruttoria.'
    ]
  }
}


function getReviewedStepHelp(text: string, sectionTitle = '', chapterTitle = ''): GuideStepHelp | null {
  const lower = text.toLowerCase()
  const section = sectionTitle.toLowerCase()
  const chapter = chapterTitle.toLowerCase()

  // Revisione qualitativa 210: casi che non devono ricadere nei fallback generici.
  if (chapter.startsWith('6. verifica del capo settore') && lower.startsWith('se la pratica è corretta, scegliere conforme')) {
    return { paragraphs: [
      'Nel menu a tendina Azione del pannello Gestisci istruttoria selezionare la voce Conforme. Il pannello indica che l’istruttoria verrà trasmessa al Responsabile dell’istruttoria tecnica; nel campo sottostante è possibile aggiungere, facoltativamente, le proprie annotazioni sull’esito della verifica.',
      'Premere il pulsante Conferma. La pratica passa al Responsabile dell’istruttoria tecnica, che la trova nella propria scheda In attesa mia, con il valore Da prendere in carico.'
    ] }
  }
  if (chapter.startsWith('7. validazione del responsabile') && lower.startsWith('se l’istruttoria è corretta, scegliere conforme')) {
    return { paragraphs: [
      'Nel menu a tendina Esito verifica del pannello Gestisci istruttoria selezionare la voce Conforme. Il pannello indica che l’istruttoria verrà validata e trasmessa al Direttore tecnico; nel campo sottostante è possibile aggiungere, facoltativamente, le proprie annotazioni sull’esito della verifica.',
      'Premere il pulsante Conferma. La pratica passa al Direttore tecnico, che la trova nella propria scheda In attesa mia, con il valore Da prendere in carico.'
    ] }
  }
  if (chapter.startsWith('7. validazione del responsabile') && lower.startsWith('se servono integrazioni, rimandare la pratica all’istruttore tecnico')) {
    return { paragraphs: [
      'Nel menu a tendina Esito verifica del pannello Gestisci istruttoria selezionare la voce Da integrare/rettificare. Nella sezione Dati da integrare o rettificare spuntare almeno una delle voci proposte: Trasgressore, Violazione, Descrizione dettagliata della violazione, Altre circostanze rilevanti, Luoghi e dati tecnici, Nota spese, Allegati o Altro. Nel campo di testo sottostante descrivere le correzioni richieste; se si è spuntata la voce Altro, il campo è obbligatorio.',
      'Premere il pulsante Conferma. La pratica torna all’Istruttore tecnico; dopo la correzione, l’esito dell’integrazione ritorna al Responsabile dell’istruttoria tecnica passando dal Capo Settore, come descritto nel Cap. 9.'
    ] }
  }
  if (chapter.startsWith('8. approvazione del direttore') && lower.startsWith('per l’esito positivo selezionare conforme')) {
    return { paragraphs: [
      'Nel menu a tendina Esito verifica del pannello Gestisci istruttoria selezionare la voce Conforme. Il pannello indica che l’istruttoria verrà approvata e trasmessa al Responsabile dell’istruttoria amministrativa per l’avvio della fase amministrativa; nel campo sottostante è possibile aggiungere, facoltativamente, le proprie annotazioni.',
      'Premere il pulsante Conferma. La fase tecnica si conclude e il Responsabile dell’istruttoria amministrativa trova la pratica nella propria scheda In attesa mia.'
    ] }
  }
  if (chapter.startsWith('8. approvazione del direttore') && lower.startsWith('per una richiesta di integrazione selezionare')) {
    return { paragraphs: [
      'Nel menu a tendina Esito verifica del pannello Gestisci istruttoria selezionare la voce Da integrare/rettificare. Nella sezione Dati da integrare o rettificare spuntare gli aspetti da correggere. Oltre alle voci disponibili anche per il Capo Settore e il Responsabile dell’istruttoria tecnica, il Direttore tecnico può spuntare Occorrenza e Grado di gravità; queste due voci sono attive soltanto se le violazioni della pratica le prevedono. Nel campo di testo sottostante descrivere le correzioni richieste; se si è spuntata la voce Altro, il campo è obbligatorio.',
      'Il destinatario viene individuato automaticamente dal gestionale in base agli aspetti spuntati: se sono spuntati soltanto Occorrenza, Grado di gravità o entrambi, la pratica viene rimandata al Responsabile dell’istruttoria tecnica; in tutti gli altri casi viene rimandata all’Istruttore tecnico. Premere quindi il pulsante Conferma.'
    ] }
  }
  if (chapter.startsWith('9. integrazioni tecniche') && lower === 'aprire la pratica rimandata per integrazione.') {
    return { paragraphs: [
      'Fare clic sulla campanella, in alto a destra, e premere il pulsante Apri pratica sull’allarme «Richiesta integrazione ricevuta», se si deve eseguire la correzione, oppure «Esito integrazione ricevuto», se si deve trasmettere un esito ricevuto da un altro ruolo. In alternativa, aprire l’Elenco pratiche, selezionare la scheda In attesa mia e fare clic sulla riga della pratica, che nella colonna Il mio stato riporta il valore Da prendere in carico.',
      'La richiesta di integrazione si legge nella scheda Iter, come descritto al passaggio 3.'
    ] }
  }
  if (chapter.startsWith('17. ricorso') && lower.startsWith('se la decisione del cda richiede una nuova istruttoria amministrativa')) {
    return { paragraphs: [
      'La riapertura è registrata dal Responsabile dell’istruttoria amministrativa, su indicazione del Direttore amministrativo.',
      'La procedura è descritta nel paragrafo 17.3.'
    ] }
  }
  if (chapter.startsWith('19. prezzari') && lower === 'aprire prezzari e selezionare caricamento.') {
    return { paragraphs: [
      'Aprire la vista Prezzari dalla Home oppure dal menu laterale e selezionare la sezione Caricamento.',
      'La sezione contiene i campi per importare un nuovo prezzario e la tabella dei prezzari già importati.'
    ] }
  }
  if (chapter.startsWith('19. prezzari') && lower === 'aprire prezzari e selezionare gestione.') {
    return { paragraphs: [
      'Aprire la vista Prezzari dalla Home oppure dal menu laterale e selezionare la sezione Gestione.',
      'Il nuovo prezzo si crea con il pulsante Nuovo prezzo della sezione.'
    ] }
  }
  if (chapter.startsWith('19. prezzari') && lower === 'aprire prezzari, selezionare gestione e creare un nuovo prezzo.') {
    return { paragraphs: [
      'Aprire la vista Prezzari dalla Home oppure dal menu laterale, selezionare la sezione Gestione e premere il pulsante Nuovo prezzo.',
      'Nel modulo che si apre scegliere ANALIZZATA nel campo Tipologia; i dati dell’intestazione vanno salvati prima di inserire le righe dell’analisi.'
    ] }
  }
  if (chapter.startsWith('19. prezzari') && lower === 'aprire prezzari e selezionare gestione.') {
    return { paragraphs: [
      'Aprire la vista Prezzari dalla Home oppure dal menu laterale e selezionare la sezione Gestione.',
      'Utilizzare la ricerca per individuare il nuovo prezzo già esistente che deve essere modificato, quindi selezionare la relativa riga.'
    ] }
  }
  if (chapter.startsWith('19. prezzari') && lower.startsWith('il responsabile dell’istruttoria tecnica apre prezzari')) {
    return { paragraphs: [
      'Il Responsabile dell’istruttoria tecnica apre Prezzari dalla Home o dal menu laterale e seleziona Parametri; da qui può gestire Parametri nota spese e Prezzi delle attrezzature.',
      'Il Responsabile dell’istruttoria amministrativa apre invece Parametri sanzionatori, dove sono disponibili Sanzioni, riduzioni e cauzione. In entrambi i casi selezionare quindi l’archivio da consultare o modificare.'
    ] }
  }
  if (chapter.startsWith('21. dashboard') && lower === 'aprire report.') {
    return { paragraphs: [
      'Aprire la vista Report dalla Home oppure dal menu laterale. La vista mostra la tabella delle pratiche accessibili al proprio ruolo con i filtri disponibili nella parte superiore.',
      'Prima di esportare, applicare i filtri necessari e controllare che l’insieme visualizzato corrisponda alle pratiche che si intendono includere.'
    ] }
  }
  if (chapter.startsWith('23. gestione utenti') && lower === 'aprire gestione utenti e usare nuovo utente.') {
    return { paragraphs: [
      'Aprire la vista Gestione utenti dalla Home oppure dal menu laterale e utilizzare il comando Nuovo utente.',
      'Si apre il pannello Seleziona membro AGOL, che elenca i membri dell’organizzazione ArcGIS Online del Consorzio.'
    ] }
  }
  if (chapter.startsWith('24. allegati') && lower.startsWith('se si tratta di una richiesta di integrazione, leggere la motivazione')) {
    return { paragraphs: [
      'Nell’Iter individuare l’evento con cui è stata richiesta l’integrazione e leggere la motivazione e il ruolo che ha aperto il rimando.',
      'Proseguire negli eventi successivi cercando Esito integrazione trasmesso. Seguire questi passaggi fino al ritorno dell’esito al ruolo che aveva richiesto la correzione: da quel punto riprende la normale verifica, validazione o approvazione.'
    ] }
  }

  if (chapter.startsWith('4. nuova rilevazione') && lower === 'aprire la nuova rilevazione ricevuta.') {
    return { paragraphs: [
      'Fare clic sulla campanella, in alto a destra, e premere il pulsante Apri pratica sull’allarme «Nuova rilevazione ricevuta»: si apre l’Elenco pratiche con la rilevazione già selezionata. In alternativa, aprire l’Elenco pratiche, selezionare la scheda In attesa mia e fare clic sulla riga della rilevazione, che nella colonna Il mio stato riporta il valore Da prendere in carico.'
    ] }
  }
  if (chapter.startsWith('10. ingresso nella fase amministrativa') && lower === 'aprire la nuova istruttoria amministrativa.') {
    return { paragraphs: [
      'Fare clic sulla campanella, in alto a destra, e premere il pulsante Apri pratica sull’allarme «Nuova istruttoria ricevuta»: si apre l’Elenco pratiche con la pratica già selezionata. In alternativa, aprire l’Elenco pratiche, selezionare la scheda In attesa mia e fare clic sulla riga della pratica, che nella colonna Fase istruttoria riporta il valore Amministrativa e nella colonna Il mio stato il valore Da prendere in carico.'
    ] }
  }
  if (chapter.startsWith('10. ingresso nella fase amministrativa') && lower === 'confermare l’istruttore amministrativo selezionato.') {
    return { paragraphs: [
      'Premere il pulsante Conferma, che resta disattivato finché non è stato scelto un nominativo. L’assegnazione viene registrata nell’Iter e la pratica passa all’Istruttore amministrativo selezionato.'
    ] }
  }

  if (chapter.startsWith('11. istruttoria amministrativa') && lower === 'valutare l’istruttoria amministrativa.') {
    return { paragraphs: [
      'Nella lavorazione amministrativa aprire la scheda Iter approvativo e premere il pulsante Gestisci istruttoria nella barra Azioni della scheda. Questo pulsante è riservato all’Istruttore amministrativo e non va confuso con il pulsante Gestisci istruttoria dell’area Azioni dell’Elenco pratiche.',
      'Nel pannello che si apre, il menu a tendina Esito propone le voci Conforme e Non conforme.'
    ] }
  }

  if (chapter.startsWith('6. verifica del capo settore') && (lower === 'aprire gestisci istruttoria.' || lower === 'scegliere l’esito della verifica.')) {
    return { paragraphs: [
      'Con la pratica selezionata e presa in carico, premere il pulsante Gestisci istruttoria nell’area Azioni e aprire il menu a tendina Azione. Il menu propone le voci Conforme, «Rimanda all’Istruttore tecnico» e, soltanto finché alla pratica non è stato attribuito il numero del rapporto tecnico, «Respingi rilevazione» o «Respingi istruttoria».',
      'Selezionare Conforme se l’istruttoria è corretta (passaggio 4), «Rimanda all’Istruttore tecnico» se occorrono correzioni (passaggio 5), oppure la voce di respingimento se la violazione non sussiste o l’accertamento non può proseguire (passaggio 6).'
    ] }
  }
  if (chapter.startsWith('7. validazione del responsabile') && (lower === 'aprire gestisci istruttoria.' || lower === 'scegliere l’esito della validazione tecnica.')) {
    return { paragraphs: [
      'Per esprimere l’esito, premere il pulsante Gestisci istruttoria nell’area Azioni. Nel pannello che si apre, il menu a tendina Esito verifica propone le voci Conforme, Da integrare/rettificare. Il Responsabile dell’istruttoria tecnica non può respingere la pratica.',
      'Selezionare Conforme se l’istruttoria è corretta (passaggio 5) oppure Da integrare/rettificare se occorrono correzioni da parte dell’Istruttore tecnico (passaggio 6).'
    ] }
  }
  if (chapter.startsWith('8. approvazione del direttore') && (lower === 'aprire gestisci istruttoria.' || lower === 'scegliere l’esito dell’approvazione tecnica.')) {
    return { paragraphs: [
      'Per esprimere l’esito, premere il pulsante Gestisci istruttoria nell’area Azioni. Nel pannello che si apre, il menu a tendina Esito verifica propone le voci Conforme, Da integrare/rettificare e Non conforme / respinta.',
      'Selezionare Conforme per approvare l’istruttoria (passaggio 4), Da integrare/rettificare se occorrono correzioni (passaggio 5) oppure Non conforme / respinta se la violazione non sussiste o l’accertamento non può proseguire (passaggio 6).'
    ] }
  }
  if (chapter.startsWith('10. ingresso nella fase amministrativa') && (lower.startsWith('aprire gestisci istruttoria') || lower.startsWith('assegnare la pratica a un istruttore amministrativo'))) {
    return { paragraphs: [
      'Con la pratica selezionata e presa in carico, premere il pulsante Gestisci istruttoria nell’area Azioni. Nel pannello che si apre, aprire il menu a tendina Azione e selezionare la voce «Assegna all’Istruttore amministrativo».',
      'Sotto il menu Azione compare il menu a tendina Istruttore amministrativo, che elenca gli Istruttori amministrativi disponibili: selezionare quello al quale affidare l’istruttoria.'
    ] }
  }
  if (chapter.startsWith('12. verifica del responsabile') && (lower === 'aprire gestisci istruttoria.' || lower === 'scegliere l’esito della verifica amministrativa.')) {
    return { paragraphs: [
      'Dopo avere consultato, nella lavorazione amministrativa, l’Iter approvativo, il fascicolo e gli allegati, chiuderla con il pulsante Chiudi e tornare all’Elenco pratiche. Con la pratica ancora selezionata, utilizzare il comando Gestisci istruttoria nell’area Azioni dell’Elenco pratiche. Il pulsante Gestisci istruttoria presente nella barra Azioni della lavorazione amministrativa è riservato all’Istruttore amministrativo e non è visibile al Responsabile dell’istruttoria amministrativa.',
      'Nel pannello Gestisci istruttoria aprire il menu a tendina Azione e selezionare l’esito della verifica. Selezionando l’esito Conforme, il fascicolo viene validato e restituito all’Istruttore amministrativo assegnato per gli adempimenti successivi. Selezionando l’esito Non conforme, occorre indicare quali aspetti devono essere integrati: se si tratta di aspetti amministrativi, la pratica viene restituita all’Istruttore amministrativo; se si tratta di aspetti tecnici, la pratica viene trasmessa al Responsabile dell’istruttoria tecnica. Il destinatario viene individuato automaticamente dal gestionale in base agli aspetti indicati.'
    ] }
  }
  if (chapter.startsWith('14. atto di accertamento') && section.includes('responsabile dell’istruttoria amministrativa') && (lower === 'aprire gestisci istruttoria.' || lower === 'scegliere l’esito della verifica dell’atto.')) {
    return { paragraphs: [
      'Dopo avere confrontato, nella lavorazione amministrativa, la bozza dell’Atto con la pratica e con la determinazione approvata, chiuderla con il pulsante Chiudi e tornare all’Elenco pratiche. Con la pratica ancora selezionata, utilizzare il comando Gestisci istruttoria nell’area Azioni dell’Elenco pratiche. Il pulsante Gestisci istruttoria presente nella barra Azioni della lavorazione amministrativa è riservato all’Istruttore amministrativo e non è visibile al Responsabile dell’istruttoria amministrativa.',
      'Nel pannello Gestisci istruttoria aprire il menu a tendina Azione e selezionare l’esito della verifica. Selezionando l’esito Conforme, l’Atto viene approvato, la pratica torna all’Istruttore amministrativo e l’Iter registra l’evento “Atto di accertamento approvato”. Selezionando l’esito Non conforme, occorre indicare la motivazione: la pratica viene restituita all’Istruttore amministrativo per la correzione dell’Atto. In questa fase non è possibile aprire una nuova integrazione tecnica.'
    ] }
  }

  if (chapter.startsWith('13. determinazione') && section.includes('inviare e riacquisire il fascicolo protocollato')) {
    if (lower.startsWith('quando sono disponibili i pdf protocollati')) {
      return { paragraphs: [
        'Nella barra Azioni della scheda Iter approvativo premere il pulsante con l’icona della freccia verso l’alto, che porta il nome «Carica fascicolo protocollato», e selezionare insieme tutti i PDF restituiti dal protocollo, senza caricarli uno alla volta. Il gestionale li confronta con il fascicolo trasmesso: controlla il numero dei file, la presenza dei documenti attesi e gli estremi di protocollo.',
        'Se il controllo è superato, le copie protocollate sostituiscono quelle precedenti e il numero e la data di protocollo vengono riportati nella sezione Protocollazione fascicolo. Se il gestionale segnala un’incongruenza, procurarsi i documenti corretti e ripetere il caricamento.'
      ] }
    }
    if (lower.startsWith('salvare i dati di protocollo')) {
      return { paragraphs: [
        'Nella sezione Protocollazione fascicolo controllare il numero e la data di protocollo letti dai documenti.',
        'Premere il pulsante Salva per registrarli nella pratica: finché non sono salvati, non è possibile proseguire con la determinazione definitiva.'
      ] }
    }
  }
  if (chapter.startsWith('13. determinazione') && section.includes('completare la determinazione dopo il protocollo')) {
    if (lower.startsWith('convertire esternamente il word in pdf')) {
      return { paragraphs: [
        'Nella barra Azioni della scheda Iter approvativo premere il pulsante con l’icona della freccia verso l’alto, che in questa fase porta il nome «Carica PDF della determinazione e verifica corrispondenza», e selezionare il PDF.',
        'Il gestionale verifica che il PDF corrisponda al documento Word generato; superato il controllo, il nome del pulsante diventa «PDF della determinazione già caricato e verificato».'
      ] }
    }
    if (lower.startsWith('salvare gli estremi della determinazione')) {
      return { paragraphs: [
        'Nella barra Azioni della scheda Iter approvativo premere il pulsante con l’icona della busta, che in questa fase porta il nome «Prepara e-mail al Direttore». Il gestionale scarica sul computer il file .eml dell’e-mail, indirizzata ai destinatari configurati nella Rubrica (Cap. 22.1), con la determinazione allegata.',
        'Aprire il file .eml con il programma di posta elettronica, controllarlo e inviarlo. L’adozione della determinazione avviene fuori dal gestionale.'
      ] }
    }
  }

  if (chapter.startsWith('14. atto di accertamento') && section.includes('preparare e trasmettere la bozza')) {
    if (lower === 'salvare i dati richiesti.') {
      return { paragraphs: [
        'Premere il pulsante Salva.',
        'Finché manca uno di questi dati, il pulsante con l’icona della matita su un foglio resta disattivato e il suo nome indica il dato da completare, ad esempio «Definire prima la modalità di pagamento nella scheda Notifica».'
      ] }
    }
  }
  if (chapter.startsWith('14. atto di accertamento') && section.includes('completare l’atto approvato')) {
    if (lower.startsWith('convertire il word in pdf e caricare il pdf senza filigrana')) {
      return { paragraphs: [
        'Nella barra Azioni della scheda Notifica premere il pulsante con l’icona della freccia verso l’alto, che in questa fase porta il nome «Carica PDF senza filigrana», e selezionare il PDF.',
        'Il gestionale verifica che il contenuto corrisponda alla versione approvata dal Responsabile dell’istruttoria amministrativa; superato il controllo, il nome del pulsante diventa «PDF pronto per la firma».'
      ] }
    }
    if (lower.startsWith('quando sono disponibili i documenti protocollati')) {
      return { paragraphs: [
        'Nella barra Azioni della scheda Notifica premere il pulsante con l’icona della freccia verso l’alto, che in questa fase porta il nome «Carica insieme i PDF restituiti dal protocollo», e selezionare insieme tutti i PDF. Il gestionale controlla che siano presenti tutti i PDF richiesti, che l’Atto mantenga la firma digitale e che gli estremi di protocollo siano leggibili e coerenti.',
        'Se il gestionale segnala un’incongruenza, procurarsi i documenti corretti e ripetere il caricamento.'
      ] }
    }
    if (lower.startsWith('salvare gli estremi di protocollo acquisiti')) {
      return { paragraphs: [
        'Controllare il numero e la data di protocollo letti dai documenti.',
        'Premere il pulsante Salva: da questo momento sono disponibili le funzioni di notifica descritte nel Cap. 16.'
      ] }
    }
    if (lower.startsWith('dopo la firma digitale esterna')) {
      return { paragraphs: [
        'Ricevuto il PDF firmato digitalmente dal Direttore amministrativo, premere nella barra Azioni della scheda Notifica il pulsante con l’icona della freccia verso l’alto, che in questa fase porta il nome «Carica il PDF firmato digitalmente dal Direttore», e selezionare il documento.',
        'Il gestionale controlla l’integrità del contenuto, la presenza della firma digitale e l’identità del firmatario rispetto alla Rubrica. Per la gestione dei firmatari vedere Cap. 22.1. L’Amministratore del sistema può superare soltanto un disallineamento dell’identità, non l’assenza della firma né una modifica del contenuto.'
      ] }
    }
  }

  if (chapter.startsWith('15. modalità di pagamento')) {
    if (section.includes('impostare un piano di pagamento manuale') && lower.startsWith('caricare l’eventuale documento collegato')) {
      return { paragraphs: [
        'Nella riga della posizione premere il pulsante Carica bollettino, oppure Carica avviso pagoPA per una posizione pagoPA, e selezionare il PDF riferito a quella posizione.',
        'Il documento caricato può essere scaricato o eliminato con le icone della stessa riga, «Scarica documento» ed «Eliminare il documento». Premere quindi il pulsante Aggiorna della riga.'
      ] }
    }
    if (section.includes('caricare gli avvisi pagopa')) {
      if (lower.startsWith('selezionare insieme tutti i pdf prodotti')) {
        return { paragraphs: [
          'Selezionare in un’unica operazione l’avviso per l’unica soluzione e, quando previste, tutte le rate. Non caricare una parte del piano separatamente.',
          'Il gestionale legge dagli avvisi importo, codice avviso, IUV, Ente Creditore e scadenza, e controlla che i codici siano validi e univoci, che l’Ente Creditore sia quello atteso e che unica soluzione e rate siano coerenti con il totale dovuto.'
        ] }
      }
      if (lower.startsWith('controllare il piano pagopa')) {
        return { paragraphs: [
          'Nel piano ricostruito controllare, per l’unica soluzione e per ciascuna rata, i campi Importo dovuto, Scadenza, Codice avviso e IUV e il documento associato.',
          'Il totale delle rate deve corrispondere al totale dovuto, salvo l’eventuale arrotondamento centesimale gestito dal gestionale. Se il piano è incompleto o incoerente, correggere i PDF selezionati prima di salvare.'
        ] }
      }
      if (lower.startsWith('salvare il piano pagopa')) {
        return { paragraphs: [
          'Quando il piano è corretto, premere il pulsante Salva della lavorazione amministrativa: soltanto con il salvataggio gli avvisi caricati diventano definitivi.',
          'Dopo il salvataggio, se tutte le posizioni sono complete, lo Stato pagamento diventa Generato.'
        ] }
      }
    }
    if (section.includes('sostituire un piano pagopa') && (lower.startsWith('premere salva') || lower.startsWith('salvare il nuovo piano pagopa'))) {
      return { paragraphs: [
        'Premere il pulsante Salva della lavorazione amministrativa per rendere definitiva la sostituzione.',
        'Finché non si salva, l’operazione può essere annullata con il pulsante Annulla.'
      ] }
    }
  }

  if (chapter.startsWith('16. protocollo, notifica') && section.includes('registrare la notifica')) {
    if (lower.startsWith('usare carica documentazione esito notifica')) {
      return { paragraphs: [
        'Nella barra Azioni della scheda Notifica premere il pulsante con l’icona della freccia verso l’alto, che in questa fase porta il nome «Carica documentazione esito notifica», e selezionare il PDF protocollato che prova l’esito, ad esempio la relata, le ricevute PEC o l’avviso di ricevimento.',
        'Quando il documento contiene estremi leggibili, il gestionale ne legge numero e data di protocollo, li riporta nei campi N. protocollo esito notifica e Data protocollo esito notifica e archivia il PDF tra gli Allegati.'
      ] }
    }
    if (lower.startsWith('salvare l’esito della notifica')) {
      return { paragraphs: [
        'Controllare l’esito scelto e gli estremi letti dal documento e premere il pulsante Salva.',
        'Con gli esiti Notificata o Compiuta giacenza diventano compilabili le schede Ricorso, CdA e Definizione; con gli esiti Non notificata o Irreperibile restano bloccate. Se è stato scelto Altro, descrivere l’esito nel campo Note notifica.'
      ] }
    }
  }

  if (chapter.startsWith('17. ricorso')) {
    if (section.includes('registrare un ricorso') && (lower === 'premere salva.' || lower === 'salvare i dati del ricorso.')) {
      return { paragraphs: [
        'Premere il pulsante Salva della lavorazione amministrativa.',
        'Un ricorso presentato oltre il termine genera l’allarme «Ricorso presentato oltre il termine» (Cap. 16.3).'
      ] }
    }
    if (section.includes('riaprire e avviare una nuova istruttoria amministrativa')) {
      if (lower.startsWith('salvare la riapertura')) {
        return { paragraphs: [
          'Premere il pulsante Salva della lavorazione amministrativa.',
          'Chiudere quindi la lavorazione amministrativa con il pulsante Chiudi.'
        ] }
      }
      if (lower.startsWith('tornare a gestisci istruttoria')) {
        return { paragraphs: [
          'Nell’Elenco pratiche, con la pratica selezionata, premere il pulsante Gestisci istruttoria nell’area Azioni.',
          'Aprire il menu a tendina Azione e selezionare la voce «Avvia nuova istruttoria amministrativa». Se i dati della scheda Riapertura non sono completi e salvati, la voce lo segnala e non può essere confermata.'
        ] }
      }
      if (lower.startsWith('selezionare l’istruttore amministrativo che svolgerà')) {
        return { paragraphs: [
          'Nel menu a tendina Istruttore amministrativo, che compare sotto il menu Azione, selezionare l’Istruttore amministrativo che svolgerà la nuova istruttoria.',
          'Premere il pulsante Conferma: si apre il nuovo ciclo di riapertura e la pratica viene assegnata all’Istruttore amministrativo selezionato. Lo storico del ricorso, del CdA e della riapertura resta invariato.'
        ] }
      }
    }
    if (section.includes('registrare l’incasso e definire la pratica') && lower === 'aprire definizione.') {
      return { paragraphs: [
        'Nella lavorazione amministrativa selezionare la scheda Definizione dalla barra delle schede. La scheda contiene le sezioni Incasso e Definizione pratica.',
        'Si compila prima la sezione Incasso (passaggio 2) e poi la sezione Definizione pratica (passaggio 4).'
      ] }
    }
  }

  if (chapter.startsWith('18. nota spese') && (lower.startsWith('premere salva per rendere definitive') || lower === 'salvare la nota spese.')) {
    return { paragraphs: [
      'Premere il pulsante Salva della lavorazione tecnica.',
      'Il salvataggio rende definitive le voci e le quantità della Nota spese. Una Nota spese iniziata ma non completata deve essere completata oppure eliminata: finché ciò non avviene, il gestionale non consente di proseguire (Cap. 5.1).'
    ] }
  }

  if (chapter.startsWith('19. prezzari')) {
    if (section.includes('creare un nuovo prezzo elementare')) {
      if (lower.startsWith('creare un nuovo prezzo e scegliere tipologia')) {
        return { paragraphs: [
          'Nella sezione Gestione premere il pulsante Nuovo prezzo. Nel menu a tendina Tipologia scegliere ELEMENTARE: il prezzo viene inserito a mano e le righe di analisi non sono disponibili.',
          'Impostare Anno prezzario, Famiglia, Capitolo e Sottocapitolo. Scegliere una classificazione esistente o crearne una nuova. Il Codice articolo viene generato dal gestionale e resta in sola lettura.'
        ] }
      }
      if (lower === 'salvare.' || lower === 'salvare il nuovo prezzo elementare.') {
        return { paragraphs: [
          'Prima di salvare controllare Descrizione, Unità di misura, Prezzo unitario, stato Attivo ed eventuali Note. Per un prezzo ELEMENTARE il Prezzo unitario è obbligatorio e viene inserito manualmente.',
          'Utilizzare il pulsante Salva. Il nuovo prezzo viene registrato con il codice generato dal gestionale e, se Attivo, diventa disponibile come componente di altri prezzi analizzati.'
        ] }
      }
    }
    if (section.includes('creare un nuovo prezzo analizzato') && lower.startsWith('salvare l’intestazione')) {
      return { paragraphs: [
        'Dopo avere impostato Tipologia ANALIZZATA e compilato Anno prezzario, gerarchia, Descrizione, Unità di misura e Note, utilizzare il pulsante Salva per creare la testata del nuovo prezzo.',
        'Il Prezzo unitario non va inserito manualmente: dopo il salvataggio si abilita la sezione delle righe di analisi e il prezzo complessivo viene calcolato dalla somma degli importi delle componenti.'
      ] }
    }
    if (section.includes('modificare una voce esistente')) {
      if (lower.startsWith('cercare/selezionare')) {
        return { paragraphs: [
          'Nella sezione Gestione scrivere nel campo Cerca voce il codice o una parte della descrizione e individuare la voce da modificare.',
          'Controllare codice e tipologia prima di intervenire: per un prezzo ELEMENTARE è modificabile anche il prezzo unitario; per un prezzo ANALIZZATO il prezzo resta calcolato dall’analisi.'
        ] }
      }
      if (lower.startsWith('salvare le modifiche')) {
        return { paragraphs: [
          'Premere il pulsante Aggiorna del pannello Modifica testata Nuovo Prezzo.',
          'Controllare che la riga mostri i nuovi valori. L’eliminazione è un’operazione separata e viene bloccata se il prezzo è già utilizzato come componente di altre analisi.'
        ] }
      }
    }
    if (section.includes('creare o modificare un parametro') && (lower.startsWith('salvare.') || lower.startsWith('salvare il parametro'))) {
      return { paragraphs: [
        'Dopo avere compilato i campi previsti per il tipo di parametro, controllare anno, valore, stato Attivo, periodo di validità ed eventuali Note e utilizzare il pulsante Salva.',
        'Per scaricare l’elenco dei parametri dell’archivio scelto, premere il pulsante Esporta CSV.'
      ] }
    }
    if (section.includes('consultare una voce di prezzario')) {
      if (lower.startsWith('usare cerca per codice') || lower === 'cercare una voce di prezzario.') {
        return { paragraphs: [
          'Scrivere nel campo Cerca il codice o una parte della descrizione, della famiglia, del capitolo o del sottocapitolo. Per cancellare la ricerca premere il pulsante Pulisci ricerca.',
          'L’Elenco voci mostra soltanto le voci che corrispondono alla ricerca.'
        ] }
      }
      if (lower.startsWith('ordinare l’elenco')) {
        return { paragraphs: [
          'Fare clic sull’intestazione di una colonna dell’Elenco voci per ordinare l’elenco secondo quella colonna. Il pulsante Ripristina ordinamento predefinito riporta l’ordine iniziale.',
          'L’ordinamento si combina con la ricerca e con la Navigazione livelli.'
        ] }
      }
    }
  }

  if (chapter.startsWith('20. mappa')) {
    if (section.includes('cercare una particella catastale') && (lower === 'usare cerca.' || lower === 'eseguire la ricerca catastale.')) {
      return { paragraphs: [
        'Dopo avere scelto almeno il Comune e gli eventuali livelli successivi Sezione, Foglio e Mappale, utilizzare il pulsante Cerca.',
        'I risultati vengono elencati e la geometria corrispondente viene evidenziata sulla mappa.'
      ] }
    }
    if (section.includes('cercare un’opera') && (lower.startsWith('usare cerca') || lower === 'eseguire la ricerca delle opere.')) {
      return { paragraphs: [
        'Dopo avere impostato uno o più criteri tra Stato, Tipo e Nome, utilizzare il pulsante Cerca. Le opere che soddisfano i criteri vengono mostrate nell’elenco dei risultati e localizzate sulla mappa.',
        'Se i criteri non producono il risultato atteso, ridurli, oppure cancellarli con il pulsante Annulla, e ripetere la ricerca.'
      ] }
    }
    if (section.includes('cercare una pratica sulla mappa') && (lower.startsWith('usare cerca.') || lower === 'eseguire la ricerca delle pratiche.' || lower === 'eseguire la ricerca con cerca.')) {
      return { paragraphs: [
        'Dopo avere impostato i criteri, utilizzare il pulsante Cerca. Se si usa Numero pratica, verificare di avere selezionato anche il Tipo pratica corretto: Rilevazione, Rapporto tecnico oppure Atto di accertamento.',
        'L’elenco e la mappa mostrano soltanto le pratiche che il profilo corrente è autorizzato a vedere. Controllare il conteggio dei risultati e l’eventuale avviso che segnala la visualizzazione dei soli primi elementi.'
      ] }
    }
  }

  if (chapter.startsWith('21. dashboard')) {
    if (section.includes('la dashboard per il lavoro quotidiano') && lower.startsWith('selezionare i filtri interattivi')) {
      return { paragraphs: [
        'Nella sezione Statistiche selezionare un Settore o una tipologia di Infrazione dai filtri interattivi. Gli indicatori e i grafici della pagina si aggiornano in base alla selezione corrente.',
        'È possibile combinare le selezioni disponibili; utilizzare il pulsante Azzera filtri per ripristinare l’intero insieme di dati visibile al proprio profilo.'
      ] }
    }
    if (section.includes('consultare ed esportare il report') && lower.startsWith('ordinare le colonne')) {
      return { paragraphs: [
        'Fare clic sull’intestazione della colonna che si vuole utilizzare per l’ordinamento. Ripetere il clic per cambiare direzione; se la vista consente più criteri, l’ordine di priorità viene mostrato accanto alle intestazioni.',
        'Utilizzare il comando di reset dell’ordinamento per tornare alla disposizione predefinita senza modificare i filtri già impostati.'
      ] }
    }
  }

  if (chapter.startsWith('22. rubrica')) {
    if (section.includes('aggiungere un destinatario e-mail') && (lower === 'salvare.' || lower === 'salvare il destinatario e-mail.')) {
      return { paragraphs: [
        'Prima di salvare controllare Tipo, nominativo o Denominazione, E-mail e Utilizzo. Se il gestionale segnala un omonimo, completare prima la verifica richiesta per riutilizzare la persona esistente o registrare un soggetto distinto.',
        'Premere il pulsante Salva: il destinatario compare nell’elenco. Per gli utilizzi che ammettono un solo destinatario attivo, il gestionale segnala l’eventuale duplicazione, che deve essere corretta.'
      ] }
    }
    if (section.includes('aggiungere un firmatario') && (lower.startsWith('salvare.') || lower === 'salvare il firmatario.')) {
      return { paragraphs: [
        'Controllare Titolo, Nome, Cognome e, quando necessaria per distinguere omonimi, Data di nascita; quindi utilizzare il pulsante Salva.',
        'Dopo il salvataggio il nominativo entra nell’elenco dei firmatari autorizzati usato dal controllo della firma digitale dell’Atto di accertamento.'
      ] }
    }
    if (section.includes('cercare e consultare il regolamento') && (lower.startsWith('usare cerca digitando') || lower === 'cercare nel regolamento irriguo.')) {
      return { paragraphs: [
        'Digitare nel campo Cerca una parola, il numero di un articolo, parte del titolo o il nome di una sezione. Durante la digitazione l’Indice regolamento si restringe alle sole sezioni e agli articoli corrispondenti.',
        'Il numero dell’articolo può essere scritto in più forme: ad esempio 8, art 8, art. 8 o art8 trovano tutti l’articolo 8.',
        'Selezionare il risultato desiderato per leggere il Testo articolo nel pannello di destra. Utilizzare i comandi Pulisci ricerca o Reimposta indice per tornare all’indice completo.'
      ] }
    }
  }

  if (chapter.startsWith('23. gestione utenti')) {
    if (section.includes('aggiungere un utente') && lower.startsWith('salvare l’utente')) {
      return { paragraphs: [
        'Prima di salvare controllare il membro ArcGIS Online selezionato, il Ruolo, l’ambito organizzativo richiesto e il Gruppo calcolato dal gestionale.',
        'Utilizzare il pulsante Salva. Se il ruolo prevede un gruppo ArcGIS Online, il gestionale aggiorna automaticamente anche l’appartenenza al gruppo; attendere il messaggio Utente aggiunto e verificare la nuova riga nell’elenco.'
      ] }
    }
    if (section.includes('aggiungere un nuovo ruolo allo stesso utente') && (lower.startsWith('salvare.') || lower === 'salvare la nuova assegnazione.')) {
      return { paragraphs: [
        'Dopo avere scelto il nuovo Ruolo e compilato l’ambito organizzativo richiesto, controllare il Gruppo calcolato e utilizzare il pulsante Salva.',
        'Il gestionale impedisce di creare una seconda assegnazione identica a una già presente. Se la nuova assegnazione richiede un gruppo ArcGIS Online, viene aggiornata anche la relativa appartenenza.'
      ] }
    }
  }

  if (chapter.startsWith('24. allegati')) {
    if (section.includes('gestire un allegato ordinario') && (lower.startsWith('nella lavorazione tecnica premere salva') || lower === 'salvare le modifiche agli allegati.')) {
      return { paragraphs: [
        'Nella lavorazione tecnica, dopo aggiunte, sostituzioni, eliminazioni o rotazioni predisposte sugli allegati, utilizzare il pulsante Salva per rendere definitive le operazioni insieme alle altre modifiche della pratica.',
        'Nella lavorazione amministrativa aggiunta, sostituzione ed eliminazione degli allegati amministrativi ordinari sono già applicate dal relativo comando; Salva registra invece le eventuali rotazioni preparate nel visualizzatore e le altre modifiche pendenti. Dopo il salvataggio controllare nuovamente l’elenco degli Allegati.'
      ] }
    }
    if (section.includes('ricostruire una modifica con l’iter')) {
      if (lower.startsWith('aprire dettaglio pratica')) {
        return { paragraphs: [
          'Nell’Elenco pratiche selezionare la pratica interessata e aprire la scheda Iter nel pannello Dettaglio pratica selezionata.',
          'La scheda mostra gli eventi della pratica con stato, date, Avviato da, Trasmesso a, note, campi modificati e variazioni degli allegati. Selezionando nuovamente Iter è possibile invertire l’ordine cronologico.'
        ] }
      }
      if (lower.startsWith('scorrere gli eventi fino al periodo')) {
        return { paragraphs: [
          'Scorrere i blocchi dell’Iter e utilizzare insieme data, ruolo, stato dell’evento e descrizione per individuare il passaggio che interessa.',
          'Una volta trovato, leggere Avviato da e Trasmesso a per ricostruire il trasferimento di responsabilità; quindi controllare Campi modificati, variazioni degli Allegati ed eventuali motivazioni di rimando.'
        ] }
      }
    }
  }

  return null
}

function includesAny(text: string, values: string[]): boolean {
  const t = text.toLowerCase()
  return values.some(v => t.includes(v.toLowerCase()))
}

// Passaggi della guida riformulati: l’aiuto resta quello abbinato al testo precedente.
const PASSAGGI_RISCRITTI: Record<string, string> = {
  'Aprire l’Elenco pratiche e scegliere la scheda adatta allo scopo: In attesa mia, In attesa di altri oppure Tutte le pratiche.':
    'Aprire Elenco pratiche e scegliere anzitutto la scheda coerente con lo scopo: In attesa mia, In attesa di altri o Tutte le pratiche.',
  'Quando occorre restringere l’elenco, aprire il pannello Filtri e impostare uno o più dei criteri disponibili.':
    'Aprire il pannello filtri quando serve restringere l’elenco e impostare uno o più criteri disponibili.',
  'Ordinare l’elenco facendo clic sull’intestazione delle colonne di interesse. Per il lavoro quotidiano è utile mantenere visibile la colonna Ultimo aggiornamento.':
    'Ordinare le colonne utili; per il lavoro corrente è normalmente utile mantenere visibile l’Ultimo aggiornamento.',
  'Per eliminare tutti i filtri impostati utilizzare il pulsante Pulisci filtri. In questo modo si evita che una pratica risulti apparentemente “scomparsa” a causa di un filtro rimasto attivo.':
    'Per azzerare la ricerca utilizzare Pulisci filtri: questo evita che una pratica risulti apparentemente “scomparsa” a causa di un filtro rimasto attivo.',
  'Prendere in carico la pratica.':
    'Prendere in carico una pratica.',
  'Aprire la lavorazione tecnica e controllare, una scheda alla volta, Trasgressore, Violazione, Luoghi e dati tecnici, Nota spese e Allegati.':
    'Entrare nella lavorazione tecnica e verificare, una sezione alla volta, Trasgressore, Violazione, Luoghi e dati tecnici, Nota spese e Allegati.',
  'Correggere i dati e premere il pulsante Salva. Se il gestionale segnala controlli che bloccano il salvataggio, correggere i dati indicati e salvare nuovamente.':
    'Correggere i dati e premere Salva. Risolvere gli eventuali controlli bloccanti mostrati dal sistema.',
  'Aprire Gestisci istruttoria nell’area Azioni e scegliere l’azione “… non competente”.':
    'Aprire le Azioni e scegliere l’azione “… non competente”.',
  'Aprire il menu a tendina Settore ritenuto competente e selezionare il Settore al quale appartiene la rilevazione.':
    'Selezionare il Settore ritenuto competente.',
  'Compilare il campo Motivazione, che è obbligatorio, e confermare.':
    'Inserire la Motivazione e confermare.',
  'Consultare il Dettaglio pratica e verificare la coerenza di trasgressore, violazioni, localizzazione, Nota spese, allegati e Iter.':
    'Consultare Dettaglio pratica e verificare coerenza di trasgressore, violazioni, localizzazione, Nota spese, allegati e Iter.',
  'Se sono necessarie correzioni, rimandare la pratica all’Istruttore tecnico per integrazione e inserire la motivazione richiesta.':
    'Se servono correzioni, usare il rimando per integrazione verso l’Istruttore tecnico e inserire la motivazione richiesta.',
  'Valutare la segnalazione esaminando il Settore indicato e la motivazione e, se utile, la posizione del punto nella scheda Mappa del Dettaglio pratica.':
    'Valutare la segnalazione: Settore indicato, motivazione e, se utile, posizione del punto nella scheda Mappa del Dettaglio pratica.',
  'Se la segnalazione è fondata, scegliere l’azione “Trasferisci al Settore …”, inserire le eventuali Ulteriori annotazioni e confermare.':
    'Se la segnalazione è fondata, scegliere “Trasferisci al Settore …”, inserire eventuali Ulteriori annotazioni e confermare.',
  'Se l’istruttoria è corretta, scegliere l’esito Conforme e confermare la trasmissione al Direttore tecnico.':
    'Se l’istruttoria è corretta, scegliere Conforme e confermare la trasmissione al Direttore tecnico.',
  'Se sono necessarie integrazioni, rimandare la pratica all’Istruttore tecnico indicando la motivazione. Il Responsabile dell’istruttoria tecnica non può respingere la pratica: il respingimento è riservato al Direttore tecnico.':
    'Se servono integrazioni, rimandare la pratica all’Istruttore tecnico con motivazione. Il Responsabile dell’istruttoria tecnica non dispone di un respingimento finale analogo a quello del Direttore tecnico.',
  'Per approvare l’istruttoria scegliere l’esito Conforme e confermare: la pratica entra nella fase amministrativa e viene trasmessa al Responsabile dell’istruttoria amministrativa.':
    'Per l’esito positivo selezionare Conforme e confermare: la pratica entra nella fase amministrativa ed è trasmessa al Responsabile dell’istruttoria amministrativa.',
  'Per richiedere un’integrazione, aprire il menu a tendina Esito verifica, selezionare Da integrare/rettificare e indicare gli aspetti da correggere. Se la richiesta riguarda esclusivamente Occorrenza o Grado di gravità, la pratica viene trasmessa al Responsabile dell’istruttoria tecnica; in tutti gli altri casi viene trasmessa all’Istruttore tecnico.':
    'Per una richiesta di integrazione selezionare l’esito negativo/da integrare e indicare gli aspetti da correggere. Se la richiesta riguarda esclusivamente Occorrenza e/o Grado di gravità, la pratica viene trasmessa al Responsabile dell’istruttoria tecnica; negli altri casi tecnici viene trasmessa all’Istruttore tecnico.',
  'Verificare che la pratica sia passata all’Istruttore amministrativo assegnato.':
    'Verificare il passaggio della pratica all’Istruttore amministrativo assegnato.',
  'Controllare Trasgressore, Contestazioni, allegati e Iter e completare soltanto i dati che risultano modificabili nella fase corrente.':
    'Controllare Trasgressore, Contestazioni, allegati e Iter e completare i soli dati resi modificabili nella fase corrente.',
  'Scegliere l’esito Conforme se il fascicolo può proseguire con la predisposizione dei documenti amministrativi; scegliere l’esito Non conforme se è necessaria un’integrazione, che viene gestita tramite il Responsabile dell’istruttoria amministrativa.':
    'Scegliere Conforme se il fascicolo può proseguire alla predisposizione degli elaborati amministrativi; scegliere Non conforme se occorre un’integrazione tramite Responsabile dell’istruttoria amministrativa.',
  'In caso di esito Non conforme, compilare la motivazione richiesta e confermare il rimando al Responsabile dell’istruttoria amministrativa.':
    'In caso di Non conforme, compilare la motivazione richiesta e confermare il rimando al Responsabile dell’istruttoria amministrativa.',
  'In caso di esito Conforme, confermare: il gestionale registra l’esito dell’Istruttore amministrativo, genera o aggiorna automaticamente la Proposta di contestazione e avvia la fase di predisposizione della bozza di determinazione. La pratica non viene ancora trasmessa al Responsabile dell’istruttoria amministrativa.':
    'In caso di Conforme, confermare: il sistema registra l’esito dell’Istruttore amministrativo, genera o aggiorna automaticamente la Proposta di contestazione e apre la fase di predisposizione della bozza di determinazione, senza spostare immediatamente la pratica al Responsabile dell’istruttoria amministrativa.',
  'Consultare l’Iter approvativo, il fascicolo e gli allegati; verificare l’esito espresso dall’Istruttore amministrativo e la documentazione predisposta.':
    'Consultare Iter approvativo, fascicolo e allegati; verificare l’esito dell’Istruttore amministrativo e la documentazione predisposta.',
  'Se il fascicolo non è conforme, scegliere l’esito Non conforme e indicare, nelle sezioni proposte dal pannello, gli aspetti che richiedono un’integrazione o una rettifica.':
    'Se non è conforme, scegliere Non conforme. Indicare gli aspetti che richiedono integrazione/rettifica nelle sezioni proposte.',
  'Confermare. Il gestionale individua automaticamente il destinatario: l’Istruttore amministrativo per gli aspetti amministrativi, il Responsabile dell’istruttoria tecnica per gli aspetti tecnici.':
    'Confermare. Il sistema individua automaticamente la destinazione: Istruttore amministrativo per aspetti amministrativi, Responsabile dell’istruttoria tecnica per aspetti tecnici.',
  'Dopo aver espresso l’esito Conforme, verificare che la Proposta di contestazione sia stata generata o aggiornata e che la determinazione si trovi nella fase di bozza.':
    'Dopo aver espresso esito Conforme, verificare che la Proposta di contestazione sia stata generata o aggiornata e che la determinazione sia in fase di bozza.',
  'Utilizzare il comando Genera bozza per creare il documento Word della determinazione. Se i dati della pratica cambiano e il gestionale segnala che la bozza deve essere rigenerata, utilizzare il comando Rigenera bozza.':
    'Usare Genera bozza per creare il documento Word della determinazione; se i dati cambiano e il sistema segnala che la bozza è da rigenerare, usare Rigenera bozza.',
  'Aprire il documento Word con il programma utilizzato in ufficio, completare o modificare il testo dove previsto e convertirlo in PDF.':
    'Aprire il Word esternamente, completare o modificare il testo dove previsto e convertirlo in PDF fuori dal gestionale.',
  'Controllare nell’Anteprima fascicolo che la documentazione sia completa.':
    'Controllare l’Anteprima fascicolo e la completezza della documentazione.',
  'Utilizzare il comando Trasmetti fascicolo al Responsabile.':
    'Usare Trasmetti fascicolo al Responsabile.',
  'Quando i PDF protocollati sono disponibili, selezionarli tutti insieme, come richiesto dal gestionale.':
    'Quando sono disponibili i PDF protocollati, selezionarli insieme come richiesto dal gestionale.',
  'Salvare nella pratica gli estremi di protocollo acquisiti.':
    'Salvare i dati di protocollo acquisiti nella pratica.',
  'Convertire il documento Word in PDF con il programma utilizzato in ufficio e caricare il PDF definitivo con l’azione prevista.':
    'Convertire esternamente il Word in PDF e caricare il PDF definitivo con l’azione prevista.',
  'Utilizzare il comando Prepara e-mail al Direttore per predisporre la trasmissione ai destinatari configurati nella Rubrica. La gestione dei destinatari è descritta nel Cap. 22.1.':
    'Usare Prepara e-mail al Direttore per predisporre la trasmissione secondo la Rubrica configurata. Per la gestione dei destinatari vedere Cap. 22.1.',
  'Aprire la sezione Notifica e compilare, nell’ordine consentito dall’interfaccia, Modalità di pagamento, Tipo di notifica e Spese di notifica.':
    'Aprire la sezione Notifica e completare, nell’ordine consentito dall’interfaccia, Modalità di pagamento, Tipo di notifica e Spese di notifica.',
  'Salvare i dati inseriti.':
    'Salvare i dati richiesti.',
  'Utilizzare il comando Genera bozza Word dell’Atto.':
    'Usare Genera bozza Word dell’Atto.',
  'Aprire il documento Word con il programma utilizzato in ufficio, convertirlo in PDF e utilizzare il comando Carica la bozza PDF dell’Atto di accertamento.':
    'Aprire il Word esternamente, convertirlo in PDF e usare Carica la bozza PDF dell’Atto di accertamento.',
  'Utilizzare il comando Trasmetti Atto per la verifica.':
    'Usare Trasmetti Atto per la verifica.',
  'Se l’Atto è conforme, approvarlo: la pratica torna all’Istruttore amministrativo e l’Iter registra l’evento “Atto di accertamento approvato”.':
    'Se conforme, approvare l’Atto: la pratica torna all’Istruttore amministrativo e viene registrato “Atto di accertamento approvato”.',
  'Se l’Atto non è conforme, rimandarlo all’Istruttore amministrativo per l’integrazione amministrativa, indicando la motivazione.':
    'Se non conforme, rimandare l’Atto all’Istruttore amministrativo per integrazione amministrativa indicando la motivazione.',
  'Convertire il documento Word in PDF e caricare il PDF senza filigrana. Il gestionale verifica che il documento corrisponda ai contenuti approvati dal Responsabile dell’istruttoria amministrativa e lo identifica come la versione da sottoporre alla firma.':
    'Convertire il Word in PDF e caricare il PDF senza filigrana. Il sistema verifica che corrisponda ai contenuti approvati dal Responsabile dell’istruttoria amministrativa e lo identifica come versione da firmare.',
  'Utilizzare il comando Prepara e-mail dell’Atto di accertamento al Direttore.':
    'Usare Prepara e-mail dell’Atto di accertamento al Direttore.',
  'Dopo la firma digitale, che avviene fuori dal gestionale, utilizzare il comando Carica il PDF firmato digitalmente dal Direttore.':
    'Dopo la firma digitale esterna, usare Carica il PDF firmato digitalmente dal Direttore.',
  'Utilizzare il comando Trasmetti l’Atto firmato al protocollo.':
    'Usare Trasmetti l’Atto firmato al protocollo.',
  'Quando i documenti protocollati sono disponibili, caricare tutti insieme i PDF richiesti.':
    'Quando sono disponibili i documenti protocollati, caricare insieme i PDF richiesti.',
  'Compilare il campo Numero rate concesse. Il valore 0 indica il pagamento in un’unica soluzione; il valore 1 non costituisce un piano rateale valido; con un valore pari o superiore a 2 il gestionale crea l’unica soluzione e le rate numerate.':
    'Indicare Numero rate concesse: 0 significa sola unica soluzione; il valore 1 non costituisce un piano rateale valido; da 2 in su il sistema crea l’unica soluzione e le rate numerate.',
  'Utilizzare il comando Imposta piano; se esistono già posizioni modificabili, utilizzare il comando Aggiorna piano.':
    'Usare Imposta piano; se esistono già posizioni modificabili, usare Aggiorna piano.',
  'Dopo aver modificato una posizione, utilizzare il comando Aggiorna della stessa posizione.':
    'Usare Aggiorna sulla posizione dopo le modifiche.',
  'Quando l’interfaccia lo richiede, caricare il documento collegato alla posizione, ad esempio l’avviso pagoPA o il bollettino.':
    'Caricare l’eventuale documento collegato alla posizione, ad esempio avviso pagoPA o bollettino, quando l’interfaccia lo richiede.',
  'Verificare nel riepilogo che tutte le posizioni risultino complete e che la somma degli importi corrisponda al totale da pagare; quindi salvare la pratica.':
    'Verificare che il riepilogo segnali le posizioni come complete e coerenti con il totale da pagare, quindi salvare la pratica.',
  'Selezionare insieme tutti i PDF degli avvisi: l’avviso per l’unica soluzione e, se previste, gli avvisi di tutte le rate.':
    'Selezionare insieme tutti i PDF prodotti: l’avviso per l’unica soluzione e, se previste, tutte le rate.',
  'Utilizzare nuovamente il comando Carica avvisi pagoPA e selezionare l’intero nuovo gruppo di avvisi.':
    'Usare nuovamente Carica avvisi pagoPA e selezionare il nuovo set completo.',
  'Leggere il riepilogo della sostituzione: il gestionale indica se sostituirà la sola posizione attuale oppure più posizioni, con i relativi documenti.':
    'Leggere il riepilogo di sostituzione: il sistema indica se sostituirà la posizione attuale oppure più posizioni e i relativi documenti.',
  'Confermare con il comando Sostituisci avvisi.':
    'Confermare Sostituisci avvisi.',
  'Aprire il menu a tendina Esito notifica e selezionare l’esito tra quelli disponibili.':
    'Selezionare l’esito della notifica tra quelli disponibili.',
  'Utilizzare il comando Carica documentazione esito notifica e caricare il PDF protocollato che prova l’esito della notifica, ad esempio la relata di notifica, le ricevute PEC, l’avviso di ricevimento postale o un’altra prova prevista.':
    'Usare Carica documentazione esito notifica e caricare il PDF protocollato che prova l’esito: ad esempio relata, ricevute PEC, avviso di ricevimento postale o altra prova prevista.',
  'Dopo il perfezionamento della notifica, aprire la scheda Ricorso.':
    'Aprire la scheda Ricorso dopo il perfezionamento della notifica.',
  'Verificare il termine indicato dal gestionale e l’eventuale segnalazione di presentazione oltre il termine.':
    'Verificare l’indicazione del termine e l’eventuale segnalazione di presentazione tardiva.',
  'Se la decisione ridetermina l’importo o la scadenza, compilare i nuovi valori e le relative note.':
    'Se l’esito ridetermina l’importo o la scadenza, compilare i nuovi valori e le note pertinenti.',
  'Quando previsto, registrare l’operatore e la data di definizione dell’esito, quindi salvare.':
    'Registrare l’operatore/data di definizione dell’esito quando previsto e salvare.',
  'Aprire la scheda Definizione.':
    'Aprire Definizione.',
  'Controllare lo stato del pagamento proposto dal gestionale: un importo incassato pari o superiore al totale dovuto porta allo stato Pagato; un importo maggiore di zero ma inferiore al totale porta allo stato Parziale. Le eventuali eccedenze vengono segnalate.':
    'Controllare lo stato di pagamento proposto: importo pari o superiore al totale porta a Pagato; un importo positivo ma inferiore porta a Parziale. Eventuali eccedenze vengono segnalate.',
  'Aprire la pratica nella lavorazione tecnica e selezionare la scheda Nota spese.':
    'Aprire la pratica tecnica e la sezione Nota spese.',
  'Selezionare la violazione alla quale associare la spesa. Per l’Art. 30, quando richiesto, selezionare anche l’attrezzatura interessata.':
    'Selezionare la violazione cui associare la spesa. Per l’Art. 30, selezionare anche l’attrezzatura interessata quando richiesto.',
  'Utilizzare il comando Sfoglia prezzario. Il comando è disponibile soltanto dopo il primo salvataggio della pratica e soltanto se è stata selezionata una violazione che prevede la Nota spese; non è utilizzabile quando la pratica è in sola lettura.':
    'Usare Sfoglia prezzario. Il comando è disponibile dopo il primo salvataggio della pratica e soltanto quando almeno una violazione prevede la nota spese; non è utilizzabile in sola lettura.',
  'Scegliere il prezzario da consultare e cercare la voce per codice, per descrizione oppure attraverso la struttura gerarchica delle voci.':
    'Scegliere il prezzario da consultare e cercare per codice, descrizione o struttura gerarchica.',
  'Selezionare una voce e utilizzare il comando Aggiungi. La stessa voce non può essere aggiunta due volte al carrello.':
    'Selezionare una voce e usare Aggiungi. La stessa voce non può essere aggiunta due volte al carrello.',
  'Controllare il numero delle voci presenti nel carrello.':
    'Controllare il numero delle voci aggiunte.',
  'Utilizzare il comando Conferma, che riporta tra parentesi il numero delle voci selezionate, per inserire le voci nella Nota spese; utilizzare il comando Annulla per uscire senza applicare la selezione.':
    'Usare Conferma (#) per riportare le voci nella Nota spese; usare Annulla per uscire senza applicare la selezione.',
  'Aprire la vista Prezzari e selezionare la sezione Caricamento.':
    'Aprire Prezzari e selezionare Caricamento.',
  'Controllare o compilare i campi Anno e Descrizione; il gestionale può proporre questi valori leggendo il contenuto del file. L’anno deve essere indicato nel formato richiesto dal campo.':
    'Controllare/compilare Anno e Descrizione; il sistema può proporli in base al file. L’anno deve essere nel formato valido previsto.',
  'Scegliere se rendere attivo il prezzario subito dopo l’importazione.':
    'Scegliere se attivare subito il prezzario dopo l’import.',
  'Al termine dell’importazione, controllare nella tabella l’anno, il tipo, la descrizione, lo stato, il nome del file e il numero degli articoli e delle analisi importati.':
    'Al termine controllare nella tabella anno, tipo, descrizione, stato, nome file e conteggi di articoli/analisi.',
  'Utilizzare il comando di attivazione per rendere attivo il prezzario desiderato. Per ciascun tipo di prezzario il gestionale mantiene attiva una sola importazione.':
    'Usare il comando di attivazione per rendere attivo il prezzario desiderato. Il sistema mantiene una sola importazione attiva per tipo.',
  'Per eliminare un prezzario importato, disattivarlo e quindi confermare l’eliminazione.':
    'Per eliminare un import, disattivarlo e quindi confermare l’eliminazione.',
  'Creare un nuovo prezzo e, nel menu a tendina Tipologia di prezzo, selezionare il valore ELEMENTARE.':
    'Creare un nuovo prezzo e scegliere Tipologia di prezzo = ELEMENTARE.',
  'Compilare il campo Anno prezzario.':
    'Indicare Anno prezzario.',
  'Compilare i campi Descrizione, Unità di misura e Prezzo unitario e aggiungere le eventuali Note. I riferimenti contrattuali sono facoltativi e possono essere compilati nell’apposita sezione espandibile.':
    'Compilare Descrizione, Unità di misura e Prezzo unitario; aggiungere eventuali Note.',
  'Lasciare selezionata l’opzione Attivo se la voce deve essere subito utilizzabile come componente di altri prezzi.':
    'Lasciare Attivo se la voce deve essere immediatamente utilizzabile come componente.',
  'Aprire la vista Prezzari, selezionare la sezione Gestione e creare un nuovo prezzo.':
    'Aprire Prezzari, selezionare Gestione e creare un nuovo prezzo.',
  'Nel menu a tendina Tipologia di prezzo selezionare il valore ANALIZZATA.':
    'Scegliere Tipologia di prezzo = ANALIZZATA.',
  'Compilare Anno prezzario, Famiglia, Capitolo, Sottocapitolo, Descrizione, Unità di misura e Note. Se necessario, creare un nuovo capitolo o sottocapitolo. Il Prezzo unitario non deve essere inserito manualmente, perché viene calcolato dal gestionale come somma degli importi delle righe dell’analisi.':
    'Compilare Anno prezzario, Famiglia, Capitolo, Sottocapitolo, Descrizione, Unità di misura e Note. Se necessario, creare un nuovo capitolo o sottocapitolo. Il Prezzo unitario non si digita manualmente: è calcolato dalla somma delle righe dell’analisi.',
  'Salvare i dati generali per creare il nuovo prezzo.':
    'Salvare l’intestazione per ottenere il nuovo prezzo.',
  'Nella sezione dell’analisi utilizzare il comando Nuova riga.':
    'Usare Nuova riga nell’analisi.',
  'Nel menu a tendina Origine selezionare la provenienza della componente: REGIONALE oppure INTERNO.':
    'Scegliere l’Origine della componente: REGIONALE oppure INTERNO.',
  'Cercare la voce da utilizzare digitando almeno il numero di caratteri richiesto, selezionarla e verificare il codice, la descrizione, l’unità di misura e il prezzo unitario proposti.':
    'Cercare la voce sorgente digitando almeno i caratteri richiesti, selezionarla e verificare codice, descrizione, UM e prezzo unitario proposti.',
  'Inserire una Quantità maggiore di zero e, se utile, le Note. Salvare la riga; l’importo della riga viene calcolato come Quantità × Prezzo unitario.':
    'Inserire Quantità maggiore di zero e, se utile, Note. Salvare la riga; l’importo della riga viene calcolato come Quantità × Prezzo unitario.',
  'Ripetere l’operazione per tutte le componenti. Le righe possono essere modificate, eliminate e spostate verso l’alto o verso il basso per cambiarne l’ordine.':
    'Ripetere per tutte le componenti. È possibile modificare/eliminare le righe e spostarle su/giù per cambiarne l’ordine.',
  'Controllare il Prezzo unitario del nuovo prezzo, che viene ricalcolato come somma degli importi di tutte le righe.':
    'Controllare il Prezzo unitario complessivo del nuovo prezzo, ricalcolato come somma degli importi delle righe.',
  'Aprire la vista Prezzari e selezionare la sezione Gestione.':
    'Aprire Prezzari e selezionare Gestione.',
  'Cercare e selezionare la voce da modificare.':
    'Cercare/selezionare la voce da modificare.',
  'Per eliminare la voce utilizzare il comando Elimina. Se la voce è già utilizzata come componente di altre analisi, il gestionale non consente l’eliminazione.':
    'Per eliminare la voce usare Elimina; se la voce è già utilizzata come componente di altre analisi, il sistema blocca l’eliminazione.',
  'Il Responsabile dell’istruttoria tecnica apre la vista Prezzari e seleziona la sezione Parametri; il Responsabile dell’istruttoria amministrativa apre la vista Parametri sanzionatori.':
    'Il Responsabile dell’istruttoria tecnica apre Prezzari e seleziona Parametri; il Responsabile dell’istruttoria amministrativa apre Parametri sanzionatori.',
  'Selezionare l’archivio di parametri da consultare.':
    'Selezionare l’archivio da consultare.',
  'Utilizzare il comando Nuovo per creare un parametro oppure il comando Modifica sulla riga di un parametro esistente.':
    'Usare Nuovo per creare un parametro oppure Modifica su una riga esistente.',
  'Compilare la descrizione, l’anno di riferimento, il valore numerico o testuale previsto per il tipo di parametro, l’opzione Attivo, il periodo di validità e le note.':
    'Compilare descrizione, anno di riferimento, valore numerico o testuale secondo il tipo, stato Attivo, periodo di validità e note.',
  'Selezionare il prezzario da consultare: Prezzario regionale, Prezzario interno oppure Attrezzature (risarcimento Art. 30).':
    'Selezionare la sorgente disponibile: Prezzario regionale, Prezzario interno oppure Attrezzature (risarcimento Art. 30).',
  'Selezionare la famiglia, il capitolo o il sottocapitolo per restringere l’elenco; per tornare all’elenco completo utilizzare il comando Tutte le voci.':
    'Selezionare famiglia/capitolo/sottocapitolo per restringere l’elenco; usare Tutte le voci per tornare all’insieme completo.',
  'Se utile, ordinare l’elenco per codice, descrizione, unità di misura o prezzo.':
    'Ordinare l’elenco per codice, descrizione, unità di misura o prezzo, se utile.',
  'Aprire la vista Mappa e selezionare la ricerca Dati catastali.':
    'Aprire Mappa e selezionare Dati catastali.',
  'Aprire il menu a tendina Comune e selezionare il Comune, che è un criterio obbligatorio.':
    'Selezionare Comune, che è obbligatorio.',
  'Eseguire la ricerca della particella catastale.':
    'Eseguire la ricerca catastale.',
  'Consultare i risultati e la particella evidenziata sulla mappa. Prima di eseguire una nuova ricerca, azzerare i criteri impostati.':
    'Consultare i risultati e la geometria evidenziata sulla mappa; azzerare i criteri per una nuova ricerca.',
  'Selezionare la ricerca Opere CBSM.':
    'Selezionare Opere CBSM.',
  'Eseguire la ricerca delle opere che corrispondono ai criteri impostati.':
    'Eseguire la ricerca delle opere.',
  'Selezionare la ricerca Infrazioni.':
    'Selezionare Infrazioni.',
  'Impostare i criteri di interesse tra Articolo violato, Tipo pratica, Numero pratica, Anno, Nominativo / Ragione sociale e CF / P. IVA. Se il Tipo pratica resta impostato su Tutti e non viene indicato alcun altro criterio, la ricerca restituisce tutte le pratiche che l’utente è autorizzato a vedere.':
    'Impostare i criteri desiderati tra Articolo violato, Tipo pratica, Numero pratica, Anno, Nominativo / Ragione sociale e CF / P. IVA. Con Tipo pratica su Tutti e nessun altro criterio vengono cercate tutte le pratiche.',
  'Per cercare una pratica in base al numero, aprire il menu a tendina Tipo pratica e selezionare il tipo di pratica di interesse, fra Rilevazione, Rapporto tecnico e Atto di accertamento; quindi scrivere il numero nel campo Numero pratica e, se utile, l’anno nel campo Anno.':
    'Per cercare una pratica per numero selezionare prima il Tipo pratica (Rilevazione, Rapporto tecnico o Atto di accertamento), poi indicare il Numero pratica e, se utile, l’Anno.',
  'Eseguire la ricerca con il pulsante Cerca.':
    'Eseguire la ricerca con Cerca.',
  'Leggere il messaggio che compare sotto i campi di ricerca. Il messaggio indica quante pratiche sono state trovate e, se alcune pratiche non sono visualizzate sulla mappa, ne spiega il motivo; ad esempio: “26 pratiche trovate: 19 visualizzate in mappa perché le loro violazioni prevedono la geolocalizzazione, 7 non visualizzate perché le loro violazioni non la prevedono.” Quando i risultati sono molto numerosi, il messaggio indica anche quante pratiche sono effettivamente visualizzate sulla mappa.':
    'Leggere il messaggio sotto i campi: indica quante pratiche sono state trovate e, se alcune non sono visualizzate in mappa, il motivo; ad esempio “26 pratiche trovate: 19 visualizzate in mappa perché le loro violazioni prevedono la geolocalizzazione, 7 non visualizzate perché le loro violazioni non la prevedono.”. Quando i risultati sono molti il messaggio indica quanti ne sono visualizzati.',
  'Prima di eseguire una nuova ricerca, azzerare i criteri precedenti se non devono essere mantenuti.':
    'Azzerare la ricerca prima di una nuova interrogazione se i criteri precedenti non devono essere mantenuti.',
  'Aprire la Dashboard e restare sulla scheda Stato operativo per verificare il carico di lavoro corrente.':
    'Aprire Dashboard e restare su Stato operativo per verificare il carico corrente.',
  'Controllare le pratiche In attesa mia e le pratiche ferme da oltre 15 giorni per individuare quelle da lavorare con priorità.':
    'Controllare In attesa mia e le pratiche ferme oltre 15 giorni per individuare le priorità operative.',
  'Utilizzare la scheda Statistiche quando occorre analizzare le pratiche per periodo, per Settore o per tipologia di infrazione.':
    'Usare Statistiche quando serve leggere il fenomeno per periodo, Settore o tipologia di infrazione.',
  'Fare clic su un Settore o su una tipologia di infrazione nei grafici per restringere l’analisi; utilizzare il pulsante Azzera filtri per tornare all’insieme completo dei dati disponibili.':
    'Selezionare i filtri interattivi di Settore/Infrazione per restringere l’analisi e usare Azzera filtri per tornare all’insieme completo dei dati disponibili.',
  'Utilizzare il pulsante Aggiorna quando è necessario ricaricare i dati dopo lavorazioni recenti. Nella scheda Statistiche utilizzare il pulsante Esporta CSV delle statistiche per riportare i dati in un foglio elettronico.':
    'Usare Aggiorna quando è necessario ricaricare i dati dopo lavorazioni recenti; in Statistiche usare Esporta CSV delle statistiche per riportare i dati in un foglio elettronico.',
  'Aprire la vista Report.':
    'Aprire Report.',
  'Se utile, aprire il menu a tendina Situazione e selezionare In attesa mia, In attesa di altri, Ferme oppure Fase sanzionatoria.':
    'Per Situazione scegliere, quando utile, In attesa mia, In attesa di altri, Ferme o Fase sanzionatoria.',
  'Consultare la tabella Sintesi procedimentale, che riporta le colonne N. rilevazione, Origine, Data rilevazione, Area, Settore, N. rapporto, Istruttore tecnico, N. atto, Istruttore amministrativo, Fase procedimentale, Competenza attuale, Ultimo aggiornamento e Giorni di fermo. La colonna Origine indica TR per le rilevazioni del Tecnico rilevatore e IT per le pratiche create dall’Istruttore tecnico; passando il mouse sulla cella compare la descrizione per esteso.':
    'Consultare la Sintesi procedimentale. Le colonne sono N. rilevazione, Origine, Data rilevazione, Area, Settore, N. rapporto, Istruttore tecnico, N. atto, Istruttore amministrativo, Fase procedimentale, Competenza attuale, Ultimo aggiornamento e Giorni di fermo. Origine indica TR (rilevazione del Tecnico rilevatore) oppure IT (pratica creata dall’Istruttore tecnico); passando il mouse sulla cella compare la descrizione per esteso.',
  'Per ordinare la tabella, fare clic sull’intestazione della colonna di interesse; per ripristinare l’ordinamento iniziale utilizzare il pulsante ↺.':
    'Ordinare le colonne secondo l’analisi desiderata oppure usare il reset dell’ordinamento.',
  'Per scaricare i dati filtrati utilizzare il pulsante Esporta CSV, con l’icona della freccia che esce dal vassoio. Il file contiene le stesse colonne della tabella, utilizza il punto e virgola come separatore e può essere aperto con Excel o con un altro foglio elettronico. Il pulsante Aggiorna, con l’icona delle frecce circolari, ricarica i dati.':
    'Usare il pulsante Esporta CSV (icona con la freccia che esce dal vassoio) per ottenere i dati filtrati, con le stesse colonne della tabella. Il file usa il punto e virgola come separatore ed è predisposto per l’apertura nei comuni strumenti di foglio elettronico. Il pulsante Aggiorna (icona con le frecce circolari) ricarica i dati.',
  'Per eliminare tutti i filtri e tornare all’elenco completo delle pratiche di competenza, utilizzare il pulsante Pulisci filtri, con l’icona dell’imbuto barrato, posto a destra dei filtri. Il pulsante è attivo soltanto quando è impostato almeno un filtro.':
    'Usare Pulisci filtri (pulsante con l’icona dell’imbuto barrato, a destra dei filtri) per ripristinare l’insieme delle pratiche di competenza.',
  'Aprire la vista Rubrica, selezionare la sezione Destinatari e-mail e utilizzare il comando Aggiungi destinatario.':
    'Aprire Rubrica → Destinatari e-mail e usare Aggiungi destinatario.',
  'Nel menu a tendina Tipo selezionare Persona fisica oppure Altro. Per una persona fisica compilare Nome e Cognome; per il tipo Altro compilare il campo Denominazione.':
    'Scegliere Tipo: Persona fisica oppure Altro. Per Altro si usa Denominazione; per una persona si usano Nome e Cognome.',
  'Compilare i campi E-mail e Utilizzo. Gli utilizzi predefiniti sono Destinatario determina, Copia conoscenza determina e Destinatario protocollo.':
    'Compilare E-mail e Utilizzo. Gli utilizzi predefiniti comprendono Destinatario determina, Copia conoscenza determina e Destinatario protocollo.',
  'Quando il gestionale rileva una persona con lo stesso nome e cognome, verificare se si tratta della stessa persona: in caso affermativo riutilizzare la persona già presente, altrimenti confermare l’inserimento di una persona distinta. Quando richiesto, la data di nascita consente di distinguere le due persone.':
    'Quando il sistema rileva un omonimo, verificare se si tratta della stessa persona e riutilizzarla oppure confermare l’omonimo distinto; la data di nascita viene utilizzata come discriminante quando richiesta.',
  'Aprire la vista Rubrica, selezionare la sezione Firmatari e utilizzare il comando Aggiungi firmatario.':
    'Aprire Rubrica → Firmatari e usare Aggiungi firmatario.',
  'Nel menu a tendina Titolo selezionare il titolo e compilare Nome e Cognome.':
    'Selezionare il Titolo e compilare Nome e Cognome.',
  'Compilare la Data di nascita quando è necessaria per distinguere persone con lo stesso nome e cognome.':
    'Gestire la Data di nascita se necessaria per distinguere omonimi.',
  'Aprire la vista Regolamento irriguo.':
    'Aprire Regolamento irriguo.',
  'Scrivere nel campo Cerca una parola oppure il numero di un articolo.':
    'Cercare nel Regolamento irriguo.',
  'In alternativa, aprire o chiudere le sezioni dell’Indice regolamento e selezionare l’articolo desiderato.':
    'In alternativa espandere/collassare le sezioni dell’Indice regolamento e selezionare l’articolo desiderato.',
  'Leggere il testo dell’articolo nel pannello di destra. I riferimenti ad altri articoli presenti nel testo possono essere utilizzati come collegamenti per aprire l’articolo citato.':
    'Leggere il Testo articolo nel pannello di destra. I riferimenti ad altri articoli riconosciuti nel testo possono essere usati per la navigazione interna.',
  'Utilizzare i comandi Articolo precedente e Articolo successivo per scorrere gli articoli in sequenza.':
    'Usare Articolo precedente / Articolo successivo per scorrere la sequenza.',
  'Utilizzare i comandi Reimposta indice o Pulisci ricerca quando si vuole tornare alla visualizzazione completa.':
    'Usare Reimposta indice o Pulisci ricerca quando si vuole tornare alla vista completa.',
  'Per consultare il documento completo utilizzare, se disponibile, il comando Apri il testo integrale (PDF).':
    'Se disponibile, usare Apri il testo integrale (PDF) per consultare il documento completo.',
  'Verificare che la persona sia già registrata come membro dell’organizzazione ArcGIS Online del Consorzio.':
    'Verificare che la persona sia già presente nell’organizzazione ArcGIS Online.',
  'Aprire la vista Gestione utenti e utilizzare il comando Nuovo utente.':
    'Aprire Gestione utenti e usare Nuovo utente.',
  'Cercare la persona scrivendo il nome, il cognome, il nome utente o l’indirizzo e-mail, quindi utilizzare il comando Seleziona sulla riga del membro corretto. Le persone già registrate nel gestionale e gli account disabilitati sono segnalati e non possono essere selezionati come nuovo utente.':
    'Cercare la persona per nome, cognome, nome utente o e-mail e scegliere Seleziona sul membro corretto. Le persone già registrate e gli account disabilitati sono segnalati e non possono essere selezionati come nuovo utente.',
  'Compilare i campi Area e Settore quando sono richiesti. Per alcuni ruoli questi valori sono impostati automaticamente o sono fissi. Il Tecnico rilevatore viene registrato indicando soltanto l’Area.':
    'Compilare Area e Settore quando richiesti. Alcune combinazioni sono automatiche o fisse in base al ruolo. Il Tecnico rilevatore è registrato per sola Area.',
  'Controllare il Gruppo ArcGIS Online calcolato dal gestionale in base al ruolo e all’ambito selezionati.':
    'Controllare il Gruppo calcolato dal sistema.',
  'Verificare che compaia il messaggio Utente aggiunto e che la riga del nuovo utente sia presente nell’elenco.':
    'Verificare il messaggio Utente aggiunto e la comparsa della riga nell’elenco.',
  'Selezionare la riga dell’utente e utilizzare il comando Modifica utente, oppure fare doppio clic sulla riga.':
    'Selezionare la riga e usare Modifica utente, oppure fare doppio clic sulla riga.',
  'Modificare i dati dell’assegnazione che è consentito cambiare e utilizzare il comando Aggiorna.':
    'Cambiare l’assegnazione consentita e usare Aggiorna.',
  'Se il nome, il cognome o l’indirizzo e-mail sono stati modificati in ArcGIS Online, utilizzare il comando Sincronizza. Prima della conferma il gestionale mostra le differenze rilevate; l’aggiornamento viene applicato a tutte le assegnazioni dello stesso utente.':
    'Se nome, cognome o e-mail sono cambiati in ArcGIS Online, usare Sincronizza. Prima della conferma il gestionale mostra le differenze rilevate; l’aggiornamento viene applicato a tutte le assegnazioni dello stesso utente.',
  'Sulla riga dell’utente utilizzare il comando Nuova assegnazione.':
    'Sulla riga dell’utente usare Nuova assegnazione.',
  'Selezionare il nuovo ruolo e il relativo ambito organizzativo, cioè l’Area e, se previsto, il Settore.':
    'Scegliere il nuovo ruolo e il relativo ambito organizzativo.',
  'Utilizzare il comando Elimina utente sulla riga dell’assegnazione da rimuovere.':
    'Usare Elimina utente sulla riga da rimuovere.',
  'Per aggiungere un allegato utilizzare il comando di aggiunta e selezionare il file; per sostituire o eliminare un allegato esistente utilizzare il relativo comando sulla riga dell’allegato.':
    'Usare il comando di aggiunta per selezionare il file oppure il comando di sostituzione/eliminazione sulla riga esistente.',
  'Se necessario, proseguire con le altre modifiche della pratica.':
    'Continuare le altre modifiche della pratica se necessario.',
  'Salvare le modifiche agli allegati con il comando Salva.':
    'Salvare le modifiche agli allegati.',
  'Verificare l’elenco aggiornato degli allegati e, se utile, consultare l’Iter, nel quale la modifica risulta registrata.':
    'Verificare il nuovo elenco degli allegati e, se utile, l’Iter per il tracciamento della modifica.',
  'Aprire il Dettaglio pratica e selezionare la scheda Iter.':
    'Aprire Dettaglio pratica → Iter.',
  'Leggere i campi Avviato da e Trasmesso a per individuare chi ha trasmesso la pratica e a chi è passata la responsabilità.':
    'Leggere Avviato da e Trasmesso a per capire il passaggio di responsabilità.',
  'Controllare l’elenco Campi modificati per individuare quali dati della pratica sono stati inseriti o modificati.':
    'Controllare Campi modificati per vedere quali dati sostanziali sono stati inseriti o modificati.',
  'Controllare le modifiche apportate agli allegati.':
    'Controllare le modifiche agli allegati.',
  'Utilizzare il comando Gestisci istruttoria nell’area Azioni e scegliere l’azione “… non competente”.':
    'Aprire le Azioni e scegliere l’azione “… non competente”.',
  'Tornare al pannello Gestisci istruttoria e trasmettere l’esito. Se la richiesta era stata formulata da un ruolo successivo, nei passaggi che precedono il ritorno della pratica a quel ruolo l’Iter registra l’evento “Esito integrazione trasmesso”.':
    'Tornare a Gestisci istruttoria e trasmettere l’esito. Se la richiesta era stata formulata da un ruolo successivo, nei passaggi che precedono il ritorno della pratica a quel ruolo l’Iter registra l’evento “Esito integrazione trasmesso”.',
  'Tornare al pannello Gestisci istruttoria e utilizzare il comando Avvia nuova istruttoria amministrativa.':
    'Tornare a Gestisci istruttoria e utilizzare il comando Avvia nuova istruttoria amministrativa.',
  'Aprire la vista Consultazione prezzari.':
    'Aprire Consultazione prezzari.',
  'Se la pratica è corretta, scegliere l’esito Conforme e confermare la trasmissione al Responsabile dell’istruttoria tecnica.':
    'Se la pratica è corretta, scegliere Conforme e confermare la trasmissione al Responsabile dell’istruttoria tecnica.',
  'Quando occorre restringere l’elenco, premere il pulsante Filtri per aprire la fascia dei filtri e impostare uno o più criteri.':
    'Aprire il pannello filtri quando serve restringere l’elenco e impostare uno o più criteri disponibili.',
  'Aprire la rilevazione ricevuta.':
    'Aprire la nuova rilevazione ricevuta.',
  'Verificare che la pratica sia passata dalla scheda In attesa mia alla scheda In attesa di altri.':
    'Verificare che la pratica esca da In attesa mia e passi a In attesa di altri.',
  'Chiudere la lavorazione tecnica e, nell’Elenco pratiche, utilizzare il pulsante Gestisci istruttoria per trasmettere la pratica al Capo Settore.':
    'Tornare alle Azioni e utilizzare il comando di trasmissione. Il gestionale propone un solo comando, il cui nome dipende dal caso: Trasmetti nuova rilevazione, per una pratica creata direttamente dall’Istruttore tecnico; Trasmetti istruttoria, per una rilevazione proveniente dal Tecnico rilevatore e assegnata dal Capo Settore. Se la pratica è stata rimandata per integrazione, il comando è invece Trasmetti esito integrazione (Cap. 9).',
  'Selezionare la pratica nell’Elenco pratiche e verificare che possa essere archiviata.':
    'Aprire la pratica interessata e verificare che si trovi ancora nella fase iniziale di competenza dell’Istruttore tecnico.',
  'Premere il pulsante Gestisci istruttoria e selezionare la voce Elimina.':
    'Aprire le Azioni e scegliere Elimina.',
  'Premere il pulsante Gestisci istruttoria e selezionare la voce «… non competente».':
    'Aprire le Azioni e scegliere l’azione “… non competente”.',
  'Aprire il pannello Gestisci istruttoria e scegliere l’esito della verifica.':
    'Scegliere l’esito della verifica.',
  'Se la violazione non sussiste o l’accertamento non può proseguire, respingere la pratica.':
    'Nei casi previsti, il Capo Settore può anche respingere la pratica.',
  'Se la segnalazione è fondata, trasferire la rilevazione al Settore indicato.':
    'Se la segnalazione è fondata, scegliere “Trasferisci al Settore …”, inserire eventuali Ulteriori annotazioni e confermare.',
  'Se la segnalazione non è fondata, rimandare la pratica all’Istruttore tecnico.':
    'Se la segnalazione non è fondata, rimandare la pratica all’Istruttore tecnico indicando la motivazione.',
  'Esaminare l’istruttoria nel Dettaglio pratica selezionata e nel fascicolo.':
    'Consultare il fascicolo tecnico e l’Iter per verificare il percorso già svolto dalla pratica.',
  'Quando sono previsti per il tipo di infrazione, compilare Occorrenza e Gravità nella lavorazione tecnica e premere il pulsante Salva.':
    'Quando previsti per il tipo di infrazione, aprire la lavorazione tecnica, compilare Occorrenza e Grado di gravità e premere il pulsante Salva.',
  'Se sono necessarie correzioni, rimandare la pratica all’Istruttore tecnico.':
    'Se servono integrazioni, rimandare la pratica all’Istruttore tecnico con motivazione. Il Responsabile dell’istruttoria tecnica non dispone di un respingimento finale analogo a quello del Direttore tecnico.',
  'Esaminare l’istruttoria tecnica nel Dettaglio pratica selezionata e nel fascicolo.':
    'Controllare il fascicolo, la Nota spese, gli allegati e l’Iter.',
  'Se sono necessarie correzioni, rimandare la pratica per integrazione indicando gli aspetti da correggere.':
    'Per una richiesta di integrazione selezionare l’esito negativo/da integrare e indicare gli aspetti da correggere. Se la richiesta riguarda esclusivamente Occorrenza e/o Grado di gravità, la pratica viene trasmessa al Responsabile dell’istruttoria tecnica; negli altri casi tecnici viene trasmessa all’Istruttore tecnico.',
  'Se la violazione non sussiste o l’accertamento non può proseguire, respingere l’istruttoria tecnica.':
    'Nei casi previsti dall’iter il Direttore tecnico può respingere l’istruttoria tecnica. Con il respingimento la pratica non prosegue verso la fase amministrativa.',
  'Se si deve eseguire la correzione, aprire la lavorazione tecnica, correggere i dati indicati nella richiesta e salvare.':
    'Aprire la lavorazione consentita al proprio ruolo, correggere soltanto i dati indicati nella richiesta e salvare.',
  'Trasmettere l’esito dell’integrazione con il pulsante Gestisci istruttoria.':
    'Tornare a Gestisci istruttoria e trasmettere l’esito. Se la richiesta era stata formulata da un ruolo successivo, nei passaggi che precedono il ritorno della pratica a quel ruolo l’Iter registra l’evento “Esito integrazione trasmesso”.',
  'Controllare che la pratica sia passata al ruolo successivo.':
    'Controllare che la pratica sia passata al ruolo successivo previsto.',
  'Aprire la pratica ricevuta.':
    'Aprire la nuova istruttoria amministrativa.',
  'Esaminare il fascicolo tecnico nel Dettaglio pratica selezionata.':
    'Consultare il fascicolo tecnico e l’Iter per verificare che la fase tecnica sia stata approvata.',
  'Premere il pulsante Conferma.':
    'Confermare l’Istruttore amministrativo selezionato.',
  'Aprire la lavorazione amministrativa ed esaminare Trasgressore, Contestazioni, Allegati e Iter approvativo.':
    'Controllare Trasgressore, Contestazioni, allegati e Iter e completare i soli dati resi modificabili nella fase corrente.',
  'Aprire il pannello Gestisci istruttoria della lavorazione amministrativa.':
    'Valutare l’istruttoria amministrativa.',
  'Scegliere nel menu a tendina Esito la voce Conforme, se la pratica può proseguire, oppure Non conforme, se occorrono correzioni.':
    'Scegliere Conforme se il fascicolo può proseguire alla predisposizione degli elaborati amministrativi; scegliere Non conforme se occorre un’integrazione tramite Responsabile dell’istruttoria amministrativa.',
  'In caso di esito Non conforme, indicare gli aspetti da correggere e la motivazione e confermare il rimando al Responsabile dell’istruttoria amministrativa.':
    'In caso di Non conforme, compilare la motivazione richiesta e confermare il rimando al Responsabile dell’istruttoria amministrativa.',
  'In caso di esito Conforme, il gestionale registra l’esito e genera la Proposta di contestazione; la pratica resta all’Istruttore amministrativo per la predisposizione della bozza di determinazione.':
    'In caso di Conforme, confermare: il sistema registra l’esito dell’Istruttore amministrativo, genera o aggiorna automaticamente la Proposta di contestazione e apre la fase di predisposizione della bozza di determinazione, senza spostare immediatamente la pratica al Responsabile dell’istruttoria amministrativa.',
  'Predisporre la bozza di determinazione e trasmettere il fascicolo al Responsabile dell’istruttoria amministrativa.':
    'Proseguire con la generazione della bozza e, soltanto quando il fascicolo è completo, utilizzare il comando Trasmetti fascicolo al Responsabile.',
  'Aprire la lavorazione amministrativa ed esaminare l’Iter approvativo, il fascicolo e gli allegati.':
    'Consultare Iter approvativo, fascicolo e allegati; verificare l’esito dell’Istruttore amministrativo e la documentazione predisposta.',
  'Se il fascicolo è corretto, validarlo con l’esito Conforme.':
    'Se il fascicolo è conforme, scegliere l’esito Conforme e confermare la validazione: la pratica torna all’Istruttore amministrativo assegnato per gli adempimenti successivi.',
  'Se il fascicolo deve essere corretto, scegliere l’esito Non conforme e indicare gli aspetti da integrare o rettificare.':
    'Se non è conforme, scegliere Non conforme. Indicare gli aspetti che richiedono integrazione/rettifica nelle sezioni proposte.',
  'Premere il pulsante Conferma: il destinatario viene individuato automaticamente in base agli aspetti spuntati.':
    'Confermare. Il sistema individua automaticamente la destinazione: Istruttore amministrativo per aspetti amministrativi, Responsabile dell’istruttoria tecnica per aspetti tecnici.',
  'Dopo aver espresso l’esito Conforme, controllare nella scheda Iter approvativo la Proposta di contestazione generata dal gestionale.':
    'Dopo aver espresso esito Conforme, verificare che la Proposta di contestazione sia stata generata o aggiornata e che la determinazione sia in fase di bozza.',
  'Generare il documento Word della bozza di determinazione con il pulsante Genera bozza.':
    'Usare Genera bozza per creare il documento Word della determinazione; se i dati cambiano e il sistema segnala che la bozza è da rigenerare, usare Rigenera bozza.',
  'Aprire il documento Word con il programma utilizzato in ufficio e salvarlo in formato PDF.':
    'Aprire il Word esternamente, completare o modificare il testo dove previsto e convertirlo in PDF fuori dal gestionale.',
  'Caricare il PDF della bozza di determinazione con il pulsante Carica bozza PDF.':
    'Caricare il PDF della bozza di determinazione, ottenuto dalla conversione del documento Word generato dal gestionale. Il PDF può essere caricato soltanto dopo aver generato il documento Word.',
  'Trasmettere il fascicolo al Responsabile dell’istruttoria amministrativa.':
    'Usare Trasmetti fascicolo al Responsabile.',
  'Dopo la validazione del Responsabile dell’istruttoria amministrativa, preparare l’e-mail per il protocollo con il pulsante Trasmetti fascicolo al protocollo.':
    'Dopo la validazione del Responsabile dell’istruttoria amministrativa, utilizzare il comando Trasmetti fascicolo al protocollo. Il gestionale prepara il messaggio e memorizza l’elenco esatto dei documenti che compongono il fascicolo trasmesso.',
  'Attendere la protocollazione del fascicolo, che avviene fuori dal gestionale.':
    'Eseguire la protocollazione con il sistema di protocollo previsto dall’Ente.',
  'Caricare insieme tutti i PDF protocollati con il pulsante Carica fascicolo protocollato.':
    'Quando sono disponibili i PDF protocollati, selezionarli insieme come richiesto dal gestionale.',
  'Dopo aver salvato gli estremi di protocollo, aggiornare il documento Word della determinazione con il pulsante Aggiorna determinazione.':
    'Dopo aver salvato gli estremi di protocollo, utilizzare il comando Genera/Aggiorna determinazione per ottenere il documento Word aggiornato.',
  'Caricare il PDF della determinazione con il pulsante Carica PDF della determinazione e verifica corrispondenza.':
    'Convertire esternamente il Word in PDF e caricare il PDF definitivo con l’azione prevista.',
  'Preparare l’e-mail per il Direttore con il pulsante Prepara e-mail al Direttore.':
    'Salvare gli estremi della determinazione acquisiti dal documento.',
  'Dopo l’adozione, caricare il PDF della determinazione adottata e salvare gli estremi acquisiti.':
    'Usare Prepara e-mail al Direttore per predisporre la trasmissione secondo la Rubrica configurata. Per la gestione dei destinatari vedere Cap. 22.1.',
  'Aprire la scheda Notifica e compilare Modalità di pagamento, Tipo di notifica e Spese di notifica.':
    'Aprire la sezione Notifica e completare, nell’ordine consentito dall’interfaccia, Modalità di pagamento, Tipo di notifica e Spese di notifica.',
  'Generare il documento Word della bozza dell’Atto con il pulsante Genera bozza Word dell’Atto.':
    'Usare Genera bozza Word dell’Atto.',
  'Caricare il PDF con il pulsante Carica la bozza PDF dell’Atto di accertamento.':
    'Aprire il Word esternamente, convertirlo in PDF e usare Carica la bozza PDF dell’Atto di accertamento.',
  'Trasmettere l’Atto al Responsabile dell’istruttoria amministrativa con il pulsante Trasmetti Atto per la verifica.':
    'Usare Trasmetti Atto per la verifica.',
  'Se l’Atto è corretto, approvarlo con l’esito Conforme.':
    'Se conforme, approvare l’Atto: la pratica torna all’Istruttore amministrativo e viene registrato “Atto di accertamento approvato”.',
  'Se l’Atto deve essere corretto, esprimere l’esito Non conforme.':
    'Se non conforme, rimandare l’Atto all’Istruttore amministrativo per integrazione amministrativa indicando la motivazione.',
  'Dopo l’approvazione del Responsabile dell’istruttoria amministrativa, generare l’Atto senza filigrana con il pulsante Genera Atto senza filigrana.':
    'Dopo l’approvazione del Responsabile dell’istruttoria amministrativa, utilizzare il comando Genera Atto senza filigrana; se necessario, utilizzare il comando Rigenera Atto senza filigrana.',
  'Caricare il PDF dell’Atto senza filigrana con il pulsante Carica PDF senza filigrana.':
    'Convertire il Word in PDF e caricare il PDF senza filigrana. Il sistema verifica che corrisponda ai contenuti approvati dal Responsabile dell’istruttoria amministrativa e lo identifica come versione da firmare.',
  'Preparare l’e-mail per il Direttore con il pulsante Prepara e-mail dell’Atto di accertamento al Direttore.':
    'Usare Prepara e-mail dell’Atto di accertamento al Direttore.',
  'Preparare l’e-mail per il protocollo con il pulsante Trasmetti l’Atto firmato al protocollo.':
    'Usare Trasmetti l’Atto firmato al protocollo.',
  'Quando i documenti protocollati sono disponibili, caricarli tutti insieme con il pulsante Carica insieme i PDF restituiti dal protocollo.':
    'Quando sono disponibili i documenti protocollati, caricare insieme i PDF richiesti.',
  'Se la posizione prevede un documento di pagamento, caricarlo con il pulsante Carica bollettino della riga.':
    'Caricare l’eventuale documento collegato alla posizione, ad esempio avviso pagoPA o bollettino, quando l’interfaccia lo richiede.',
  'Selezionare nel menu a tendina Esito definizione pratica la voce che corrisponde all’esito effettivo del procedimento.':
    'Selezionare la modalità di definizione che corrisponde all’esito effettivo del procedimento, ad esempio Pagata, Archiviata, Annullata, Avviata a riscossione o Definita dopo ricorso.',
  'Nella sezione Incasso compilare insieme i campi Importo incassato, Data incasso ed Estremi incasso.':
    'Nella sezione Incasso compilare insieme l’importo incassato, la data e i riferimenti. Il gestionale richiede che i tre dati siano compilati insieme e non accetta che ne venga compilato uno solo.',
  'Aprire il prezzario con il pulsante Sfoglia prezzario.':
    'Usare Sfoglia prezzario. Il comando è disponibile dopo il primo salvataggio della pratica e soltanto quando almeno una violazione prevede la nota spese; non è utilizzabile in sola lettura.',
  'Scegliere il prezzario e cercare la voce.':
    'Scegliere il prezzario da consultare e cercare per codice, descrizione o struttura gerarchica.',
  'Selezionare una voce e aggiungerla al carrello con il pulsante Aggiungi.':
    'Selezionare una voce e usare Aggiungi. La stessa voce non può essere aggiunta due volte al carrello.',
  'Controllare le voci presenti nel carrello.':
    'Controllare il numero delle voci aggiunte.',
  'Rimuovere le voci non necessarie con il pulsante Rimuovi voce oppure svuotare il carrello con il pulsante Svuota elenco.':
    'Per rimuovere una singola voce utilizzare il comando di eliminazione nel carrello; per rimuovere tutte le voci utilizzare il comando Svuota e confermare.',
  'Selezionare il file ZIP/CSV o Excel (.xlsx). Il GII riconosce automaticamente il tipo e l’annualità dai codici articolo.':
    'Selezionare lo ZIP/CSV ufficiale del prezzario regionale o il file ZIP/CSV o Excel del prezzario interno. Tipo e anno sono individuati automaticamente.',
  'Controllare il tipo e l’annualità rilevati e la Descrizione prezzario.':
    'Controllare/compilare Anno e Descrizione; il sistema può proporli in base al file. L’anno deve essere nel formato valido previsto.',
  'Attivare il prezzario con l’interruttore della colonna Azioni.':
    'Usare il comando di attivazione per rendere attivo il prezzario desiderato. Il sistema mantiene una sola importazione attiva per tipo.',
  'Esportare il prezzario in Excel o ZIP prima di eliminarlo. Per eliminare un prezzario disattivarlo e premere Elimina: saranno rimosse tutte le voci e le analisi dell’annualità, comprese quelle elaborate nel GII.':
    'Per eliminare un import, disattivarlo e quindi confermare l’eliminazione.',
  'Confermare le modifiche con il pulsante Aggiorna.':
    'Salvare le modifiche.',
  'Per eliminare la voce premere il pulsante Elimina voce. Se la voce è già utilizzata come componente di altre analisi, il gestionale non consente l’eliminazione.':
    'Per eliminare la voce usare Elimina; se la voce è già utilizzata come componente di altre analisi, il sistema blocca l’eliminazione.',
  'Premere il pulsante Nuovo parametro oppure, sulla riga di un parametro esistente, il pulsante Modifica parametro.':
    'Usare Nuovo per creare un parametro oppure Modifica su una riga esistente.',
  'Restringere l’elenco con il pannello Navigazione livelli; per tornare all’elenco completo premere Tutte le voci.':
    'Selezionare famiglia/capitolo/sottocapitolo per restringere l’elenco; usare Tutte le voci per tornare all’insieme completo.',
  'Aprire la sezione Consultazione della vista Prezzari.':
    'Aprire Consultazione prezzari.',
  'Consultare i risultati e la particella evidenziata sulla mappa. Prima di eseguire una nuova ricerca, cancellare i criteri impostati con il pulsante Annulla.':
    'Consultare i risultati e la geometria evidenziata sulla mappa; azzerare i criteri per una nuova ricerca.',
  'Prima di eseguire una nuova ricerca, cancellare i criteri precedenti con il pulsante Annulla.':
    'Azzerare la ricerca prima di una nuova interrogazione se i criteri precedenti non devono essere mantenuti.',
  'Aggiungere un allegato con il pulsante Aggiungi allegato; sostituire o eliminare un allegato esistente con i pulsanti Sostituisci allegato ed Elimina allegato della sua riga.':
    'Usare il comando di aggiunta per selezionare il file oppure il comando di sostituzione/eliminazione sulla riga esistente.',
}

// Aiuti dedicati a passaggi che non devono condividere il testo di altri capitoli.
const AIUTI_DEDICATI: Record<string, GuideStepHelp> = {
  'Se la violazione non sussiste o l’accertamento non può proseguire, respingere l’istruttoria tecnica.': {
    paragraphs: [
      'Nel menu a tendina Esito verifica del pannello Gestisci istruttoria selezionare la voce Non conforme / respinta.',
      'Nel menu a tendina Motivazione del respingimento, che è obbligatorio, selezionare una delle voci: Insussistenza dei presupposti della violazione, Accertamento non procedibile, Pratica duplicata oppure Altro; scegliendo Altro occorre spiegare il motivo nel campo di testo sottostante. Premere quindi il pulsante Conferma. Il respingimento chiude la pratica, che non passa alla fase amministrativa.'
    ]
  },
  'Verificare che la pratica sia passata dalla scheda In attesa mia alla scheda In attesa di altri.': {
    paragraphs: [
      'Dopo la conferma, la pratica non compare più nella scheda In attesa mia dell’Elenco pratiche ma nella scheda In attesa di altri, con il valore Istruttoria assegnata nella colonna Il mio stato.',
      'Nella colonna Trasmesso a è indicato il nominativo dell’Istruttore amministrativo al quale la pratica è stata assegnata; lo stesso passaggio è riportato nella scheda Iter del Dettaglio pratica selezionata.'
    ]
  },
}

export function getGuideStepHelp(text: string, sectionTitle = '', chapterTitle = ''): GuideStepHelp | null {
  // Le schede operative dei capitoli 18 e 19 usano la stessa fonte della ricerca.
  if (chapterTitle === '18. Nota spese' || chapterTitle === '19. Prezzari e parametri') {
    return { paragraphs: text.split('\n').map(part => part.trim()).filter(Boolean) }
  }
  const dedicato = AIUTI_DEDICATI[text]
  if (dedicato) return dedicato
  text = PASSAGGI_RISCRITTI[text] || text
  const reviewed = getReviewedStepHelp(text, sectionTitle, chapterTitle)
  if (reviewed) return reviewed

  const exact = exactHelp[text]
  if (exact) return exact

  const lower = text.toLowerCase()
  const section = sectionTitle.toLowerCase()
  const chapter = chapterTitle.toLowerCase()

  if (text === 'Dopo la presa in carico l’allarme operativo corrente viene rimosso.') return null

  // Nuova pratica e lavorazione tecnica
  if (chapter.startsWith('4. nuova rilevazione')) {
    if (lower.startsWith('avviare una nuova pratica')) {
      return {
        paragraphs: [
          'Aprire la vista Nuova pratica con la relativa card della Home oppure con la voce del menu laterale. Se l’Istruttore tecnico è assegnato a più Settori, premere il pulsante «Area … · Settore …» corrispondente al Settore al quale appartiene la pratica; se è assegnato a un solo Settore, la scelta non è richiesta.',
          'La nuova pratica si apre sulla scheda Trasgressore, con i Dati generali già compilati automaticamente dal gestionale.'
        ]
      }
    }
    if (lower.startsWith('controllare nel dettaglio')) {
      return {
        paragraphs: [
          'Con la rilevazione selezionata, utilizzare il pannello Dettaglio pratica selezionata, sulla destra dell’Elenco pratiche. Aprire una dopo l’altra le schede Trasgressore, Violazione, Luoghi e dati, Mappa, Nota spese, Allegati e Iter per esaminare quanto acquisito dal Tecnico rilevatore.',
          'Nella scheda Luoghi e dati sono riportati i Dati tecnici rilevati e le eventuali Annotazioni tecniche inserite dal Tecnico rilevatore nel Survey, insieme ai dati catastali che il gestionale ha ricavato dalla posizione del punto.',
          'Per questa consultazione non occorre aprire la lavorazione tecnica: il Dettaglio pratica selezionata mostra tutti i dati necessari per decidere a quale Istruttore tecnico assegnare la rilevazione.'
        ]
      }
    }
    if (lower.startsWith('selezionare l’istruttore tecnico competente')) {
      return {
        paragraphs: [
          'Nel pannello Gestisci istruttoria aprire l’elenco degli Istruttori tecnici disponibili per l’ambito della rilevazione e selezionare il nominativo cui affidare la pratica.',
          'Prima di confermare controllare il destinatario indicato nel riepilogo del pannello. La conferma assegna la pratica all’Istruttore tecnico scelto e la rende disponibile nella sua scheda In attesa mia.'
        ]
      }
    }
    if (lower.startsWith('verificare i dati generali')) {
      return {
        paragraphs: [
          'Aprire la scheda Dati generali e controllare i valori compilati automaticamente dal gestionale: Area, Settore, Tecnico rilevatore, Istruttore tecnico e Data rilevazione. I campi sono in sola lettura.',
          'Se il Settore indicato non è quello corretto, la pratica non può essere spostata in un altro Settore: occorre eliminarla e crearne una nuova nel Settore corretto. Finché la pratica non è stata trasmessa al Capo Settore, l’Istruttore tecnico può eliminarla dall’Elenco pratiche, selezionandola e scegliendo la voce Elimina nel menu Azione del pannello Gestisci istruttoria. Dopo la trasmissione, l’eliminazione può essere eseguita soltanto dal Capo Settore.'
        ]
      }
    }
    if (lower.startsWith('compilare i dati del trasgressore')) {
      return {
        paragraphs: [
          'Nella scheda Trasgressore selezionare per prima cosa, nel menu a tendina Tipologia soggetto, se il trasgressore è una persona fisica o una persona giuridica, e indicare la qualifica o il rapporto con il fondo. In base alla tipologia scelta, il gestionale mostra i campi da compilare.',
          'Per la persona fisica inserire nome, cognome e codice fiscale; per la persona giuridica indicare ragione sociale e partita IVA. Completare quindi residenza o sede legale e i recapiti disponibili.',
          'Se il domicilio da utilizzare per le notifiche è diverso dalla residenza o dalla sede legale, indicarlo nella sezione Domicilio per le notifiche. Per una persona giuridica completare anche i dati del rappresentante legale e, quando necessario, il relativo domicilio per le notifiche.',
          'I controlli formali che il gestionale applica a questi dati al momento del salvataggio, ad esempio sul codice fiscale e sulla partita IVA, sono riepilogati nel Cap. 5.1.'
        ]
      }
    }
    if (lower.startsWith('compilare la violazione')) {
      return {
        paragraphs: [
          'Nella scheda Violazione selezionare le fattispecie effettivamente accertate. Per l’Art. 15 indicare il tipo di abuso e le superfici richieste; per gli Artt. 16 e 17 scegliere il tipo di inosservanza e compilare i dati che il gestionale rende disponibili in base alla fattispecie selezionata. Le altre violazioni si selezionano dalle relative voci dell’elenco.',
          'Le colonne Punto mappa e Nota spese indicano se la violazione scelta richiede anche la localizzazione cartografica o la compilazione di una Nota spese. Occorrenza e Gravità appartengono invece alla successiva valutazione del Responsabile dell’istruttoria tecnica e non sono compilate dall’Istruttore tecnico.',
          'Completare la Descrizione dettagliata della violazione e le eventuali Circostanze rilevanti. Indicare inoltre, nel menu a tendina «Il trasgressore era presente?», se il trasgressore era presente al momento del rilevamento: il campo è obbligatorio e, se non viene compilato, il gestionale non consente il salvataggio.',
          'Per verificare numero e titolo dell’articolo utilizzare il relativo riferimento al Regolamento. I controlli specifici applicati alle violazioni al momento del salvataggio sono descritti nel Cap. 5.1; per la consultazione completa del Regolamento irriguo vedere Cap. 22.2.'
        ],
        figure: 'Figura – Violazione nella lavorazione tecnica'
      }
    }
    if (lower.startsWith('compilare luoghi e dati tecnici')) {
      return {
        paragraphs: [
          'Nella scheda Luoghi e dati tecnici descrivere il luogo dell’accertamento e compilare, quando disponibili, Matricola contatore e Matricola tessera.',
          'Se nella scheda Violazione la fattispecie selezionata richiede il Punto mappa, nella sezione Localizzazione utilizzare il comando Imposta punto in mappa e fare clic sulla posizione esatta nella mappa. Dopo il clic il gestionale mostra il punto impostato e le relative coordinate.',
          'Impostato il punto, il gestionale ricava automaticamente i dati catastali (Comune, Sezione, Foglio e Mappale), mostrati in sola lettura, e i Dati tecnici rilevati, cioè gli elementi di rete e i manufatti individuati entro 2 m dal punto. Durante l’interrogazione compare il messaggio Rilevazione automatica dei dati catastali e tecnici; se un dato non può essere ricavato, il gestionale lo segnala e basta riposizionare il punto per riprovare.',
          'Il testo dei Dati tecnici rilevati può essere corretto o integrato a mano; nelle Annotazioni tecniche del Tecnico rilevatore possono essere precisati l’elemento interessato o altre informazioni utili.',
          'Per correggere la posizione utilizzare il comando Modifica punto e fare nuovamente clic sulla mappa: dati catastali e tecnici vengono ricalcolati. Il comando Ripristina posizione originale riporta il punto salvato insieme ai relativi dati. Il pulsante Centra sul punto, sotto Home tra gli strumenti della mappa, riporta la mappa sul punto della pratica. Prima del salvataggio controllare che il punto corrisponda effettivamente al luogo dell’accertamento.',
          'Quando il Punto mappa è obbligatorio, la pratica non può essere salvata finché la localizzazione non è stata impostata.'
        ]
      }
    }
    if (lower.startsWith('compilare la nota spese')) {
      return {
        paragraphs: [
          'Dopo il primo salvataggio aprire la scheda Nota spese. Selezionare la violazione a cui si riferisce la spesa e, quando richiesto, l’attrezzatura interessata.',
          'Utilizzare il comando Sfoglia prezzario, cercare e selezionare le voci necessarie e confermarle. Nella Nota spese indicare quindi le quantità e gli eventuali dati specifici richiesti e controllare il riepilogo economico.',
          'La compilazione completa della Nota spese, comprese categorie di costo, attrezzature, regole delle voci e controlli finali, è descritta nel Cap. 18.'
        ]
      }
    }
    if (lower.startsWith('salvare la nuova pratica')) {
      return {
        paragraphs: [
          'Dopo avere compilato Trasgressore, Violazione e Luoghi e dati tecnici utilizzare il pulsante Salva. Il primo salvataggio crea la pratica e le assegna l’identificativo.',
          'Se mancano dati obbligatori, il gestionale blocca il salvataggio e indica la sezione da completare. In particolare, quando la violazione richiede il Punto mappa, la localizzazione deve essere già stata impostata.',
          'Dopo il primo salvataggio diventano utilizzabili le funzioni che richiedono una pratica già creata, tra cui Sfoglia prezzario nella Nota spese, Allegati e Anteprima fascicolo.'
        ]
      }
    }
    if (lower.startsWith('gestire gli allegati della pratica')) {
      return {
        paragraphs: [
          'Dopo il primo salvataggio utilizzare la scheda Allegati per aggiungere la documentazione tecnica della pratica. Selezionare Aggiungi allegato, scegliere il file e completare le informazioni richieste; per un allegato già presente utilizzare i comandi della relativa riga per aprirlo, sostituirlo, ruotarlo o rimuoverlo quando l’azione è disponibile.',
          'Controllare nel visualizzatore che il documento caricato sia quello corretto e sia leggibile. Nella lavorazione tecnica le variazioni predisposte sugli allegati diventano definitive con il successivo Salva della pratica.',
          'Per la gestione completa degli Allegati e per il controllo dell’Anteprima fascicolo vedere Cap. 24.1 e Cap. 24.2.'
        ]
      }
    }
    if (lower.startsWith('salvare le modifiche')) {
      return {
        paragraphs: [
          'Dopo avere completato la Nota spese e gestito gli eventuali allegati utilizzare nuovamente Salva. Questo salvataggio rende definitive le modifiche effettuate dopo la creazione iniziale della pratica.',
          'Prima della trasmissione verificare che il gestionale confermi il salvataggio senza segnalare controlli bloccanti.'
        ]
      }
    }
    if (lower.startsWith('trasmettere la nuova rilevazione al capo settore')) {
      return {
        paragraphs: [
          'Quando la compilazione è completa e la pratica è stata salvata, chiudere la lavorazione tecnica e tornare all’Elenco pratiche, dove la pratica resta selezionata. Premere il pulsante Gestisci istruttoria nell’area Azioni, selezionare nel menu a tendina Azione la voce «Trasmetti nuova rilevazione» e premere il pulsante Conferma.',
          'Con la trasmissione la pratica passa al Capo Settore per la verifica e, nell’Elenco pratiche dell’Istruttore tecnico, si sposta dalla scheda In attesa mia alla scheda In attesa di altri.'
        ]
      }
    }
  }

  if (chapter.startsWith('5. istruttoria tecnica')) {
    if (lower.startsWith('entrare nella lavorazione tecnica')) {
      return {
        paragraphs: [
          'Con la pratica selezionata e in carico, premere nell’area Azioni il pulsante con l’icona della matita, «Apri la gestione tecnica della pratica». Si apre la lavorazione tecnica, con la barra delle schede nella parte superiore.',
          'Aprire una dopo l’altra le schede Trasgressore, Violazione, Luoghi e dati tecnici, Nota spese e Allegati e completare o correggere i dati. Per un controllo complessivo della pratica utilizzare la scheda Anteprima fascicolo, descritta al passaggio 4.'
        ]
      }
    }
    if (lower.startsWith('correggere i dati e premere salva')) {
      return {
        paragraphs: [
          'Dopo avere modificato i dati, premere il pulsante Salva. Finché le modifiche non sono salvate, il pulsante Chiudi resta disattivato: per uscire dalla lavorazione occorre salvare oppure annullare le modifiche con il pulsante Annulla. Se il salvataggio viene bloccato, il messaggio del gestionale indica il dato da correggere e la scheda in cui si trova.',
          'Corretto il dato, premere di nuovo Salva. I controlli applicati al salvataggio sono elencati nel paragrafo 5.1.'
        ]
      }
    }
    if (lower.startsWith('controllare l’anteprima fascicolo')) {
      return {
        paragraphs: [
          'Aprire la scheda Anteprima fascicolo dalla barra delle schede e controllare che i dati riepilogati e i documenti inclusi corrispondano alla pratica che si intende trasmettere.',
          'Se si individua un dato errato, aprire la scheda che lo contiene, correggerlo, premere Salva e tornare all’Anteprima fascicolo per controllare il risultato.'
        ],
        figure: 'Figura – Anteprima fascicolo'
      }
    }
    if (lower.startsWith('aprire le azioni e scegliere elimina')) {
      return {
        paragraphs: [
          'Con la pratica selezionata, premere il pulsante Gestisci istruttoria nell’area Azioni, aprire il menu a tendina Azione e selezionare la voce Elimina.',
          'Nonostante il nome, la voce Elimina non cancella la pratica dalla banca dati ma la archivia: nel pannello compare il campo in cui indicare la motivazione dell’archiviazione.'
        ]
      }
    }
    if (lower.startsWith('inserire la nota obbligatoria')) {
      return {
        paragraphs: [
          'Scrivere nel campo Note il motivo per cui la pratica viene archiviata, ad esempio «Pratica creata nel Settore errato» o «Pratica duplicata». Il campo è obbligatorio: finché non è compilato, la conferma non viene accettata. Premere quindi il pulsante Conferma.',
          'La pratica scompare dall’Elenco pratiche dell’Istruttore tecnico.'
        ]
      }
    }
  }

  // Verifica, validazione e approvazione tecnica
  if (chapter.startsWith('6. verifica del capo settore') || chapter.startsWith('7. validazione del responsabile') || chapter.startsWith('8. approvazione del direttore')) {
    if (lower.startsWith('consultare dettaglio') || lower.startsWith('consultare il fascicolo') || lower.startsWith('controllare il fascicolo')) {
      return {
        paragraphs: [
          'Con la pratica selezionata nell’Elenco pratiche, aprire una dopo l’altra le schede del pannello Dettaglio pratica selezionata, sulla destra: Trasgressore, Violazione, Luoghi e dati, Mappa, Nota spese, Allegati e Iter. Le schede consentono di esaminare l’istruttoria senza modificarla.',
          'Per leggere il fascicolo completo è possibile aprire la lavorazione tecnica con il pulsante con l’icona della matita nell’area Azioni e selezionare la scheda Anteprima fascicolo. La lettura della Nota spese è descritta nel Cap. 18; quella degli Allegati, del fascicolo e dell’Iter nel Cap. 24.'
        ]
      }
    }
    if (lower.includes('scegliere conforme') || lower.startsWith('per l’esito positivo')) {
      return {
        paragraphs: [
          'Nel pannello Gestisci istruttoria selezionare l’esito Conforme. Prima di confermare verificare il destinatario indicato dal gestionale e rileggere il riepilogo dell’azione.',
          'La conferma registra l’esito nell’Iter e trasferisce la pratica al ruolo successivo previsto dalla fase corrente.'
        ]
      }
    }
    if (lower.includes('rimandare') || lower.includes('richiesta di integrazione')) {
      return {
        paragraphs: [
          'Nel pannello Gestisci istruttoria scegliere l’esito che richiede un’integrazione e indicare con precisione la motivazione o gli aspetti da correggere.',
          'Quando il pannello propone categorie o destinatari diversi, selezionare soltanto quelli pertinenti: il gestionale utilizza queste informazioni per trasmettere la pratica al ruolo competente.'
        ]
      }
    }
    if (lower.includes('respingere') || lower.includes('respingimento')) {
      return {
        paragraphs: [
          'Nel menu a tendina Azione del pannello Gestisci istruttoria selezionare la voce «Respingi rilevazione» oppure «Respingi istruttoria». La voce è disponibile soltanto finché alla pratica non è stato attribuito il numero del rapporto tecnico, cioè fino alla prima verifica con esito Conforme.',
          'Nel menu a tendina Motivazione del respingimento, che è obbligatorio, selezionare una delle voci: Insussistenza dei presupposti della violazione, Accertamento non procedibile, Pratica duplicata oppure Altro; scegliendo Altro occorre spiegare il motivo nel campo di testo sottostante. Premere quindi il pulsante Conferma. Il respingimento chiude la pratica, che non prosegue più nell’iter.'
        ]
      }
    }
    if (chapter.startsWith('7.') && lower.includes('compilare occorrenza e grado di gravità')) {
      return {
        paragraphs: [
          'Con la pratica selezionata e in carico, premere nell’area Azioni il pulsante con l’icona della matita: si apre la lavorazione tecnica. Aprire la scheda Violazione. Il menu a tendina Occorrenza, presente per le violazioni dell’Art. 15, consente di scegliere tra Prima contestazione e Recidiva. Nella sezione Gravità compare un menu a tendina, con i valori da 1 a 4, per ciascun articolo violato che richiede il grado di gravità. I campi ancora da compilare sono evidenziati.',
          'Premere il pulsante Salva e quindi il pulsante Chiudi per tornare all’Elenco pratiche. Tutti gli altri campi della lavorazione tecnica sono in sola lettura: se occorre correggerli, la pratica deve essere rimandata all’Istruttore tecnico (passaggio 6).'
        ]
      }
    }
  }

  if (chapter.startsWith('9. integrazioni tecniche')) {
    if (lower.startsWith('leggere la motivazione del rimando')) {
      return {
        paragraphs: [
          'Nel pannello Dettaglio pratica selezionata aprire la scheda Iter e individuare il blocco con cui la pratica è stata rimandata per integrazione: il blocco riporta il ruolo che ha richiesto l’integrazione, gli aspetti da integrare o rettificare e la descrizione delle correzioni richieste.',
          'Se la pratica ha già attraversato altri ruoli dopo la richiesta, i blocchi successivi riportano i passaggi con cui l’esito dell’integrazione è stato trasmesso. La lettura dell’Iter è descritta nel Cap. 24.3.'
        ]
      }
    }
    if (lower.startsWith('aprire la lavorazione consentita')) {
      return {
        paragraphs: [
          'Con la pratica selezionata e in carico, premere nell’area Azioni il pulsante con l’icona della matita: si apre la lavorazione tecnica. Aprire le schede indicate nella richiesta e apportare le correzioni: l’Istruttore tecnico può correggere tutti i dati dell’istruttoria; il Responsabile dell’istruttoria tecnica soltanto Occorrenza e Gravità, nella scheda Violazione.',
          'Premere il pulsante Salva e quindi il pulsante Chiudi per tornare all’Elenco pratiche. Il Capo Settore, il Responsabile dell’istruttoria tecnica e il Direttore tecnico che ricevono l’esito di un’integrazione richiesta da un altro ruolo non devono correggere nulla: possono esaminare le correzioni nel Dettaglio pratica selezionata e passare direttamente al passaggio 5.'
        ]
      }
    }
    if (lower.startsWith('tornare a gestisci istruttoria')) {
      return {
        paragraphs: [
          'Con la pratica selezionata nell’Elenco pratiche, premere il pulsante Gestisci istruttoria nell’area Azioni, aprire il menu a tendina Azione e selezionare la voce «Trasmetti esito integrazione». Il pannello indica a quale ruolo verrà trasmesso l’esito. Nel campo Esito integrazione descrivere le correzioni apportate oppure, per i ruoli intermedi, le proprie eventuali annotazioni; premere quindi il pulsante Conferma.',
          'Ogni trasmissione viene registrata nell’Iter come «Esito integrazione trasmesso». Quando l’esito raggiunge il ruolo che aveva richiesto l’integrazione, questo riprende la propria verifica.'
        ]
      }
    }
  }

  // Fase amministrativa
  if (chapter.startsWith('10. ingresso nella fase amministrativa')) {
    if (lower.startsWith('consultare il fascicolo tecnico')) {
      return {
        paragraphs: [
          'Con la pratica selezionata nell’Elenco pratiche, aprire una dopo l’altra le schede del pannello Dettaglio pratica selezionata, sulla destra: Trasgressore, Violazione, Luoghi e dati, Mappa, Nota spese, Allegati e Iter.',
          'L’esame del fascicolo consente di scegliere l’Istruttore amministrativo al quale affidare la pratica.'
        ]
      }
    }
    if (lower.startsWith('selezionare l’istruttore amministrativo')) {
      return {
        paragraphs: [
          'Nel pannello di assegnazione aprire l’elenco degli Istruttori amministrativi disponibili e scegliere il nominativo cui affidare il fascicolo.',
          'Prima della conferma controllare il destinatario. Dopo l’assegnazione la pratica compare nella scheda In attesa mia dell’Istruttore amministrativo selezionato.'
        ]
      }
    }
  }

  if (chapter.startsWith('11. istruttoria amministrativa')) {
    if (lower.startsWith('scegliere conforme')) {
      return {
        paragraphs: [
          'Selezionare Conforme se i dati del trasgressore, le contestazioni, gli importi e la documentazione consentono di predisporre la determinazione. Selezionare Non conforme se uno di questi elementi deve essere corretto.',
          'Selezionato l’esito, premere il pulsante Conferma. Con Conforme l’esito viene registrato subito (passaggio 6); con Non conforme si apre il pannello del rimando (passaggio 5).'
        ]
      }
    }
    if (lower.startsWith('in caso di non conforme')) {
      return {
        paragraphs: [
          'Nel pannello del rimando, nella sezione Oggetto del rimando, spuntare almeno uno degli aspetti da correggere: Contestazioni, Dati del trasgressore, Allegati o Altro. Nel campo Motivazione del rimando, che è obbligatorio, descrivere con precisione che cosa deve essere corretto o integrato.',
          'Premere il pulsante Conferma: l’esito Non conforme viene registrato e la pratica passa al Responsabile dell’istruttoria amministrativa, che esamina la non conformità e restituisce la pratica con il relativo esito, come descritto nel paragrafo 12.1.'
        ]
      }
    }
    if (lower.startsWith('in caso di conforme')) {
      return {
        paragraphs: [
          'Dopo la conferma dell’esito Conforme, la scheda Iter approvativo riporta l’esito e la data in cui è stato espresso e il gestionale genera, o aggiorna se già presente, la Proposta di contestazione.',
          'L’esito Conforme non trasmette la pratica al Responsabile dell’istruttoria amministrativa: la pratica resta all’Istruttore amministrativo, che prosegue nella scheda Iter approvativo con la bozza di determinazione (passaggio 7).'
        ],
        figure: 'Figura – Iter approvativo amministrativo'
      }
    }
  }

  if (chapter.startsWith('12. verifica del responsabile')) {
    if (lower.startsWith('consultare iter approvativo')) {
      return {
        paragraphs: [
          'Con la pratica selezionata e presa in carico, premere nell’area Azioni il pulsante con l’icona della matita: si apre la lavorazione amministrativa. Nella scheda Iter approvativo leggere l’esito espresso dall’Istruttore amministrativo, la data e gli eventuali rimandi precedenti; nella scheda Anteprima fascicolo leggere la bozza di determinazione e gli altri documenti predisposti; nella scheda Allegati controllare la documentazione della pratica.',
          'Il Responsabile dell’istruttoria amministrativa non modifica i dati della lavorazione amministrativa: le correzioni necessarie si richiedono con l’esito Non conforme, descritto al passaggio 5.'
        ],
        figure: 'Figura – Iter approvativo amministrativo'
      }
    }
    if (lower.startsWith('se non è conforme')) {
      return {
        paragraphs: [
          'Nel menu a tendina Azione del pannello Gestisci istruttoria selezionare la voce Non conforme. Il pannello presenta due sezioni di caselle da spuntare: Aspetti amministrativi, per le correzioni che spettano all’Istruttore amministrativo, cioè la Bozza di determinazione e, se presenti, gli Allegati amministrativi; Aspetti tecnici, per le correzioni dell’istruttoria tecnica, come Trasgressore, Violazione, Luoghi e dati tecnici, Nota spese o Allegati. Spuntare gli aspetti da correggere.',
          'Nel campo Motivazione della non conformità, che è obbligatorio, descrivere con precisione le correzioni richieste.'
        ]
      }
    }
  }

  // Documenti amministrativi
  if (chapter.startsWith('13. determinazione')) {
    if (lower.startsWith('dopo aver espresso esito conforme')) {
      return {
        paragraphs: [
          'Nella scheda Iter approvativo della lavorazione amministrativa, la sezione Determinazione riporta lo stato dei documenti; la Proposta di contestazione può essere letta nella scheda Anteprima fascicolo.',
          'Se l’esito dell’istruttoria è stato modificato dopo la generazione della bozza, il gestionale lo segnala con il messaggio «L’esito dell’istruttoria è cambiato. Rigenerare la bozza Word della determinazione.»'
        ],
        figure: 'Figura – Proposta di contestazione e determinazione'
      }
    }
    if (lower.startsWith('caricare il pdf della bozza')) {
      return {
        paragraphs: [
          'Nella barra Azioni della scheda Iter approvativo premere il pulsante con l’icona della freccia verso l’alto, che porta il nome «Carica bozza PDF», e selezionare il PDF appena prodotto. Il pulsante è attivo soltanto dopo la generazione del documento Word.',
          'Dopo il caricamento il nome del pulsante diventa «Bozza PDF già caricata».'
        ]
      }
    }
    if (lower.startsWith('usare trasmetti fascicolo al responsabile')) {
      return {
        paragraphs: [
          'Nella barra Azioni della scheda Iter approvativo premere il pulsante con l’icona dell’aeroplanino di carta, che porta il nome «Trasmetti fascicolo al Responsabile».',
          'La pratica passa al Responsabile dell’istruttoria amministrativa per la verifica descritta nel Cap. 12.'
        ]
      }
    }
    if (lower.startsWith('dopo la validazione del responsabile') && lower.includes('protocollo')) {
      return {
        paragraphs: [
          'Nella barra Azioni della scheda Iter approvativo premere il pulsante con l’icona della busta, che porta il nome «Trasmetti fascicolo al protocollo». Il gestionale scarica sul computer il file .eml dell’e-mail, con i PDF del fascicolo allegati, e conserva l’elenco dei documenti inviati.',
          'Aprire il file .eml con il programma di posta elettronica, controllarlo e inviarlo all’ufficio protocollo.'
        ]
      }
    }
    if (lower.startsWith('quando sono disponibili i pdf protocollati')) {
      return {
        paragraphs: [
          'Utilizzare il comando di acquisizione del fascicolo protocollato e selezionare in una sola operazione tutti i PDF restituiti dal protocollo. Non caricare i documenti uno alla volta quando il pannello richiede il fascicolo completo.',
          'Dopo la selezione controllare il riepilogo: il gestionale verifica numero dei file, corrispondenza dei documenti ed estremi di protocollo prima di consentire il completamento.'
        ]
      }
    }
    if (lower.startsWith('usare prepara e-mail al direttore')) {
      return {
        paragraphs: [
          'Nella barra Azioni della scheda Iter approvativo premere il pulsante con l’icona della freccia verso l’alto, che in questa fase porta il nome «Carica determinazione firmata e acquisisci gli estremi», e selezionare il PDF della determinazione adottata. Il gestionale legge dal documento il numero e la data della determinazione e li riporta nella sezione Esito determinazione.',
          'Controllare il numero e la data letti dal documento e premere il pulsante Salva: la determinazione viene registrata come adottata e il gestionale ricava dal suo numero il Numero Atto di accertamento.'
        ]
      }
    }
  }

  if (chapter.startsWith('14. atto di accertamento')) {
    if (lower.startsWith('usare genera bozza word')) {
      return {
        paragraphs: [
          'Nella barra Azioni della scheda Notifica premere il pulsante con l’icona della matita su un foglio, che porta il nome «Genera bozza Word dell’Atto»: il gestionale produce il documento Word dell’Atto con i dati della pratica e lo scarica sul computer. Dopo la prima generazione il nome del pulsante diventa «Rigenera bozza Word dell’Atto».',
          'Aprire il documento Word con il programma utilizzato in ufficio e salvarlo in formato PDF.'
        ],
        figure: 'Figura – Notifica e dati di pagamento'
      }
    }
    if (lower.startsWith('usare trasmetti atto per la verifica')) {
      return {
        paragraphs: [
          'Nella barra Azioni della scheda Notifica premere il pulsante con l’icona dell’aeroplanino di carta, che porta il nome «Trasmetti Atto per la verifica».',
          'Da quel momento, finché il Responsabile dell’istruttoria amministrativa non conclude la verifica, l’Istruttore amministrativo non può modificare l’Atto.'
        ]
      }
    }
    if (lower.startsWith('dopo l’approvazione del responsabile') && lower.includes('senza filigrana')) {
      return {
        paragraphs: [
          'Nella barra Azioni della scheda Notifica premere il pulsante con l’icona della matita su un foglio, che in questa fase porta il nome «Genera Atto senza filigrana»: il gestionale produce il documento Word dell’Atto senza la filigrana di bozza e lo scarica sul computer. Dopo la prima generazione il nome del pulsante diventa «Rigenera Atto senza filigrana».',
          'Aprire il documento Word con il programma utilizzato in ufficio e salvarlo in formato PDF: è la versione che verrà firmata dal Direttore.'
        ]
      }
    }
    if (lower.startsWith('dopo la firma digitale esterna')) {
      return {
        paragraphs: [
          'Dopo avere ricevuto il PDF firmato dal Direttore, tornare nella sezione Notifica e utilizzare il comando Carica il PDF firmato digitalmente dal Direttore.',
          'Attendere l’esito dei controlli automatici sulla firma e sull’integrità del documento prima di procedere alla trasmissione al protocollo.'
        ]
      }
    }
    if (lower.startsWith('quando sono disponibili i documenti protocollati')) {
      return {
        paragraphs: [
          'Utilizzare il comando di acquisizione dei documenti protocollati e selezionare insieme tutti i PDF richiesti dal pannello. Il gestionale verifica la presenza dell’Atto firmato, dei documenti previsti e degli estremi di protocollo.',
          'Soltanto dopo il superamento dei controlli salvare gli estremi acquisiti; da quel momento diventano disponibili le operazioni definitive di notifica.'
        ]
      }
    }
  }

  if (chapter.startsWith('15. modalità di pagamento')) {
    if (lower.startsWith('indicare numero rate concesse')) {
      return {
        paragraphs: [
          'Nella scheda Pagamento scrivere nel campo Numero rate concesse 0, per il solo pagamento in un’unica soluzione, oppure un valore da 2 in su, per un piano rateale. Il valore 1 non costituisce un piano rateale valido.',
          'Accanto al campo il gestionale indica le posizioni che verranno create, ad esempio «3 posizioni: unica soluzione + rata 1/2 + rata 2/2».'
        ]
      }
    }
    if (lower.startsWith('per ciascuna posizione compilare')) {
      return {
        paragraphs: [
          'In ciascuna riga del piano compilare i campi Modalità, Importo dovuto e Scadenza e, quando la modalità li prevede, i campi Tipo riferimento e Riferimento.',
          'Premere il pulsante Aggiorna della stessa riga e ripetere l’operazione per tutte le righe del piano.'
        ]
      }
    }
    if (lower.startsWith('selezionare la modalità pagopa')) {
      return {
        paragraphs: [
          'Nella scheda Pagamento, con la modalità pagoPA, premere il pulsante Carica avvisi pagoPA: si apre la finestra di selezione dei file, che consente di scegliere più PDF nella stessa operazione.',
          'Se esiste una sola soluzione selezionare il relativo avviso; se è previsto un piano rateale selezionare insieme l’avviso dell’unica soluzione e tutti gli avvisi delle rate.'
        ]
      }
    }
    if (lower.startsWith('controllare il piano ricostruito')) {
      return {
        paragraphs: [
          'Dopo l’elaborazione dei PDF controllare le posizioni ricostruite dal gestionale: importi, scadenze, codici avviso/IUV e distinzione tra unica soluzione e rate.',
          'Se il riepilogo non corrisponde agli avvisi caricati, non salvare: annullare l’operazione e ripetere il caricamento con il set corretto.'
        ]
      }
    }
    if (lower.startsWith('leggere il riepilogo di sostituzione')) {
      return {
        paragraphs: [
          'Si apre il pannello «Sostituire gli avvisi pagoPA», che indica quante posizioni e quanti documenti esistenti verranno sostituiti.',
          'Se il riepilogo non corrisponde a quanto atteso, chiudere il pannello senza confermare.'
        ]
      }
    }
  }

  if (chapter.startsWith('16. protocollo, notifica')) {
    if (lower.startsWith('selezionare l’esito della notifica')) {
      return {
        paragraphs: [
          'Nella sezione Protocollo e notifica aprire il menu a tendina Esito notifica e scegliere, tra Notificata, Non notificata, Compiuta giacenza, Irreperibile e Altro, la voce che corrisponde alla documentazione ricevuta.',
          'Finché non è stato scelto un esito, il pulsante di caricamento della barra Azioni porta il nome «Selezionare prima l’esito della notifica» e resta disattivato.'
        ],
        figure: 'Figura – Notifica e dati di pagamento'
      }
    }
    if (lower.startsWith('usare carica documentazione esito notifica')) {
      return {
        paragraphs: [
          'Premere il pulsante Carica documentazione esito notifica e selezionare il PDF protocollato della relata, ricevuta PEC, avviso di ricevimento o altra prova prevista per il caso.',
          'Dopo il caricamento controllare gli eventuali estremi di protocollo acquisiti automaticamente e verificare che il documento compaia tra gli Allegati prima di salvare.'
        ]
      }
    }
  }

  if (chapter.startsWith('17. ricorso')) {
    if (lower.startsWith('aprire la scheda ricorso')) {
      return {
        paragraphs: [
          'Nella lavorazione amministrativa selezionare la scheda Ricorso dalla barra delle schede. Prima del perfezionamento della notifica, la scheda indica che la compilazione non è ancora disponibile.',
          'Il primo campo da compilare è il menu a tendina Ricorso presentato.'
        ]
      }
    }
    if (lower.startsWith('indicare se il ricorso')) {
      return {
        paragraphs: [
          'Nel menu a tendina Ricorso presentato indicare se il ricorso è stato presentato. In caso affermativo compilare i campi Data presentazione ricorso, Protocollo ricorso, Ricorso presentato da, CF/P.IVA ricorrente, Ricorso con sospensione pagamento, Sintesi motivi del ricorso e, se utile, Note ricorso.',
          'Il gestionale confronta la data di presentazione con il termine per il ricorso e segnala l’eventuale presentazione oltre il termine.'
        ]
      }
    }
    if (lower.startsWith('aprire la scheda cda')) {
      return {
        paragraphs: [
          'Nella lavorazione amministrativa selezionare la scheda CdA dalla barra delle schede.',
          'La scheda contiene la sezione Esito CdA, nella quale si registrano la decisione e, se previsto, l’importo rideterminato.'
        ]
      }
    }
    if (lower.startsWith('aprire la scheda riapertura')) {
      return {
        paragraphs: [
          'Con la pratica selezionata e presa in carico, aprire la lavorazione amministrativa con il pulsante con l’icona della matita dell’area Azioni e selezionare la scheda Riapertura. Compilare i campi Riapertura amministrativa, Causale riapertura amministrativa, Riapertura disposta il, Riapertura disposta da, Estremi autorizzazione riapertura e Motivo riapertura.',
          'Il nuovo ciclo amministrativo può essere avviato soltanto dopo il salvataggio di questi dati.'
        ]
      }
    }
    if (lower.startsWith('nella sezione incasso compilare insieme')) {
      return {
        paragraphs: [
          'Nella sezione Incasso compilare insieme i campi Importo incassato, Data incasso ed Estremi incasso: il gestionale non accetta che ne venga compilato soltanto uno.',
          'In base all’importo inserito il gestionale propone lo stato del pagamento, come descritto al passaggio 3.'
        ]
      }
    }
  }

  if (chapter.startsWith('17. ricorso') && lower.startsWith('completare le note e salvare')) {
    return {
      paragraphs: [
        'Se occorre spiegare la chiusura, compilare il campo Note definizione pratica.',
        'Premere il pulsante Salva della lavorazione amministrativa per registrare la definizione della pratica.'
      ]
    }
  }

  if (chapter.startsWith('18. nota spese')) {
    if (lower.startsWith('usare sfoglia prezzario')) {
      return {
        paragraphs: [
          'Nella barra dei comandi della lavorazione tecnica premere il pulsante con l’icona dell’elenco puntato, «Sfoglia prezzario»: si apre la pagina Browser nota spese, riferita alla violazione selezionata.',
          'Il pulsante è disattivato finché la pratica non è stata salvata almeno una volta e finché non è stata selezionata una violazione che prevede la Nota spese; in quest’ultimo caso il suo nome indica «Seleziona prima una violazione collegabile alla nota spese.»'
        ]
      }
    }
    if (lower.startsWith('nel browser nota spese cercare')) {
      return {
        paragraphs: [
          'Nella pagina Browser nota spese scegliere il prezzario nel menu a tendina Prezzario e cercare la voce scrivendo nel campo Cerca il codice o una parte della descrizione, oppure scorrendo i livelli della classificazione. Per ciascuna voce necessaria premere il pulsante Aggiungi: la voce viene inserita nell’elenco delle voci selezionate (il carrello).',
          'Quando la selezione è completa, premere il pulsante Conferma, che riporta tra parentesi il numero delle voci selezionate: le voci vengono riportate nella Nota spese della pratica.'
        ]
      }
    }
    if (lower.startsWith('dopo aver confermato le voci nel browser nota spese')) {
      return {
        paragraphs: [
          'Dopo la conferma, ogni voce selezionata compare nella scheda Nota spese, nella relativa categoria. Per ciascuna voce indicare la quantità e gli altri dati richiesti per quella violazione. Il gestionale ne calcola l’importo.',
          'Il riepilogo per categoria e il totale si controllano al passaggio successivo.'
        ]
      }
    }
    if (lower.startsWith('scegliere il prezzario/sorgente')) {
      return {
        paragraphs: [
          'Nella pagina Browser nota spese aprire il menu a tendina Prezzario e scegliere il prezzario da cui prelevare le voci. Scrivere nel campo Cerca il codice o una parte della descrizione, oppure utilizzare il pannello Navigazione livelli per scorrere la classificazione delle voci (paragrafo 19.5).',
          'Le voci trovate sono mostrate nel pannello Elenco voci; l’elenco delle voci selezionate (il carrello) contiene le voci che verranno riportate nella Nota spese.'
        ]
      }
    }
  }

  if (chapter.startsWith('19. prezzari')) {
    if (lower.startsWith('selezionare il file zip')) {
      return {
        paragraphs: [
          'Selezionare il file ZIP/CSV regionale o interno oppure il file Excel (.xlsx). Tipo e anno sono riconosciuti automaticamente dal GII. Per il regionale utilizzare il file ufficiale completo.',
          'Un file selezionato per errore può essere tolto con la × accanto al nome del file.'
        ]
      }
    }
    if (lower.startsWith('avviare un nuovo record') || lower.includes('creare un nuovo record')) {
      return {
        paragraphs: [
          'Nella sezione Gestione utilizzare il comando per creare una nuova voce. Nel pannello di inserimento scegliere la Tipologia richiesta prima di compilare gli altri campi.',
          'La scelta ELEMENTARE consente di indicare direttamente il prezzo unitario; con ANALIZZATA il prezzo deriva dalle righe dell’analisi. Il nuovo prezzo analizzato resta non selezionabile finché è privo di componenti.'
        ]
      }
    }
    if (lower.startsWith('usare nuova riga nell’analisi')) {
      return {
        paragraphs: [
          'Dopo avere salvato la testata del nuovo prezzo ANALIZZATA, premere il pulsante Nuova riga nella sezione Righe di analisi: si apre il pannello in cui scegliere l’origine e la voce che compone il prezzo.',
          'Aggiungere una riga per ogni componente necessaria; quantità e prezzo unitario determinano l’importo della singola riga.'
        ]
      }
    }
    if (lower.startsWith('cercare la voce sorgente')) {
      return {
        paragraphs: [
          'Nel campo Cerca voce sorgente digitare almeno 2 caratteri del codice o della descrizione e selezionare la voce tra i risultati. Il riquadro Voce sorgente selezionata ne mostra codice, descrizione, unità di misura e prezzo unitario; per cambiare voce premere il pulsante Reset voce sorgente.',
          'Solo dopo questa verifica inserire la quantità e salvare la riga dell’analisi.'
        ]
      }
    }
    if (lower.startsWith('selezionare l’archivio da consultare')) {
      return {
        paragraphs: [
          'Nel menu a tendina Categoria parametro scegliere l’archivio da gestire, ad esempio Parametri nota spese, Prezzi delle attrezzature oppure Sanzioni, riduzioni e cauzione: l’elenco sottostante mostra i parametri dell’archivio scelto.',
          'Per inserire o modificare un parametro si utilizzano i pulsanti Nuovo parametro e Modifica parametro (passaggio 3).'
        ]
      }
    }
    if (lower.startsWith('selezionare la sorgente disponibile')) {
      return {
        paragraphs: [
          'Aprire il menu a tendina Prezzario e scegliere il prezzario da consultare: l’Elenco voci e la Navigazione livelli si aggiornano di conseguenza.',
          'Per raggiungere la voce utilizzare il campo Cerca oppure il pannello Navigazione livelli.'
        ]
      }
    }
  }

  if (chapter.startsWith('20. mappa')) {
    if (lower.startsWith('selezionare comune')) {
      return {
        paragraphs: [
          'Nel pannello Dati catastali aprire il menu a tendina Comune e scegliere il Comune interessato. È il primo criterio obbligatorio e abilita le scelte successive.',
          'Dopo il Comune utilizzare, se necessari, Sezione, Foglio e Mappale: ciascun elenco viene ristretto in base alla scelta precedente.'
        ],
        figure: 'Figura – Mappa del gestionale'
      }
    }
    if (lower.startsWith('selezionare opere cbsm')) {
      return {
        paragraphs: [
          'Nel pannello di ricerca della vista Mappa selezionare la ricerca Opere CBSM. Compilare uno o più criteri tra Stato, Tipo e Nome e quindi utilizzare il pulsante Cerca.',
          'I risultati vengono riportati nell’elenco e messi in evidenza sulla mappa per consentirne la localizzazione.'
        ],
        figure: 'Figura – Mappa del gestionale'
      }
    }
    if (lower.startsWith('selezionare infrazioni')) {
      return {
        paragraphs: [
          'Nel pannello della Mappa selezionare la ricerca Infrazioni. È possibile cercare per articolo, tipo e numero pratica oppure per dati del trasgressore.',
          'Impostare almeno un criterio e utilizzare il pulsante Cerca; l’elenco restituisce soltanto le pratiche che il proprio ruolo può visualizzare.'
        ],
        figure: 'Figura – Mappa del gestionale'
      }
    }
  }

  if (chapter.startsWith('21. dashboard')) {
    if (lower.startsWith('controllare in attesa mia')) {
      return {
        paragraphs: [
          'Nella scheda Stato operativo della Dashboard utilizzare i riquadri In attesa mia e «Ferme da > 15 gg», cioè le pratiche senza aggiornamenti da oltre 15 giorni, per individuare le pratiche che richiedono attenzione. I conteggi riguardano le pratiche visibili al proprio ruolo.',
          'La Dashboard serve a individuare le priorità; per aprire e lavorare la singola pratica tornare poi all’Elenco pratiche.'
        ],
        figure: 'Figura – Dashboard operativa'
      }
    }
    if (lower.startsWith('impostare uno o più filtri')) {
      return {
        paragraphs: [
          'Nel Report utilizzare la fascia dei filtri sopra la tabella. È possibile combinare Tipo, Numero, Origine, Area, Settore, intervallo di date, Situazione, Fase procedimentale e Competenza attuale.',
          'La tabella e la Sintesi procedimentale vengono aggiornate in base ai filtri impostati; utilizzare il pulsante Pulisci filtri per tornare all’insieme completo.'
        ],
        bullets: [
          'Tipo: aprire il menu a tendina e scegliere Rilevazione, Rapporto o Atto per indicare a quale numero si riferisce il valore scritto nel campo Numero: il numero della rilevazione, il numero del rapporto tecnico o il numero dell’Atto di accertamento. Scegliendo Rapporto o Atto senza indicare un numero, l’elenco mostra tutte le pratiche alle quali è già stato attribuito, rispettivamente, il numero del rapporto tecnico o quello dell’Atto di accertamento.',
          'Numero: scrivere, con le sole cifre, il numero da cercare. La ricerca avviene sul numero esatto e non su parte di esso. Se nel menu Tipo non è stato scelto alcun valore, il numero viene cercato tra i numeri di rilevazione, di rapporto tecnico e di Atto di accertamento.',
          'Origine: aprire il menu a tendina per scegliere se vedere le pratiche nate da una rilevazione del Tecnico rilevatore (TR) o quelle create dall’Istruttore tecnico (IT).'
        ]
      }
    }
    if (lower.startsWith('usare esporta csv') || lower.startsWith('usare il pulsante esporta csv')) {
      return {
        paragraphs: [
          'Dopo avere impostato i filtri desiderati utilizzare il pulsante Esporta CSV. Il file contiene le righe mostrate nel Report con i filtri correnti, non l’intero archivio indistintamente.',
          'Il separatore utilizzato è il punto e virgola, così il file può essere aperto nei comuni strumenti di foglio elettronico mantenendo separate le colonne.',
          'Il pulsante è riconoscibile dall’icona con la freccia che esce dal vassoio; passando il mouse sopra compare la scritta Esporta CSV.'
        ]
      }
    }
  }

  if (chapter.startsWith('22. rubrica')) {
    if (lower.startsWith('aprire rubrica → destinatari')) {
      return {
        paragraphs: [
          'Aprire la vista Rubrica e selezionare la sezione Destinatari e-mail. Utilizzare il comando Aggiungi destinatario per aprire il modulo di inserimento.',
          'Scegliere il Tipo prima di compilare i dati: Persona fisica abilita Nome e Cognome; Altro utilizza Denominazione.'
        ]
      }
    }
    if (lower.startsWith('compilare e-mail e utilizzo')) {
      return {
        paragraphs: [
          'Nel modulo del destinatario inserire l’indirizzo e-mail e selezionare l’Utilizzo per cui il contatto deve essere proposto dal gestionale.',
          'Se lo stesso contatto deve essere disponibile per più utilizzi, selezionare quelli pertinenti prima di salvare.'
        ]
      }
    }
    if (lower.startsWith('aprire rubrica → firmatari')) {
      return {
        paragraphs: [
          'Aprire la vista Rubrica e selezionare la sezione Firmatari. Utilizzare il comando Aggiungi firmatario per inserire il soggetto che potrà essere riconosciuto nel controllo della firma digitale dell’Atto.',
          'Compilare Titolo, Nome e Cognome; utilizzare la Data di nascita quando serve a distinguere omonimi.'
        ]
      }
    }
  }

  if (chapter.startsWith('23. gestione utenti')) {
    if (lower.startsWith('verificare che la persona sia già presente')) {
      return {
        paragraphs: [
          'Prima di creare l’utente nel gestionale verificare che disponga già di un account attivo nell’organizzazione ArcGIS Online del Consorzio.',
          'Se l’account non è presente o risulta disabilitato, completare prima la relativa gestione in ArcGIS Online: il gestionale potrà selezionare soltanto un membro disponibile dell’organizzazione.'
        ]
      }
    }
    if (lower.startsWith('cercare la persona per nome')) {
      return {
        paragraphs: [
          'Nel pannello Seleziona membro AGOL scrivere nel campo di ricerca il nome, il cognome, il nome utente oppure l’indirizzo e-mail e premere il pulsante Seleziona sulla riga della persona.',
          'Per le persone già registrate nel gestionale il pulsante riporta «Già registrato», per gli account disabilitati «Disabilitato»: in entrambi i casi la persona non può essere selezionata come nuovo utente.'
        ]
      }
    }
    if (lower.startsWith('nella sezione assegnazione gestionale')) {
      return {
        paragraphs: [
          'Dopo avere selezionato il membro, scendere alla sezione Assegnazione gestionale e scegliere il Ruolo. In base al ruolo il gestionale abilita o precompila i campi di Area e Settore necessari.',
          'Controllare sempre l’ambito assegnato prima del salvataggio, perché determina le pratiche e le viste che l’utente potrà utilizzare.'
        ]
      }
    }
    if (lower.startsWith('se nome, cognome o e-mail sono cambiati')) {
      return {
        paragraphs: [
          'Se i dati anagrafici dell’account sono stati modificati in ArcGIS Online, utilizzare il comando Modifica utente e, nel pannello che si apre, utilizzare il comando Sincronizza. Il gestionale mostra prima un confronto tra i valori registrati e quelli correnti dell’account.',
          'Controllare le differenze e confermare soltanto se sono corrette: l’aggiornamento viene applicato a tutte le assegnazioni dello stesso utente.'
        ]
      }
    }
    if (lower.startsWith('sulla riga dell’utente usare nuova assegnazione')) {
      return {
        paragraphs: [
          'Nell’elenco utenti individuare una delle righe riferite alla persona e utilizzare il comando Nuova assegnazione. Il pannello mantiene l’identità dell’utente e consente di aggiungere un ulteriore ruolo o ambito.',
          'Compilare la nuova assegnazione come per un nuovo utente e salvare. Il gestionale impedisce di creare una duplicazione identica di un’assegnazione già esistente.'
        ]
      }
    }
    if (lower.startsWith('usare elimina utente')) {
      return {
        paragraphs: [
          'Nell’elenco individuare la specifica assegnazione da rimuovere e utilizzare il comando Elimina utente sulla relativa riga. Leggere il messaggio di conferma prima di procedere.',
          'L’operazione rimuove quella assegnazione dal gestionale; non elimina l’account ArcGIS Online della persona e non rimuove automaticamente eventuali utilizzi ancora presenti nella Rubrica.'
        ]
      }
    }
  }

  if (chapter.startsWith('24. allegati')) {
    if (lower.startsWith('usare il comando di aggiunta')) {
      return {
        paragraphs: [
          'Nella scheda Allegati premere il pulsante Aggiungi allegato e scegliere il file dal computer. Per un allegato già presente utilizzare, sulla sua riga, il pulsante Sostituisci allegato oppure Elimina allegato.',
          'Prima di sostituire o eliminare un documento verificare di avere selezionato la riga corretta, soprattutto quando sono presenti più allegati con nomi simili.'
        ]
      }
    }
    if (lower.startsWith('aprire il visualizzatore')) {
      return {
        paragraphs: [
          'Premere, sulla riga dell’allegato, il pulsante Apri o scarica allegato: il documento si apre nel visualizzatore.',
          'Per le immagini il visualizzatore offre i pulsanti Ruota a sinistra e Ruota a destra; la rotazione diventa definitiva con il pulsante Salva della lavorazione.'
        ]
      }
    }
    if (lower.startsWith('individuare il ciclo corrispondente')) {
      return {
        paragraphs: [
          'Nella scheda Iter scorrere i blocchi fino al periodo o al ruolo che interessa. Utilizzare data, Avviato da, Trasmesso a e stato del passaggio per riconoscere il ciclo corretto.',
          'Se l’ordine cronologico non è quello più comodo, selezionare nuovamente la scheda Iter per invertirlo.'
        ]
      }
    }
    if (lower.startsWith('controllare campi modificati')) {
      return {
        paragraphs: [
          'Nel blocco dell’Iter interessato espandere o leggere Campi modificati. L’elenco mostra i dati sostanziali che sono stati inseriti o modificati durante quel passaggio.',
          'Utilizzare queste informazioni insieme alle variazioni degli allegati e alla motivazione dei rimandi per ricostruire cosa è cambiato nella pratica.'
        ]
      }
    }
  }

  // Approfondimenti delle procedure: ogni espansione aggiunge indicazioni operative reali.
  if (chapter.startsWith('4. nuova rilevazione') && lower.startsWith('prendere in carico una pratica')) {
    return {
      paragraphs: [
        'Con la rilevazione selezionata nell’Elenco pratiche, premere il pulsante Prendi in carico nell’area Azioni, in basso. Il pannello che si apre indica che la rilevazione verrà presa in carico: premere il pulsante Conferma.',
        'Dopo la conferma, nella colonna Il mio stato la rilevazione riporta il valore In carico e, nell’area Azioni, al posto del pulsante Prendi in carico compare il pulsante Gestisci istruttoria.'
      ]
    }
  }

  if (chapter.startsWith('4. nuova rilevazione') && lower.startsWith('assegnare la pratica a un istruttore tecnico')) {
    return {
      paragraphs: [
        'Con la rilevazione ancora selezionata, premere il pulsante Gestisci istruttoria nell’area Azioni. Nel pannello che si apre, aprire il menu a tendina Azione e selezionare la voce «Assegna all’Istruttore tecnico».',
        'Sotto il menu Azione compare il menu a tendina Istruttore tecnico, che elenca gli Istruttori tecnici del Settore: selezionare quello al quale affidare l’istruttoria e premere il pulsante Conferma, che resta disattivato finché non è stato scelto un nominativo. L’assegnazione viene registrata nell’Iter e la pratica passa all’Istruttore tecnico selezionato.'
      ]
    }
  }

  if (chapter.startsWith('4. nuova rilevazione') && lower.startsWith('verificare che la pratica esca da in attesa mia e passi a in attesa di altri')) {
    return {
      paragraphs: [
        'Dopo la conferma, la pratica non compare più nella scheda In attesa mia dell’Elenco pratiche ma nella scheda In attesa di altri, con il valore Istruttoria assegnata nella colonna Il mio stato.',
        'Nella colonna Trasmesso a è indicato il nominativo dell’Istruttore tecnico al quale la pratica è stata assegnata; lo stesso passaggio è riportato nella scheda Iter del Dettaglio pratica selezionata.'
      ]
    }
  }

  if (lower.startsWith('verificare che la pratica esca da in attesa mia') || lower.startsWith('verificare il passaggio della pratica') || lower.startsWith('controllare che la pratica sia passata')) {
    return {
      paragraphs: [
        'Dopo la conferma, la pratica non compare più nella scheda In attesa mia dell’Elenco pratiche ma nella scheda In attesa di altri.',
        'Nella colonna Trasmesso a è indicato il ruolo al quale è stato trasmesso l’esito. Se l’elenco non risulta aggiornato, premere il pulsante Aggiorna elenco prima di ripetere qualsiasi operazione.'
      ]
    }
  }

  if (chapter.startsWith('4. nuova rilevazione') && lower.startsWith('quando l’istruttoria tecnica è completa')) {
    return {
      paragraphs: [
        'Dopo l’ultimo Salva tornare all’Elenco pratiche lasciando selezionata la pratica. Nell’area Azioni utilizzare il comando Trasmetti nuova rilevazione per inviarla al Capo Settore.',
        'Prima di confermare verificare che non restino errori di compilazione o modifiche non salvate. La trasmissione chiude la lavorazione corrente dell’Istruttore tecnico.'
      ]
    }
  }

  if (chapter.startsWith('5. istruttoria tecnica') && lower.startsWith('tornare alle azioni')) {
    return {
      paragraphs: [
        'Dopo avere salvato, premere il pulsante Chiudi della lavorazione tecnica: si torna all’Elenco pratiche con la pratica ancora selezionata. Premere il pulsante Gestisci istruttoria nell’area Azioni e aprire il menu a tendina Azione. La voce da selezionare dipende dal caso: «Trasmetti nuova rilevazione», per una pratica creata dall’Istruttore tecnico; «Trasmetti istruttoria», per una rilevazione proveniente dal Tecnico rilevatore e assegnata dal Capo Settore; «Trasmetti esito integrazione», per una pratica rimandata per integrazione (Cap. 9).',
        'In tutti e tre i casi la pratica viene trasmessa al Capo Settore. Nel campo di testo del pannello è possibile aggiungere indicazioni utili al Capo Settore; nel caso di un esito di integrazione, descrivere le correzioni apportate.'
      ]
    }
  }
  if (chapter.startsWith('5. istruttoria tecnica') && lower.startsWith('confermare la trasmissione')) {
    return {
      paragraphs: [
        'Premere il pulsante Conferma. La trasmissione viene registrata nell’Iter e la pratica non può più essere modificata dall’Istruttore tecnico, salvo che il Capo Settore non gliela rimandi per integrazione.',
        'Nell’Elenco pratiche la pratica passa dalla scheda In attesa mia alla scheda In attesa di altri, con il valore Trasmesso nella colonna Il mio stato.'
      ]
    }
  }
  if (chapter.startsWith('5. istruttoria tecnica') && lower.startsWith('aprire la pratica interessata e verificare')) {
    return {
      paragraphs: [
        'Fare clic sulla riga della pratica nell’Elenco pratiche e aprire la scheda Iter nel pannello Dettaglio pratica selezionata: la pratica può essere archiviata se è stata creata dallo stesso Istruttore tecnico e non è mai stata lavorata dal Capo Settore o dai ruoli successivi.',
        'Se nel menu Azione del pannello Gestisci istruttoria la voce Elimina non compare, la pratica non può essere archiviata dall’Istruttore tecnico: per un errore scoperto dopo la trasmissione occorre rivolgersi al Capo Settore.'
      ]
    }
  }

  if (chapter.startsWith('6. verifica del capo settore') && lower.startsWith('se servono correzioni')) {
    return {
      paragraphs: [
        'Nel menu a tendina Azione del pannello Gestisci istruttoria selezionare la voce «Rimanda all’Istruttore tecnico». Nella sezione Dati da integrare o rettificare spuntare almeno una delle voci proposte: Trasgressore, Violazione, Descrizione dettagliata della violazione, Altre circostanze rilevanti, Luoghi e dati tecnici, Nota spese, Allegati o Altro. Nel campo di testo sottostante descrivere le correzioni richieste, in modo che l’Istruttore tecnico sappia esattamente cosa modificare; se si è spuntata la voce Altro, il campo è obbligatorio.',
        'Premere il pulsante Conferma. La pratica torna all’Istruttore tecnico assegnato e l’Iter conserva le voci spuntate e la descrizione delle correzioni richieste.'
      ]
    }
  }

  if (chapter.startsWith('11. istruttoria amministrativa') && lower.startsWith('proseguire con la generazione della bozza')) {
    return {
      paragraphs: [
        'Nella barra Azioni della scheda Iter approvativo si trovano i pulsanti a icona per la bozza di determinazione; il nome di ciascun pulsante compare portandovi sopra il puntatore del mouse. Utilizzare, nell’ordine, il pulsante Genera bozza, che produce la bozza Word della determinazione, e il pulsante Carica bozza PDF, con il quale si carica la bozza convertita in PDF. Il pulsante dell’operazione da eseguire è segnalato da un indicatore animato e un messaggio indica l’operazione da eseguire. La predisposizione della bozza è descritta in dettaglio nel Cap. 13.',
        'Caricata la bozza PDF, premere il pulsante Trasmetti fascicolo al Responsabile nella stessa barra Azioni: la pratica passa al Responsabile dell’istruttoria amministrativa, che riceve l’allarme «Nuovo fascicolo ricevuto».'
      ],
      figure: 'Figura – Proposta di contestazione e determinazione'
    }
  }

  if (chapter.startsWith('12. verifica del responsabile') && lower.startsWith('se il fascicolo è conforme')) {
    return {
      paragraphs: [
        'Nel menu a tendina Azione del pannello Gestisci istruttoria selezionare la voce Conforme; nel campo sottostante è possibile aggiungere, facoltativamente, le proprie annotazioni sull’esito della verifica. Premere il pulsante Conferma: l’istruttoria amministrativa viene validata e la pratica torna all’Istruttore amministrativo assegnato, che riceve l’allarme «Fascicolo ricevuto» e prosegue con la determinazione (Cap. 13).',
        'Nell’Elenco pratiche la pratica passa dalla scheda In attesa mia alla scheda In attesa di altri e la colonna Trasmesso a riporta il nominativo dell’Istruttore amministrativo.'
      ]
    }
  }
  if (chapter.startsWith('12. verifica del responsabile') && lower.startsWith('confermare. il sistema individua automaticamente')) {
    return {
      paragraphs: [
        'Sotto le caselle il pannello indica, alla voce «Instradamento automatico», il ruolo al quale verrà trasmessa la pratica. Premere il pulsante Conferma.',
        'Se sono stati spuntati aspetti amministrativi, la pratica torna all’Istruttore amministrativo assegnato. Se sono stati spuntati aspetti tecnici, la pratica viene trasmessa al Responsabile dell’istruttoria tecnica e segue il percorso descritto nel paragrafo 12.2.'
      ]
    }
  }

  if (chapter.startsWith('13. determinazione')) {
    if (lower.startsWith('aprire il word esternamente')) {
      return {
        paragraphs: [
          'Aprire il file Word scaricato dal gestionale con il programma di videoscrittura utilizzato in ufficio, apportare soltanto le integrazioni previste e salvarne una copia in formato PDF.',
          'Il PDF deve derivare dal documento Word generato dal gestionale: al caricamento, il gestionale ne verifica la corrispondenza.'
        ]
      }
    }
    if (lower.startsWith('eseguire la protocollazione')) {
      return {
        paragraphs: [
          'La protocollazione si svolge con il sistema di protocollo dell’Ente. Al termine, l’ufficio protocollo restituisce i PDF del fascicolo con gli estremi di protocollo.',
          'Salvare i PDF ricevuti in una cartella del computer, per poterli selezionare tutti insieme al passaggio successivo.'
        ]
      }
    }
    if (lower.startsWith('se la verifica è superata')) {
      return {
        paragraphs: [
          'Dopo il caricamento controllare il messaggio di esito. Se tutti i controlli sono superati, il gestionale sostituisce nel fascicolo le copie non protocollate con quelle protocollate e riporta gli estremi di protocollo.',
          'Verificare i dati mostrati nella sezione prima di utilizzare il comando Salva.'
        ]
      }
    }
    if (lower.startsWith('dopo aver salvato gli estremi di protocollo')) {
      return {
        paragraphs: [
          'Nella barra Azioni della scheda Iter approvativo premere il pulsante con l’icona della matita su un foglio, che in questa fase porta il nome «Aggiorna determinazione»: il gestionale produce il documento Word della determinazione con gli estremi di protocollo appena salvati e lo scarica sul computer.',
          'Aprire il documento Word con il programma utilizzato in ufficio e salvarlo in formato PDF.'
        ]
      }
    }
  }

  if (chapter.startsWith('14. atto di accertamento')) {
    if (lower.startsWith('aprire il word esternamente')) {
      return {
        paragraphs: [
          'Nella barra Azioni della scheda Notifica premere il pulsante con l’icona della freccia verso l’alto, che porta il nome «Carica la bozza PDF dell’Atto di accertamento», e selezionare il PDF.',
          'Dopo il caricamento il nome del pulsante diventa «Bozza PDF dell’Atto di accertamento già caricata».'
        ]
      }
    }
    if (lower.startsWith('controllare la versione caricata')) {
      return {
        paragraphs: [
          'Aprire la scheda Anteprima fascicolo e controllare la bozza dell’Atto, confrontandola con i dati della pratica e con la determinazione.',
          'Se si rileva un errore, correggere i dati e premere Salva: il gestionale elimina il PDF già caricato, non più coerente con i dati, e occorre generare di nuovo la bozza Word e caricarne il PDF prima di trasmettere l’Atto.'
        ],
        figure: 'Figura – Anteprima fascicolo'
      }
    }
    if (lower.startsWith('controllare la bozza dell’atto')) {
      return {
        paragraphs: [
          'Con la pratica selezionata e presa in carico, aprire la lavorazione amministrativa con il pulsante con l’icona della matita dell’area Azioni. Nella scheda Anteprima fascicolo leggere la bozza dell’Atto e confrontare importi, dati del trasgressore, riferimenti della determinazione, modalità di pagamento e dati di notifica con quanto registrato nella pratica.',
          'Nella scheda Allegati controllare i documenti di supporto.'
        ]
      }
    }
    if (lower.startsWith('se conforme, approvare l’atto')) {
      return {
        paragraphs: [
          'Nel menu a tendina Azione del pannello Gestisci istruttoria selezionare la voce Conforme e premere il pulsante Conferma. L’Atto viene approvato e la pratica torna all’Istruttore amministrativo, che riceve l’allarme «Atto di accertamento ricevuto».',
          'L’Istruttore amministrativo prosegue con la versione senza filigrana, destinata alla firma (paragrafo 14.3).'
        ]
      }
    }
    if (lower.startsWith('se non conforme, rimandare l’atto')) {
      return {
        paragraphs: [
          'Nel menu a tendina Azione del pannello Gestisci istruttoria selezionare la voce Non conforme. Nella sezione Aspetti amministrativi spuntare gli aspetti da correggere: Modalità di pagamento, Allegati, se presenti, oppure Altro. Nel campo Motivazione della non conformità, che è obbligatorio, descrivere le correzioni richieste.',
          'Premere il pulsante Conferma: la pratica torna all’Istruttore amministrativo per la correzione dell’Atto. In questa fase non è possibile rimandare la pratica all’istruttoria tecnica.'
        ]
      }
    }
    if (lower.startsWith('usare prepara e-mail dell’atto')) {
      return {
        paragraphs: [
          'Nella barra Azioni della scheda Notifica premere il pulsante con l’icona della busta, che porta il nome «Prepara e-mail dell’Atto di accertamento al Direttore». Il gestionale scarica sul computer il file .eml dell’e-mail, indirizzata ai destinatari configurati nella Rubrica (Cap. 22.1), con l’Atto allegato.',
          'Aprire il file .eml con il programma di posta elettronica, controllare il destinatario e l’allegato e inviarlo. La firma digitale del Direttore avviene fuori dal gestionale.'
        ]
      }
    }
    if (lower.startsWith('usare trasmetti l’atto firmato al protocollo')) {
      return {
        paragraphs: [
          'Nella barra Azioni della scheda Notifica premere il pulsante con l’icona della busta, che in questa fase porta il nome «Trasmetti l’Atto firmato al protocollo». Il gestionale scarica sul computer il file .eml dell’e-mail, con i PDF allegati, e conserva l’elenco dei documenti inviati.',
          'Aprire il file .eml con il programma di posta elettronica e inviarlo all’ufficio protocollo. La protocollazione avviene fuori dal gestionale.'
        ]
      }
    }
  }

  if (chapter.startsWith('15. modalità di pagamento')) {
    if (lower.startsWith('usare imposta piano')) {
      return {
        paragraphs: [
          'Premere il pulsante Imposta piano: il gestionale crea una riga per l’unica soluzione e una per ciascuna rata. Se il piano esiste già, lo stesso pulsante porta il nome Aggiorna piano e ricostruisce le righe in base al nuovo numero di rate.',
          'Le righe create sono vuote e devono essere compilate come descritto al passaggio 3.'
        ]
      }
    }
    if (lower.startsWith('usare aggiorna sulla posizione')) {
      return {
        paragraphs: [
          'Dopo avere modificato i campi di una riga, premere il pulsante Aggiorna della stessa riga: il riepilogo del piano viene ricalcolato con i nuovi valori.',
          'Premere il pulsante Salva della lavorazione amministrativa soltanto quando tutte le righe sono complete.'
        ]
      }
    }
    if (lower.startsWith('verificare che il riepilogo segnali')) {
      return {
        paragraphs: [
          'Controllare che ogni riga sia completa, con le scadenze e i documenti previsti, e che la somma degli importi corrisponda al totale da pagare.',
          'Premere il pulsante Salva della lavorazione amministrativa per registrare il piano.'
        ]
      }
    }
    if (lower.startsWith('selezionare insieme tutti i pdf prodotti')) {
      return {
        paragraphs: [
          'Nel selettore file scegliere contemporaneamente tutti gli avvisi appartenenti allo stesso piano: unica soluzione e, se previste, tutte le rate. È possibile utilizzare la selezione multipla del dispositivo.',
          'Confermare la scelta dei file e attendere che il gestionale completi la lettura dei QR code e delle scadenze prima di intervenire sul piano.'
        ]
      }
    }
    if (lower.startsWith('usare nuovamente carica avvisi pagopa')) {
      return {
        paragraphs: [
          'Premere di nuovo il pulsante Carica avvisi pagoPA e selezionare insieme tutti i PDF del nuovo gruppo di avvisi.',
          'Non selezionare soltanto l’avviso modificato: il gestionale ricostruisce il piano dall’intero gruppo di avvisi selezionato.'
        ]
      }
    }
    if (lower.startsWith('confermare sostituisci avvisi')) {
      return {
        paragraphs: [
          'Nel pannello «Sostituire gli avvisi pagoPA» premere il pulsante Sostituisci avvisi.',
          'Il nuovo piano viene mostrato nella scheda Pagamento, ma diventa definitivo soltanto con il pulsante Salva.'
        ]
      }
    }
    if (lower.startsWith('controllare il nuovo piano ricostruito')) {
      return {
        paragraphs: [
          'Controllare, per l’unica soluzione e per ciascuna rata, i campi Importo dovuto, Scadenza, Codice avviso e IUV.',
          'Se qualcosa non corrisponde, premere il pulsante Annulla della lavorazione amministrativa, prima di salvare: viene ripristinato il piano precedente.'
        ]
      }
    }
  }

  if (chapter.startsWith('16. protocollo, notifica') && lower.startsWith('verificare che gli estremi di protocollo')) {
    return {
      paragraphs: [
        'Nella lavorazione amministrativa aprire la scheda Notifica e controllare, nella sezione Protocollo e notifica, i campi N. protocollo accertamento e Data protocollo accertamento, che sono in sola lettura.',
        'Se i campi sono vuoti, occorre prima caricare i documenti restituiti dal protocollo e salvarne gli estremi, come descritto nel Cap. 14.3.'
      ],
      figure: 'Figura – Notifica e dati di pagamento'
    }
  }

  if (chapter.startsWith('17. ricorso')) {
    if (lower.startsWith('verificare l’indicazione del termine')) {
      return {
        paragraphs: [
          'Nella scheda Ricorso controllare il termine indicato dal gestionale e l’eventuale segnalazione di presentazione oltre il termine.',
          'Se i dati non corrispondono alla documentazione acquisita, correggere la data o gli estremi prima del Salva.'
        ]
      }
    }
    if (lower.startsWith('registrare l’esito e gli estremi')) {
      return {
        paragraphs: [
          'Nella sezione Esito CdA scegliere nel menu a tendina Esito ricorso CdA la decisione adottata e compilare i campi Data esito CdA, Numero delibera CdA, Data delibera CdA ed Estremi atto/determina comunicata al Responsabile dell’istruttoria amministrativa.',
          'Se la decisione modifica l’importo o la scadenza, procedere come indicato al passaggio 3.'
        ]
      }
    }
    if (lower.startsWith('se l’esito ridetermina')) {
      return {
        paragraphs: [
          'Compilare i campi Importo rideterminato dal CdA e Scadenza pagamento rideterminato soltanto quando la decisione li modifica, e spiegare la rideterminazione nel campo Note pagamento rideterminato.',
          'I valori rideterminati sono utilizzati negli adempimenti successivi e generano, in prossimità della nuova scadenza, l’allarme «Scadenza rideterminata in scadenza» (Cap. 16.3).'
        ]
      }
    }
    if (lower.startsWith('registrare l’operatore/data')) {
      return {
        paragraphs: [
          'Compilare i campi Ricorso definito il e Ricorso definito da e premere il pulsante Salva della lavorazione amministrativa.',
          'Registrato l’esito del CdA, si procede alla definizione della pratica (paragrafo 17.4) oppure, se la decisione lo richiede, alla riapertura (paragrafo 17.3).'
        ]
      }
    }
    if (lower.startsWith('se la decisione richiede una nuova istruttoria')) {
      return {
        paragraphs: [
          'Quando l’esito del CdA richiede di riaprire l’istruttoria, non modificare i dati del ciclo già chiuso. Passare alla scheda Riapertura e registrare il provvedimento che dispone il nuovo ciclo.',
          'Dopo il Salva della riapertura il Responsabile dell’istruttoria amministrativa potrà aprire il pannello Gestisci istruttoria per avviare la nuova istruttoria amministrativa.'
        ]
      }
    }
    if (lower.startsWith('selezionare l’istruttore amministrativo per il nuovo ciclo')) {
      return {
        paragraphs: [
          'Nel pannello Avvia nuova istruttoria amministrativa scegliere l’Istruttore amministrativo che dovrà gestire il nuovo ciclo e controllare il nominativo nel riepilogo.',
          'Confermare l’azione: la pratica viene assegnata al destinatario scelto e torna nello stato che richiede una nuova presa in carico.'
        ]
      }
    }
    if (lower.startsWith('verificare che la pratica risulti da prendere in carico')) {
      return {
        paragraphs: [
          'Nell’Elenco pratiche la pratica passa nella scheda In attesa di altri e la colonna Trasmesso a riporta il nominativo dell’Istruttore amministrativo selezionato.',
          'Se l’elenco non risulta aggiornato, premere il pulsante Aggiorna elenco.'
        ]
      }
    }
    if (lower.startsWith('aprire definizione')) {
      return {
        paragraphs: [
          'Nella lavorazione amministrativa selezionare la scheda Definizione. La scheda raccoglie i dati dell’incasso e la modalità con cui la pratica viene conclusa.',
          'Compilare questi dati soltanto quando il procedimento è arrivato alla fase conclusiva corrispondente.'
        ]
      }
    }
    if (lower.startsWith('controllare lo stato di pagamento proposto')) {
      return {
        paragraphs: [
          'Dopo avere inserito l’incasso controllare lo stato di pagamento calcolato dal gestionale. Un importo almeno pari al totale dovuto produce Pagato; un importo positivo ma inferiore produce Parziale.',
          'Se viene segnalata un’eccedenza, verificare l’importo inserito prima di definire la pratica.'
        ]
      }
    }
    if (lower.startsWith('selezionare la modalità di definizione')) {
      return {
        paragraphs: [
          'Nella sezione Definizione pratica aprire il menu a tendina Esito definizione pratica e scegliere la voce che corrisponde all’esito effettivo del procedimento. Compilare quindi i campi Data definizione pratica e Pratica definita da.',
          'Se occorre spiegare la chiusura, compilare il campo Note definizione pratica.'
        ]
      }
    }
  }

  if (chapter.startsWith('18. nota spese')) {
    if (lower.startsWith('aprire la pratica tecnica e la sezione nota spese')) {
      return {
        paragraphs: [
          'Con la pratica selezionata e in carico, aprire la lavorazione tecnica con il pulsante con l’icona della matita dell’area Azioni e selezionare la scheda Nota spese dalla barra delle schede. La scheda elenca solo le violazioni per le quali è prevista una nota spese.',
          'Se l’elenco è vuoto, nessuna delle violazioni selezionate prevede la Nota spese.'
        ]
      }
    }
    if (lower.startsWith('selezionare la violazione')) {
      return {
        paragraphs: [
          'Nella scheda Nota spese selezionare la violazione alla quale attribuire i costi. Per l’Art. 30, quando richiesto, scegliere anche l’attrezzatura interessata.',
          'La violazione selezionata è quella alla quale verranno attribuite le voci scelte dal prezzario.'
        ]
      }
    }
    if (lower.startsWith('controllare il riepilogo per categoria')) {
      return {
        paragraphs: [
          'Nel riepilogo della Nota spese controllare gli importi per categoria, le spese generali e il totale, e verificare che voci e quantità corrispondano alle lavorazioni effettivamente necessarie.',
          'Se il totale non è corretto, correggere le quantità o le voci prima di salvare.'
        ]
      }
    }
    if (lower.startsWith('selezionare una voce e usare aggiungi')) {
      return {
        paragraphs: [
          'Selezionare la voce nel pannello Elenco voci e premere il pulsante Aggiungi: la voce viene inserita nel carrello.',
          'Una voce già presente nel carrello non può essere aggiunta una seconda volta.'
        ]
      }
    }
    if (lower.startsWith('controllare il numero delle voci aggiunte')) {
      return {
        paragraphs: [
          'Il carrello elenca, per ciascuna voce selezionata, il codice, la descrizione e il prezzo; il numero delle voci è riportato anche sul pulsante Conferma.',
          'Le voci non necessarie possono essere rimosse come descritto al passaggio 4.'
        ]
      }
    }
    if (lower.startsWith('per rimuovere una singola voce')) {
      return {
        paragraphs: [
          'Nel carrello premere il pulsante Rimuovi voce sulla riga della voce da togliere. Per togliere tutte le voci premere il pulsante Svuota elenco e, alla domanda «Svuotare l’elenco?», premere Sì, svuota.',
          'Il numero riportato sul pulsante Conferma si aggiorna di conseguenza.'
        ]
      }
    }
    if (lower.startsWith('usare conferma (#)')) {
      return {
        paragraphs: [
          'Quando il carrello contiene tutte e sole le voci necessarie, premere il pulsante Conferma: le voci vengono riportate nella Nota spese. Il pulsante è disattivato quando il carrello è vuoto.',
          'Per tornare alla Nota spese senza riportare le voci selezionate, premere il pulsante Annulla.'
        ]
      }
    }
  }

  if (chapter.startsWith('19. prezzari')) {
    if (lower.startsWith('controllare/compilare anno e descrizione')) {
      return {
        paragraphs: [
          'Controllare i campi Anno e Descrizione import, che il gestionale può proporre leggendo il file, e correggerli se necessario.',
          'L’anno identifica il prezzario: per ciascun tipo di prezzario può esistere una sola importazione per anno.'
        ]
      }
    }
    if (lower.startsWith('scegliere se attivare subito')) {
      return {
        paragraphs: [
          'Spuntare la casella Attiva subito dopo l’import se il nuovo prezzario deve diventare subito quello attivo.',
          'Se non viene attivato subito, potrà essere attivato in seguito con l’interruttore della colonna Azioni della tabella.'
        ]
      }
    }
    if (lower.startsWith('avviare l’importazione')) {
      return {
        paragraphs: [
          'Premere il pulsante Importa prezzario. Se esiste già un’importazione dello stesso tipo per lo stesso anno, il browser chiede «Esiste già un import … per l’anno …. Sostituirlo?».',
          'Confermare soltanto se si intende sostituire l’importazione esistente, i cui dati vengono eliminati, e attendere il completamento dell’importazione.'
        ]
      }
    }
    if (lower.startsWith('al termine controllare nella tabella')) {
      return {
        paragraphs: [
          'Nella tabella individuare la nuova riga e controllare le colonne Anno, Tipo, Descrizione, Stato, File, Articoli, Analisi e Importato il.',
          'Se il numero degli articoli o delle analisi non è quello atteso, non attivare il prezzario prima di avere verificato l’importazione.'
        ]
      }
    }
    if (lower.startsWith('usare il comando di attivazione')) {
      return {
        paragraphs: [
          'Sulla riga del prezzario, nella colonna Azioni, fare clic sull’interruttore dello stato. Il gestionale disattiva l’eventuale altra importazione attiva dello stesso tipo, perché per ciascun tipo può essere attiva una sola importazione.',
          'La colonna Stato della riga riporta lo stato aggiornato.'
        ]
      }
    }
    if (lower.startsWith('per eliminare un import')) {
      return {
        paragraphs: [
          'Esportare prima il prezzario completo. Disattivarlo, premere Elimina sulla stessa riga e confermare nella finestra di conferma.',
          'L’eliminazione riguarda tutte le voci e le analisi della tipologia e annualità, anche quelle elaborate nel GII.'
        ]
      }
    }
    if (lower.startsWith('indicare anno prezzario')) {
      return {
        paragraphs: [
          'Nel modulo del nuovo prezzo compilare Anno prezzario con l’anno cui deve appartenere la voce. Il valore concorre alla classificazione e alla costruzione del codice del nuovo prezzo.',
          'Selezionare quindi Famiglia, Capitolo e Sottocapitolo. Per una classificazione non ancora presente, utilizzare Nuovo capitolo o Nuovo sottocapitolo e indicarne la denominazione.'
        ]
      }
    }
    if (lower.startsWith('selezionare famiglia, capitolo e sottocapitolo')) {
      return {
        paragraphs: [
          'Aprire in sequenza Famiglia, Capitolo e Sottocapitolo e scegliere i valori del prezzario interno dell’annualità indicata. Se la classificazione non esiste, crearla tramite Nuovo capitolo o Nuovo sottocapitolo e indicarne la denominazione.',
          'Il Codice articolo viene generato automaticamente con il progressivo successivo al massimo già utilizzato nel sottocapitolo e resta in sola lettura.'
        ]
      }
    }
    if (lower.startsWith('compilare descrizione, unità di misura e prezzo unitario')) {
      return {
        paragraphs: [
          'Compilare Descrizione e Unità di misura e, per un prezzo ELEMENTARE, indicare il Prezzo unitario. Utilizzare il campo Note per eventuali informazioni integrative.',
          'Controllare i valori prima del Salva perché la voce potrà essere utilizzata come componente di altri prezzi.'
        ]
      }
    }
    if (lower.startsWith('lasciare attivo')) {
      return {
        paragraphs: [
          'Mantenere Attivo quando il nuovo prezzo deve essere disponibile subito nelle funzioni che lo utilizzano. Disattivare l’opzione soltanto se la voce deve essere conservata ma non ancora resa selezionabile.',
          'Lo stato può essere modificato in un secondo momento dalla sezione Gestione.'
        ]
      }
    }
    if (lower.startsWith('scegliere tipologia = analizzata')) {
      return {
        paragraphs: [
          'Nel nuovo prezzo aprire il menu a tendina Tipologia e scegliere ANALIZZATA. Con questa scelta il Prezzo unitario non viene inserito manualmente ma sarà calcolato dalle righe dell’analisi.',
          'Compilare quindi i dati dell’intestazione e salvarla prima di aggiungere le componenti.'
        ]
      }
    }
    if (lower.startsWith('compilare anno listino, gerarchia')) {
      return {
        paragraphs: [
          'Compilare Anno prezzario, classificazione gerarchica, Descrizione, Unità di misura e Note. Per un prezzo ANALIZZATO lasciare il prezzo unitario al calcolo automatico del gestionale.',
          'Salvare l’intestazione per rendere disponibili i comandi dell’analisi.'
        ]
      }
    }
    if (lower.startsWith('scegliere l’origine della componente')) {
      return {
        paragraphs: [
          'Nel pannello Nuova riga aprire il menu a tendina Origine e scegliere da quale archivio proviene la componente: REGIONALE oppure INTERNO.',
          'La scelta determina l’insieme di voci nel quale verrà eseguita la ricerca successiva.'
        ]
      }
    }
    if (lower.startsWith('inserire quantità maggiore di zero')) {
      return {
        paragraphs: [
          'Dopo avere selezionato la voce sorgente inserire una Quantità maggiore di zero e aggiungere eventuali Note. Salvare la riga.',
          'L’importo viene calcolato come Quantità × Prezzo unitario; controllarlo nella riga appena inserita.'
        ]
      }
    }
    if (lower.startsWith('ripetere per tutte le componenti')) {
      return {
        paragraphs: [
          'Aggiungere una riga per ciascuna componente. Nella tabella delle righe utilizzare i pulsanti Modifica riga ed Elimina riga e i pulsanti Sposta su e Sposta giù per cambiarne l’ordine.',
          'L’ordine è utile anche per rendere leggibile l’analisi quando viene consultata successivamente.'
        ]
      }
    }
    if (lower.startsWith('controllare il prezzo unitario complessivo')) {
      return {
        paragraphs: [
          'Dopo avere completato le righe, controllare il Prezzo unitario (€) mostrato nella testata del nuovo prezzo: corrisponde alla somma degli importi delle righe di analisi.',
          'Se il totale non è corretto, verificare quantità e componenti prima di considerare conclusa l’analisi.'
        ]
      }
    }
    if (lower.startsWith('modificare descrizione, unità di misura')) {
      return {
        paragraphs: [
          'Sulla riga del nuovo prezzo premere il pulsante Modifica Nuovo Prezzo: si apre il pannello Modifica testata Nuovo Prezzo, nel quale modificare Descrizione, UM, Attivo e Note e, per i prezzi ELEMENTARI, il Prezzo (€).',
          'Per i prezzi ANALIZZATI il prezzo resta calcolato dalle righe dell’analisi: intervenire sulle componenti se deve cambiare il valore complessivo.'
        ]
      }
    }
    if (lower.startsWith('per eliminare la voce usare elimina')) {
      return {
        paragraphs: [
          'Sulla riga del nuovo prezzo premere il pulsante Elimina voce e confermare. Se il nuovo prezzo è già utilizzato come componente di un’altra analisi, il gestionale non consente l’eliminazione.',
          'In caso di blocco valutare la disattivazione della voce invece dell’eliminazione.'
        ]
      }
    }
    if (lower.startsWith('usare nuovo per creare un parametro')) {
      return {
        paragraphs: [
          'Premere il pulsante Nuovo parametro per inserire un nuovo parametro, oppure il pulsante Modifica parametro sulla riga di un parametro esistente: si apre il modulo del parametro.',
          'Il modulo mostra i campi previsti per l’archivio scelto. Un parametro non più necessario può essere eliminato con il pulsante Elimina parametro della relativa riga.'
        ]
      }
    }
    if (lower.startsWith('compilare descrizione, anno di riferimento')) {
      return {
        paragraphs: [
          'Nel modulo compilare Descrizione parametro, Anno e il valore previsto dall’archivio, numerico oppure nel campo Valore testo; impostare Attivo, il periodo di validità nei campi Valido da e Valido a e, se utile, le Note.',
          'Controllare soprattutto sovrapposizioni o date incoerenti quando il parametro ha un periodo di validità.'
        ]
      }
    }
    if (lower.startsWith('per i prezzi delle attrezzature')) {
      return {
        paragraphs: [
          'Nell’archivio Prezzi delle attrezzature scegliere nel menu a tendina Tipo di attrezzatura l’attrezzatura (ad esempio Tessera elettronica, Paratoia, Sifone o Curva di derivazione) e compilare il campo Valore unitario (€).',
          'Il valore viene utilizzato per i risarcimenti previsti per l’art. 30.'
        ]
      }
    }
    if (lower.startsWith('aprire consultazione prezzari')) {
      return {
        paragraphs: [
          'Aprire la vista Prezzari e selezionare la sezione Consultazione. La vista consente di esaminare le sorgenti disponibili senza modificarle.',
          'La sezione è divisa in tre pannelli: a sinistra Navigazione livelli, al centro Elenco voci e a destra Dettaglio voce.'
        ]
      }
    }
    if (lower.startsWith('selezionare famiglia/capitolo')) {
      return {
        paragraphs: [
          'Nel pannello Navigazione livelli scegliere nel menu a tendina la modalità di visualizzazione, Struttura capitoli, Super capitoli, Capitoli oppure Sub capitoli, e fare clic sul livello desiderato: l’Elenco voci mostra soltanto le voci di quel livello.',
          'Per tornare all’elenco completo premere Tutte le voci, oppure il pulsante Reimposta navigazione livelli.'
        ]
      }
    }
    if (lower.startsWith('selezionare una voce per aprirne il dettaglio')) {
      return {
        paragraphs: [
          'Fare clic sulla voce nell’Elenco voci: il pannello Dettaglio voce, a destra, ne mostra il prezzario, il codice, la descrizione completa, l’unità di misura e il prezzo.',
          'Se la voce ha un’analisi, il Dettaglio voce ne riporta anche le componenti, con quantità e importi.'
        ]
      }
    }
  }

  if (chapter.startsWith('20. mappa')) {
    if (lower.startsWith('restringere progressivamente')) {
      return {
        paragraphs: [
          'Dopo il Comune aprire il menu a tendina Sezione, poi il menu Foglio e infine il menu Mappale. Ogni elenco viene filtrato in base alle scelte già effettuate, quindi procedere nell’ordine proposto dal pannello.',
          'Non è necessario compilare tutti i livelli se il risultato desiderato è già individuabile con un criterio più generale.'
        ]
      }
    }
    if (lower.startsWith('consultare i risultati e la geometria')) {
      return {
        paragraphs: [
          'Dopo Cerca utilizzare l’elenco dei risultati per individuare la particella e osservare sulla mappa la geometria evidenziata.',
          'Per eseguire una nuova ricerca, premere il pulsante Annulla, accanto a Cerca: i criteri impostati vengono cancellati.'
        ],
        figure: 'Figura – Mappa del gestionale'
      }
    }
    if (lower.startsWith('impostare uno o più criteri tra stato')) {
      return {
        paragraphs: [
          'Nella sezione Opere CBSM utilizzare uno o più filtri tra Stato, Tipo e Nome. Le scelte disponibili possono restringersi in base ai criteri già impostati.',
          'Premere il pulsante Cerca e utilizzare risultati ed evidenziazione cartografica per individuare l’opera.'
        ]
      }
    }
    if (lower.startsWith('impostare almeno un criterio tra articolo') || lower.startsWith('impostare i criteri desiderati tra articolo')) {
      return {
        paragraphs: [
          'Nella sezione Infrazioni compilare i criteri che interessano: Articolo violato, Tipo pratica, Numero pratica, Anno, Nominativo / Ragione sociale oppure CF / P. IVA.',
          'I criteri possono essere combinati per restringere la ricerca. Numero pratica e Anno si attivano dopo avere scelto il Tipo pratica. Lasciando Tipo pratica su Tutti senza altri criteri vengono cercate tutte le pratiche visibili al proprio profilo.'
        ]
      }
    }
    if (lower.startsWith('se si utilizza numero pratica') || lower.startsWith('per cercare una pratica per numero')) {
      return {
        paragraphs: [
          'Aprire il menu a tendina Tipo pratica e scegliere il riferimento che si sta cercando: Rilevazione, Rapporto tecnico oppure Atto di accertamento. Inserire poi nel campo Numero pratica il solo numero, senza lettere né anno: ad esempio 25 per il rapporto tecnico R-25/2026.',
          'La ricerca per numero è esatta. Se lo stesso numero esiste in anni diversi, indicare anche l’Anno per individuare la pratica.'
        ]
      }
    }
    if (lower.startsWith('consultare il conteggio e le pratiche visualizzate') || lower.startsWith('leggere il messaggio sotto i campi')) {
      return {
        paragraphs: [
          'Dopo la ricerca leggere il messaggio sotto i campi. Indica quante pratiche sono state trovate; se alcune non compaiono in mappa, spiega che le loro violazioni non prevedono la geolocalizzazione. Se il messaggio indica che sono visualizzate soltanto le prime pratiche, aggiungere uno o più criteri per restringere il risultato.',
          'Selezionare il risultato di interesse per localizzarlo sulla mappa.'
        ]
      }
    }
    if (lower.startsWith('azzerare la ricerca')) {
      return {
        paragraphs: [
          'Premere il pulsante Annulla, accanto a Cerca, per cancellare i criteri della ricerca precedente: la nuova ricerca non viene così limitata da valori rimasti impostati.',
          'Impostare quindi i nuovi criteri e avviare nuovamente la ricerca con il pulsante Cerca.'
        ]
      }
    }
  }

  if (chapter.startsWith('21. dashboard')) {
    if (lower.startsWith('cliccare i filtri interattivi')) {
      return {
        paragraphs: [
          'Nella sezione Statistiche selezionare una voce nei riquadri Settori o Infrazione per applicarla come filtro. Gli altri indicatori della pagina vengono ricalcolati in base alla selezione.',
          'Utilizzare il pulsante Azzera filtri per rimuovere tutte le selezioni interattive e tornare al quadro completo.'
        ],
        figure: 'Figura – Dashboard statistiche'
      }
    }
    if (lower.startsWith('usare aggiorna quando')) {
      return {
        paragraphs: [
          'Utilizzare il pulsante Aggiorna nella Dashboard quando sono state appena eseguite lavorazioni che possono avere modificato conteggi o stati delle pratiche.',
          'Il comando ricarica i dati mantenendo la vista corrente; non modifica le pratiche.'
        ]
      }
    }
    if (lower.startsWith('per situazione scegliere')) {
      return {
        paragraphs: [
          'Nel filtro Situazione del Report scegliere il tipo di insieme da analizzare: In attesa mia, In attesa di altri, Ferme oppure Fase sanzionatoria.',
          'Il filtro può essere combinato con Area, Settore, date, Fase procedimentale e Competenza attuale.'
        ]
      }
    }
    if (lower.startsWith('consultare la sintesi procedimentale')) {
      return {
        paragraphs: [
          'Dopo avere impostato i filtri leggere la tabella Sintesi procedimentale. Ogni riga corrisponde a una pratica e mostra i principali riferimenti, la fase, la competenza attuale, l’ultimo aggiornamento e i giorni di fermo.',
          'Utilizzare le intestazioni delle colonne per ordinare la tabella quando serve confrontare date, numerazioni o tempi di fermo.'
        ]
      }
    }
    if (lower.startsWith('usare pulisci filtri')) {
      return {
        paragraphs: [
          'Premere il pulsante Pulisci filtri, con l’icona dell’imbuto barrato a destra della fascia dei filtri del Report, per rimuovere tutti i criteri impostati.',
          'La tabella torna così all’insieme completo delle pratiche visibili al ruolo corrente.'
        ]
      }
    }
  }

  if (chapter.startsWith('22. rubrica')) {
    if (lower.startsWith('scegliere tipo: persona fisica')) {
      return {
        paragraphs: [
          'Nel modulo Aggiungi destinatario aprire il menu a tendina Tipo. Scegliere Persona fisica per compilare Nome e Cognome oppure Altro per utilizzare il campo Denominazione.',
          'Compilare quindi i campi E-mail e Utilizzo prima di utilizzare il comando Salva.'
        ]
      }
    }
    if (lower.startsWith('quando il sistema rileva un omonimo')) {
      return {
        paragraphs: [
          'Se compare l’avviso di omonimia, confrontare i dati del nominativo già presente con quelli che si stanno inserendo. Se è la stessa persona, premere il pulsante Riutilizza nominativo; se è una persona diversa, premere il pulsante Crea nuovo nominativo.',
          'Quando richiesto utilizzare la Data di nascita per distinguere correttamente i due nominativi.'
        ]
      }
    }
    if (lower.startsWith('selezionare il titolo e compilare nome e cognome')) {
      return {
        paragraphs: [
          'Nel modulo del firmatario scegliere il Titolo e compilare Nome e Cognome esattamente come devono essere riconosciuti nel certificato di firma.',
          'Se esistono omonimi utilizzare anche la Data di nascita per distinguere il soggetto.'
        ]
      }
    }
    if (lower.startsWith('gestire la data di nascita')) {
      return {
        paragraphs: [
          'Compilare la Data di nascita quando è necessaria a distinguere due firmatari con lo stesso nome e cognome. Lasciarla vuota quando non serve al riconoscimento.',
          'Salvare quindi il firmatario e verificare che compaia nell’elenco dei firmatari.'
        ]
      }
    }
    if (lower.startsWith('in alternativa espandere/collassare')) {
      return {
        paragraphs: [
          'Nel pannello Indice regolamento utilizzare le frecce delle sezioni per espanderle o richiuderle. Selezionare il titolo dell’articolo desiderato per aprirne il testo nel pannello di destra.',
          'I pulsanti Argomento e Numero, nell’intestazione dell’indice, consentono di passare dagli articoli raggruppati per argomento all’elenco degli articoli in ordine di numero.',
          'Questa modalità è utile quando si conosce la collocazione dell’articolo ma non si vuole utilizzare la ricerca testuale.'
        ],
        figure: 'Figura – Consultazione del Regolamento irriguo'
      }
    }
    if (lower.startsWith('leggere il testo articolo')) {
      return {
        paragraphs: [
          'Il pannello di destra mostra il testo dell’articolo selezionato. Scorrere il contenuto e utilizzare gli eventuali riferimenti ad altri articoli come collegamenti per la navigazione interna.',
          'Per tornare all’articolo precedente utilizzare la navigazione dedicata oppure l’indice a sinistra.'
        ]
      }
    }
    if (lower.startsWith('usare articolo precedente')) {
      return {
        paragraphs: [
          'Utilizzare i comandi Articolo precedente e Articolo successivo nel pannello di lettura per spostarsi lungo la sequenza del Regolamento senza tornare ogni volta all’indice.',
          'Il titolo e il testo visualizzati vengono aggiornati con quelli dell’articolo selezionato.'
        ]
      }
    }
    if (lower.startsWith('usare reimposta indice')) {
      return {
        paragraphs: [
          'Dopo una ricerca o una navigazione filtrata utilizzare i comandi Pulisci ricerca o Reimposta indice per ripristinare tutte le sezioni e gli articoli.',
          'Il comando non modifica il Regolamento: agisce soltanto sulla vista corrente.'
        ]
      }
    }
    if (lower.startsWith('se disponibile, usare apri il testo integrale')) {
      return {
        paragraphs: [
          'Utilizzare il comando Apri il testo integrale (PDF) quando serve consultare il documento completo nella sua versione unitaria.',
          'La consultazione PDF è complementare alla navigazione per articoli e non modifica la selezione corrente nel gestionale.'
        ]
      }
    }
  }

  if (chapter.startsWith('23. gestione utenti')) {
    if (lower.startsWith('controllare i dati identificativi proposti')) {
      return {
        paragraphs: [
          'Dopo avere selezionato il membro ArcGIS Online controllare Nome, Cognome, nome utente ed e-mail proposti nel modulo. Questi dati identificano la persona cui verrà associata l’assegnazione gestionale.',
          'Se i dati dell’account non sono corretti, correggerli prima nella relativa gestione di ArcGIS Online invece di creare un utente duplicato.'
        ]
      }
    }
    if (lower.startsWith('compilare area e settore')) {
      return {
        paragraphs: [
          'Dopo la scelta del Ruolo compilare soltanto i campi organizzativi che il modulo rende disponibili. Area e Settore possono cambiare in base al ruolo e alcune combinazioni vengono impostate automaticamente.',
          'Controllare l’ambito completo prima del Salva perché determina visibilità e competenze dell’assegnazione.'
        ]
      }
    }
    if (lower.startsWith('controllare il gruppo calcolato')) {
      return {
        paragraphs: [
          'Nel riepilogo dell’assegnazione controllare il Gruppo proposto dal gestionale. Il gruppo deriva dal ruolo e dall’ambito selezionati e, quando previsto, sarà utilizzato anche per aggiornare l’appartenenza dell’utente in ArcGIS Online.',
          'Se il gruppo non è quello atteso, ricontrollare ruolo, Area e Settore prima di salvare.'
        ]
      }
    }
    if (lower.startsWith('verificare il messaggio utente aggiunto')) {
      return {
        paragraphs: [
          'Dopo il Salva attendere il messaggio Utente aggiunto e controllare che la nuova assegnazione compaia nell’elenco Gestione utenti.',
          'Se il ruolo prevede un gruppo ArcGIS Online, verificare anche che l’operazione non abbia restituito errori di aggiornamento dell’appartenenza.'
        ]
      }
    }
    if (lower.startsWith('selezionare la riga e usare modifica utente')) {
      return {
        paragraphs: [
          'Nell’elenco Gestione utenti fare clic sulla riga dell’assegnazione da modificare e utilizzare il comando Modifica utente; in alternativa fare doppio clic direttamente sulla riga.',
          'Il pannello si apre sull’assegnazione selezionata e consente di intervenire sui dati che il ruolo rende modificabili.'
        ]
      }
    }
    if (lower.startsWith('cambiare l’assegnazione consentita')) {
      return {
        paragraphs: [
          'Nel pannello Modifica utente cambiare i valori dell’assegnazione che devono essere aggiornati e controllare il nuovo riepilogo del gruppo calcolato.',
          'Utilizzare il pulsante Aggiorna per registrare la modifica; l’operazione può aggiornare anche l’appartenenza ai gruppi collegati quando necessario.'
        ]
      }
    }
    if (lower.startsWith('confermare la sincronizzazione')) {
      return {
        paragraphs: [
          'Nel confronto mostrato da Sincronizza controllare voce per voce i valori correnti e quelli provenienti da ArcGIS Online. Confermare soltanto se le differenze corrispondono alle modifiche realmente effettuate sull’account.',
          'La conferma aggiorna tutte le assegnazioni del medesimo utente con i nuovi dati identificativi.'
        ]
      }
    }
    if (lower.startsWith('scegliere il nuovo ruolo e il relativo ambito')) {
      return {
        paragraphs: [
          'Nel pannello Nuova assegnazione aprire il menu a tendina Ruolo e scegliere il nuovo incarico. Compilare quindi Area e Settore secondo i campi resi disponibili per quel ruolo.',
          'Controllare che la nuova combinazione sia diversa dalle assegnazioni già presenti per lo stesso utente.'
        ]
      }
    }
    if (lower.startsWith('compilare i dati della nuova assegnazione')) {
      return {
        paragraphs: [
          'Completare i campi organizzativi richiesti e controllare il Gruppo calcolato. I dati identificativi della persona restano quelli dell’utente già selezionato.',
          'Salvare la nuova assegnazione e verificare che compaia come riga aggiuntiva nell’elenco.'
        ]
      }
    }
    if (lower.startsWith('leggere il messaggio di conferma e scegliere elimina')) {
      return {
        paragraphs: [
          'Nel pannello di conferma controllare il nominativo, il ruolo e l’ambito dell’assegnazione che si sta rimuovendo. Utilizzare il comando Elimina soltanto dopo avere verificato che sia la riga corretta.',
          'L’operazione riguarda l’assegnazione gestionale selezionata e non cancella l’account ArcGIS Online della persona.'
        ]
      }
    }
  }

  if (chapter.startsWith('24. allegati')) {
    if (lower.startsWith('aprire la scheda allegati')) {
      return {
        paragraphs: [
          'Nella lavorazione tecnica o amministrativa selezionare la scheda Allegati dalla barra delle schede. Nella fase amministrativa la scheda distingue gli allegati tecnici da quelli amministrativi.',
          'I pulsanti della scheda sono attivi soltanto per le operazioni consentite al proprio ruolo nella fase corrente.'
        ]
      }
    }
    if (lower.startsWith('continuare le altre modifiche')) {
      return {
        paragraphs: [
          'Dopo avere predisposto le operazioni sugli allegati è possibile continuare a lavorare nelle altre schede della stessa pratica. Prima di uscire dalla lavorazione verificare però se le modifiche correnti richiedono ancora Salva.',
          'Nella lavorazione tecnica aggiunte, sostituzioni, eliminazioni e rotazioni diventano definitive con il Salva complessivo.'
        ]
      }
    }
    if (lower.startsWith('verificare il nuovo elenco degli allegati')) {
      return {
        paragraphs: [
          'Tornare ad Allegati e controllare che l’elenco mostri i documenti attesi dopo l’operazione. Aprire il file interessato se serve un controllo finale.',
          'Per verificare che la variazione sia stata registrata, aprire il Dettaglio pratica, selezionare la scheda Iter e cercare il passaggio relativo alla modifica degli allegati.'
        ]
      }
    }
    if (lower.startsWith('leggere avviato da e trasmesso a')) {
      return {
        paragraphs: [
          'Nel blocco dell’Iter interessato leggere Avviato da per capire chi ha aperto il passaggio e Trasmesso a per individuare il destinatario successivo.',
          'Utilizzare queste informazioni insieme a data, stato e motivazione per ricostruire il trasferimento di responsabilità tra i ruoli.'
        ]
      }
    }
    if (lower.startsWith('controllare le modifiche agli allegati')) {
      return {
        paragraphs: [
          'Nel blocco dell’Iter cercare la sezione dedicata alle variazioni degli allegati. Sono riportate le operazioni registrate, come aggiunta, sostituzione o eliminazione, con il riferimento al documento interessato.',
          'Confrontare queste informazioni con l’elenco attuale degli Allegati quando serve ricostruire l’evoluzione del fascicolo.'
        ]
      }
    }
    if (lower.startsWith('se il ciclo è un rimando')) {
      return {
        paragraphs: [
          'Nel blocco che contiene il rimando leggere la motivazione e identificare il ruolo che ha chiesto l’integrazione. Proseguire quindi negli eventi successivi cercando Esito integrazione trasmesso.',
          'Seguire la sequenza fino al ritorno dell’esito al ruolo richiedente: è in quel punto che riprende la normale verifica, validazione o approvazione.'
        ]
      }
    }
  }

  if (lower.includes('prendi in carico') || lower.startsWith('prendere in carico')) {
    return {
      paragraphs: [
        'Nell’Elenco pratiche selezionare la scheda In attesa mia e fare clic sulla riga della pratica, che nella colonna Il mio stato riporta il valore Da prendere in carico. Premere il pulsante Prendi in carico nell’area Azioni, in basso, e nel pannello che si apre premere il pulsante Conferma.',
        'Dopo la conferma, nella colonna Il mio stato la pratica riporta il valore In carico e, nell’area Azioni, al posto del pulsante Prendi in carico compare il pulsante Gestisci istruttoria.'
      ]
    }
  }

  if (lower.includes('gestisci istruttoria')) {
    return {
      paragraphs: [
        'Con la pratica selezionata e, quando richiesto, già presa in carico, utilizzare il comando Gestisci istruttoria nell’area Azioni. Si apre il pannello con gli esiti disponibili per il ruolo e per la fase corrente.',
        'Se l’azione prevede una motivazione, un destinatario o altri dati obbligatori, completarli nel pannello prima di confermare. La conferma registra il passaggio nell’Iter e aggiorna il destinatario della pratica.'
      ]
    }
  }

  if (lower.startsWith('aprire l’allarme') || lower.startsWith('aprire la campanella') || lower.includes('allarme “')) {
    return {
      paragraphs: [
        'Aprire la campanella nell’intestazione del gestionale e individuare la voce riferita alla pratica. Utilizzare il comando Apri pratica per aprire l’Elenco pratiche e selezionare automaticamente la pratica interessata.'
      ]
    }
  }

  if (lower.startsWith('aprire ') && includesAny(lower, ['dalla home', 'dal menu', 'dal navigatore', 'prezzari', 'report', 'rubrica', 'gestione utenti', 'regolamento irriguo', 'dashboard', 'mappa'])) {
    const m = text.match(/^Aprire\s+([^.;]+)/i)
    const view = m ? m[1].replace(/\s+dalla Home.*$/i, '').replace(/\s+dal menu.*$/i, '') : 'la vista indicata'
    return {
      paragraphs: [
        `Dalla Home selezionare la card ${view}; se ci si trova già in un’altra vista, utilizzare la corrispondente voce del menu laterale.`
      ]
    }
  }

  if (lower.startsWith('aprire ') && (lower.includes('dettaglio') || lower.includes('iter'))) {
    return {
      paragraphs: [
        'Selezionare prima la pratica nell’Elenco pratiche. Nel pannello Dettaglio pratica selezionata, sulla destra, scegliere la scheda indicata nel passaggio.',
        'Il Dettaglio serve alla consultazione: se occorre modificare dati, utilizzare invece la funzione di lavorazione disponibile nell’area Azioni.'
      ]
    }
  }

  if (lower.includes('premere salva') || lower.startsWith('salvare') || lower.startsWith('usare salva')) {
    return {
      paragraphs: [
        'Utilizzare il pulsante Salva nella vista di lavorazione dopo avere completato le modifiche. Se il gestionale rileva dati obbligatori mancanti o valori non coerenti, correggere quanto segnalato e ripetere il salvataggio.',
        'Dopo il salvataggio controllare che non restino modifiche pendenti prima di eseguire una successiva azione di trasmissione, validazione o approvazione.'
      ]
    }
  }

  if (lower.startsWith('caricare ') || lower.includes('carica pdf') || lower.includes('caricare il pdf')) {
    return {
      paragraphs: [
        'Utilizzare il comando di caricamento presente nella sezione indicata e selezionare il file dal dispositivo. Prima di confermare verificare che il documento scelto sia quello corretto e, quando previsto, nel formato richiesto.',
        'Dopo il caricamento controllare che il nome del file compaia nella sezione e che lo stato del documento sia aggiornato.'
      ]
    }
  }

  if (lower.startsWith('usare cerca') || lower.startsWith('cercare ') || lower.startsWith('cercare/')) {
    return {
      paragraphs: [
        'Compilare uno o più criteri disponibili nella vista e avviare la ricerca con Cerca. I criteri possono essere combinati quando la funzione lo consente.',
        'Prima di una nuova ricerca, azzerare i criteri precedenti se non devono essere mantenuti.'
      ]
    }
  }

  if (lower.startsWith('ordinare ')) {
    return {
      paragraphs: [
        'Fare clic sull’intestazione della colonna che si vuole utilizzare come criterio di ordinamento. Il simbolo accanto al titolo indica la direzione applicata.',
        'Quando la vista consente l’ordinamento multiplo, ulteriori colonne possono essere aggiunte come criteri successivi; utilizzare il comando di ripristino per tornare all’ordinamento iniziale.'
      ]
    }
  }

  if (lower.startsWith('selezionare ') || lower.startsWith('scegliere ') || lower.startsWith('impostare ')) {
    return {
      paragraphs: [
        'Utilizzare il campo, la scheda o la voce indicata nel passaggio. Se si tratta di un elenco a scelta, aprirlo e selezionare il valore corrispondente alla pratica o all’attività da svolgere.',
        'Le scelte disponibili possono dipendere dal ruolo, dallo stato della pratica o da valori già selezionati in altri campi.'
      ]
    }
  }

  if (lower.startsWith('compilare ') || lower.startsWith('inserire ') || lower.startsWith('indicare ')) {
    return {
      paragraphs: [
        'Aprire la sezione indicata e compilare i campi richiesti. I campi obbligatori devono essere completati prima del salvataggio o della conferma dell’azione.',
        'Quando una scelta attiva ulteriori campi, completarli prima di proseguire e controllare il riepilogo mostrato nella stessa sezione.'
      ]
    }
  }

  if (lower.startsWith('controllare ') || lower.startsWith('verificare ') || lower.startsWith('consultare ') || lower.startsWith('leggere ')) {
    const figure = includesAny(section, ['violazione', 'istruttoria tecnica']) && lower.includes('violaz')
      ? 'Figura – Violazione nella lavorazione tecnica'
      : undefined
    return {
      paragraphs: [
        'Aprire la sezione indicata e confrontare le informazioni visualizzate con quanto già acquisito nella pratica e nei documenti presenti nel fascicolo.',
        'Se viene rilevata un’incongruenza, utilizzare la funzione di lavorazione prevista per il proprio ruolo oppure, quando non è possibile intervenire direttamente, l’azione di integrazione prevista dalla fase corrente.'
      ],
      figure
    }
  }

  if (lower.startsWith('confermare') || lower.includes(' e confermare') || lower.startsWith('per l’esito positivo')) {
    return {
      paragraphs: [
        'Prima della conferma rileggere l’esito selezionato, il destinatario e l’eventuale motivazione. Utilizzare il pulsante di conferma soltanto quando i dati del pannello sono completi.',
        'La conferma registra l’evento nell’Iter e determina il passaggio della pratica alla fase o al ruolo indicato.'
      ]
    }
  }

  if (lower.startsWith('tornare alle azioni') || lower.startsWith('tornare a gestisci')) {
    return {
      paragraphs: [
        'Chiudere o lasciare la sezione di lavorazione dopo avere salvato le modifiche e tornare all’Elenco pratiche. Con la pratica ancora selezionata, utilizzare l’area Azioni nella parte inferiore per eseguire il passaggio successivo.',
        'Se il comando non è disponibile, verificare che la pratica sia nello stato corretto e che non vi siano modifiche ancora da salvare.'
      ]
    }
  }

  if (lower.startsWith('convertire ') || lower.includes('fuori dal gestionale')) {
    return {
      paragraphs: [
        'Scaricare o aprire il documento generato, completarlo con l’applicazione abitualmente utilizzata per i documenti d’ufficio e produrre il PDF richiesto.',
        'Rientrare quindi nel gestionale e utilizzare il comando di caricamento previsto nella stessa fase.'
      ]
    }
  }

  if (lower.startsWith('aprire la lavorazione')) {
    return {
      paragraphs: [
        'Con la pratica selezionata e, quando previsto, già presa in carico, utilizzare nell’area Azioni il comando che apre la lavorazione disponibile per il proprio ruolo.',
        'All’interno della lavorazione intervenire soltanto sulle sezioni e sui campi abilitati nella fase corrente; salvare le modifiche prima di tornare alle Azioni.'
      ]
    }
  }

  if (lower.startsWith('aprire la pratica')) {
    return {
      paragraphs: [
        'Aprire l’Elenco pratiche, individuare la riga interessata e selezionarla. Il pannello Dettaglio pratica selezionata e l’area Azioni vengono aggiornati sulla pratica scelta.',
        'Se la procedura richiede una lavorazione, utilizzare il comando disponibile nell’area Azioni e procedere con la presa in carico quando prevista.'
      ]
    }
  }

  if (lower.startsWith('aprire la scheda ')) {
    return {
      paragraphs: [
        'Con la pratica già aperta in lavorazione, utilizzare la barra delle schede nella parte superiore e selezionare quella indicata nel passaggio.',
        'La scheda mostra i dati e i comandi pertinenti alla fase corrente; eventuali campi non modificabili restano in sola lettura.'
      ]
    }
  }

  if (lower.startsWith('aprire le azioni')) {
    return {
      paragraphs: [
        'Nell’Elenco pratiche selezionare la pratica interessata. L’area Azioni si trova sotto l’elenco e mostra i comandi disponibili per il ruolo e per lo stato corrente della pratica.',
        'Se il comando indicato non è disponibile, verificare che la pratica sia stata presa in carico quando richiesto.'
      ]
    }
  }

  if (lower.startsWith('usare ')) {
    return {
      paragraphs: [
        'Individuare nella sezione corrente il comando indicato nel passaggio e selezionarlo. Se il comando apre un pannello di conferma, completare gli eventuali dati richiesti prima di proseguire.',
        'Dopo l’operazione controllare il messaggio mostrato dal gestionale e l’eventuale aggiornamento dello stato o dei dati della pratica.'
      ]
    }
  }

  if (lower.startsWith('registrare ') || lower.startsWith('completare ')) {
    return {
      paragraphs: [
        'Compilare nella sezione indicata tutti i campi pertinenti e verificare quelli obbligatori prima del salvataggio.',
        'Dopo avere registrato i dati, controllare che il riepilogo della sezione riporti i valori inseriti.'
      ]
    }
  }

  if (lower.startsWith('aggiungere ') || lower.startsWith('modificare ') || lower.startsWith('cambiare ')) {
    return {
      paragraphs: [
        'Utilizzare il comando di modifica previsto nella sezione indicata, intervenire soltanto sui dati necessari e confermare o salvare secondo quanto richiesto dalla vista.',
        'Prima di uscire dalla sezione verificare che il dato aggiornato sia riportato nel riepilogo.'
      ]
    }
  }

  if (lower.startsWith('entrare ') || lower.startsWith('proseguire ') || lower.startsWith('continuare ')) {
    return {
      paragraphs: [
        'Proseguire nella stessa pratica utilizzando la funzione o la scheda indicata nel passaggio. Se sono state effettuate modifiche, salvarle prima di cambiare fase o avviare una trasmissione.',
        'Le operazioni disponibili restano legate al ruolo e allo stato corrente della pratica.'
      ]
    }
  }

  if (lower.startsWith('eseguire ')) {
    return {
      paragraphs: [
        'Eseguire l’attività indicata con lo strumento previsto dall’Ente. Quando il passaggio avviene fuori dal gestionale, completarlo prima di rientrare nella pratica e acquisire i documenti o gli estremi richiesti dalla fase successiva.'
      ]
    }
  }

  if (lower.startsWith('avviare ')) {
    return {
      paragraphs: [
        'Utilizzare il comando previsto nella sezione corrente per avviare l’operazione. Se compare una richiesta di conferma, verificare con attenzione l’effetto indicato prima di procedere.',
        'Al termine controllare l’esito mostrato dal gestionale e i dati aggiornati nella stessa vista.'
      ]
    }
  }

  if (lower.startsWith('nella sezione ')) {
    return {
      paragraphs: [
        'Raggiungere la sezione indicata nella pratica e compilare i campi richiamati dal passaggio. Prima di salvare, verificare di aver compilato tutti i campi richiesti.',
        'Controllare gli eventuali messaggi di validazione prima di proseguire.'
      ]
    }
  }

  if (lower.startsWith('restringere ') || lower.startsWith('azzerare ') || lower.startsWith('cliccare ')) {
    return {
      paragraphs: [
        'Utilizzare i filtri o i controlli indicati nella vista corrente. Le selezioni aggiornano l’insieme visualizzato e possono essere combinate quando previsto.',
        'Per tornare alla situazione iniziale utilizzare il comando di azzeramento o pulizia disponibile nella stessa vista.'
      ]
    }
  }

  if (lower.startsWith('gestire ')) {
    return {
      paragraphs: [
        'Utilizzare i campi e i comandi disponibili nella sezione indicata per completare l’operazione. Se sono previste più alternative, scegliere quella coerente con la situazione effettiva della pratica.',
        'Salvare o confermare le modifiche prima di passare alla fase successiva.'
      ]
    }
  }

  if (lower.startsWith('sulla riga ')) {
    return {
      paragraphs: [
        'Individuare la riga interessata nell’elenco e utilizzare il comando indicato associato a quella riga. Il gestionale apre quindi la funzione specifica riferita all’elemento selezionato.'
      ]
    }
  }

  if (lower.startsWith('individuare ')) {
    return {
      paragraphs: [
        'Utilizzare le informazioni visualizzate nella sezione per riconoscere l’elemento indicato nel passaggio. Quando sono presenti più cicli o elementi, confrontare ruolo, data e stato per individuare quello corretto.'
      ]
    }
  }

  if (lower.startsWith('in caso ')) {
    return {
      paragraphs: [
        'Applicare questo passaggio soltanto quando ricorre l’esito o la condizione indicata. Completare gli eventuali dati richiesti dal pannello e confermare l’azione.',
        'Dopo la conferma verificare lo stato della pratica e il destinatario del passaggio successivo.'
      ]
    }
  }

  if (lower.startsWith('al ritorno') || lower.startsWith('al rientro') || lower.startsWith('al termine')) {
    return {
      paragraphs: [
        'Rientrare nella stessa pratica e proseguire dalla sezione indicata. Acquisire o completare i dati prodotti nel passaggio precedente e verificare che il gestionale li riconosca correttamente.',
        'Prima di avanzare controllare il riepilogo della sezione e salvare quando previsto.'
      ]
    }
  }

  if (lower.startsWith('aprire il word')) {
    return {
      paragraphs: [
        'Aprire il documento Word generato dal gestionale con l’applicazione utilizzata per i documenti d’ufficio, completarlo dove previsto e produrre il PDF.',
        'Rientrare quindi nella pratica e utilizzare il comando di caricamento indicato nello stesso passaggio.'
      ]
    }
  }

  if (lower.startsWith('aprire definizione')) {
    return {
      paragraphs: [
        'Nella lavorazione amministrativa selezionare la scheda Definizione nella barra superiore. La sezione raccoglie i dati conclusivi della pratica e l’eventuale incasso.',
        'Compilare soltanto quando il procedimento è arrivato alla fase di definizione prevista.'
      ]
    }
  }

  if (lower.startsWith('controllare/compilare ')) {
    return {
      paragraphs: [
        'Verificare i valori proposti dal gestionale e completare i campi mancanti. Correggere soltanto i dati che non corrispondono al documento o al contenuto da acquisire.',
        'Prima di proseguire controllare che i formati richiesti siano rispettati.'
      ]
    }
  }

  if (lower.startsWith('lasciare ')) {
    return {
      paragraphs: [
        'Mantenere l’impostazione indicata quando corrisponde all’utilizzo previsto. Modificarla soltanto se la voce non deve essere resa immediatamente disponibile nelle funzioni che la utilizzano.'
      ]
    }
  }

  if (lower.startsWith('ripetere ')) {
    return {
      paragraphs: [
        'Ripetere la stessa operazione per ciascun elemento necessario. Prima di concludere, controllare l’elenco complessivo e l’ordine delle righe quando questo incide sul risultato finale.'
      ]
    }
  }

  if (lower.startsWith('aprire consultazione prezzari')) {
    return {
      paragraphs: [
        'Aprire la vista Prezzari e accedere alla sezione Consultazione. Da qui è possibile scegliere il prezzario da esaminare e cercare le relative voci senza modificarle.',
        'Utilizzare i criteri di ricerca o l’albero di classificazione per restringere l’elenco.'
      ]
    }
  }

  if (lower.startsWith('in alternativa ')) {
    return {
      paragraphs: [
        'Utilizzare questa modalità quando non si vuole ricorrere alla ricerca diretta. Espandere progressivamente le voci dell’indice o dell’elenco e selezionare l’elemento desiderato.'
      ]
    }
  }

  if (lower.startsWith('aprire il visualizzatore')) {
    return {
      paragraphs: [
        'Selezionare il documento nell’elenco degli allegati e aprirlo nel visualizzatore. Utilizzare i comandi disponibili per controllarne il contenuto.',
        'Per le immagini, i pulsanti di rotazione consentono di correggere l’orientamento prima di registrare la modifica secondo le regole della lavorazione corrente.'
      ]
    }
  }

  if (lower.startsWith('dopo ') || lower.startsWith('quando ') || lower.startsWith('se ') || lower.startsWith('per ')) {
    return {
      paragraphs: [
        'Verificare che la condizione descritta nel passaggio sia effettivamente presente prima di procedere. Le azioni disponibili cambiano in base allo stato della pratica e al ruolo che la sta lavorando.',
        'Se la condizione non ricorre, proseguire con il percorso ordinario indicato negli altri passaggi della stessa procedura.'
      ]
    }
  }

  return null
}
