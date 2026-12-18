export type GuideRole = '*' | 'TR' | 'IT' | 'CS' | 'RIT' | 'DT' | 'IA' | 'RIA' | 'DA' | 'ADMIN'

export type GuideBlock =
  | { type: 'heading2' | 'heading3'; id: string; text: string }
  | { type: 'lead' | 'paragraph' | 'bullet' | 'figure'; text: string; inlineFigure?: string }
  | { type: 'step'; number: number | null; text: string; label?: string }
  | { type: 'callout'; title: string; text: string }
  | { type: 'table'; headers: string[]; rows: string[][] }

export interface GuideChapter { id: string; order: number; title: string; roles: GuideRole[]; blocks: GuideBlock[] }
export interface GuideQuickLink { label: string; description: string; targetChapterId: string }

export const GUIDE_VERSION = '17 dicembre 2026'

export const GUIDE_CHAPTERS: GuideChapter[] = [
  {
    "id": "come-usare-questo-manuale",
    "order": 0,
    "title": "Come usare questa guida",
    "roles": [
      "*"
    ],
    "blocks": [
      {
        "type": "lead",
        "text": "Questa guida descrive l’utilizzo del gestionale e accompagna l’utente nelle attività previste per il proprio ruolo, dalla presa in carico della pratica fino alla conclusione del procedimento."
      },
      {
        "type": "paragraph",
        "text": "Per ciascuna fase del procedimento la guida indica le informazioni disponibili, le operazioni che l’utente può eseguire, i controlli da effettuare e gli effetti che ciascuna azione produce sul successivo iter della pratica."
      },
      {
        "type": "paragraph",
        "text": "Ogni capitolo riporta in testa, accanto alla scritta «Ruoli interessati», i ruoli ai quali si rivolge; i capitoli che riguardano tutti gli utenti riportano l’indicazione «Tutti i ruoli». Le procedure sono composte da passaggi numerati: facendo clic su un passaggio contrassegnato dalla freccia si apre la sezione «Come si fa», che descrive in dettaglio quale comando utilizzare, dove si trova e quale risultato produce e, quando è utile, riporta una schermata di riferimento."
      },
      {
        "type": "paragraph",
        "text": "Per trovare un argomento, scrivere una o più parole in «Cerca nella guida…», a sinistra. Il filtro «Il mio ruolo» mostra i capitoli che riguardano il proprio incarico. Premere Tutti per vedere anche gli altri. Per cercare una procedura partire da «Come faccio a…» (Cap. 26). Premere Indice per tornare all’elenco dei capitoli."
      },
      {
        "type": "paragraph",
        "text": "In alto a destra, i pulsanti A−, A e A+ riducono, ripristinano e aumentano la dimensione del testo della guida. Quando si fa scorrere un capitolo verso il basso, in alto a destra compare il pulsante «Inizio ↑», che riporta all’inizio del capitolo; in fondo al capitolo, i pulsanti con il nome del capitolo precedente e di quello successivo consentono di proseguire la lettura."
      },
      {
        "type": "paragraph",
        "text": "Passando il mouse su una schermata compare la lente di ingrandimento; facendo clic, l’immagine si apre a tutto schermo. Nella vista ingrandita è possibile variare l’ingrandimento con i pulsanti − e + oppure con la rotella del mouse, spostare l’immagine trascinandola con il mouse, riportarla alle dimensioni della finestra con il pulsante Adatta e chiuderla con il pulsante × oppure con il tasto Esc."
      }
    ]
  },
  {
    "id": "cap-1-accesso-ruoli-e-visibilita",
    "order": 1,
    "title": "1. Ruoli e accessibilità",
    "roles": [
      "*"
    ],
    "blocks": [
      {
        "type": "lead",
        "text": "Nel gestionale le attività che l’utente può svolgere e le pratiche che può vedere dipendono dal ruolo che gli è stato assegnato dall’Amministratore del sistema."
      },
      {
        "type": "heading2",
        "id": "cap-1-accesso-ruoli-e-visibilita-1-1-i-ruoli-del-procedimento",
        "text": "1.1 I ruoli del procedimento"
      },
      {
        "type": "table",
        "headers": [
          "Ruolo",
          "Attività principali"
        ],
        "rows": [
          [
            "Tecnico rilevatore",
            "Effettua la rilevazione sul territorio tramite l’applicazione Esri Survey123, utilizzando il rilevamento “Infrazioni” predisposto per smartphone e tablet. Indica sulla mappa il punto dell’infrazione e può aggiungere annotazioni tecniche."
          ],
          [
            "Istruttore tecnico",
            "Lavora le pratiche che gli sono state assegnate e può creare una nuova pratica. Svolge l’istruttoria tecnica, la trasmette al Capo Settore e risponde alle eventuali richieste di integrazione."
          ],
          [
            "Capo Settore",
            "Assegna a un Istruttore tecnico le rilevazioni provenienti dal Tecnico rilevatore, verifica le istruttorie del Settore di competenza e le trasmette al Responsabile dell’istruttoria tecnica. Può richiedere integrazioni e, nei casi previsti, respingere la pratica."
          ],
          [
            "Responsabile dell’istruttoria tecnica",
            "Compila i campi Occorrenza e Grado di gravità, quando previsti per il tipo di infrazione, valida l’istruttoria tecnica e la trasmette al Direttore tecnico. Può richiedere integrazioni."
          ],
          [
            "Direttore tecnico",
            "Approva l’istruttoria tecnica e la trasmette al Responsabile dell’istruttoria amministrativa, dando avvio alla fase amministrativa. Può richiedere integrazioni oppure, nei casi previsti, respingere la pratica."
          ],
          [
            "Istruttore amministrativo",
            "Svolge l’istruttoria amministrativa sulle pratiche che gli sono state assegnate e può richiedere integrazioni. Predispone la documentazione e cura gli adempimenti amministrativi successivi fino alla definizione della pratica."
          ],
          [
            "Responsabile dell’istruttoria amministrativa",
            "Assegna le pratiche all’Istruttore amministrativo, verifica e valida l’istruttoria amministrativa e può richiedere integrazioni. Verifica inoltre l’Atto di accertamento prima dei successivi adempimenti."
          ],
          [
            "Direttore amministrativo",
            "Firma digitalmente la determinazione dirigenziale, con la quale si conclude l’istruttoria amministrativa, e l’Atto di accertamento da notificare al trasgressore. Nel gestionale accede alle pratiche in sola consultazione."
          ],
          [
            "Amministratore del sistema",
            "Vede tutte le pratiche, dispone delle funzioni di amministrazione del gestionale e gestisce gli utenti e i loro ruoli (Cap. 23)."
          ]
        ]
      },
      {
        "type": "heading2",
        "id": "cap-1-accesso-ruoli-e-visibilita-1-2-utenti-con-piu-ruoli",
        "text": "1.2 Utenti con più ruoli"
      },
      {
        "type": "paragraph",
        "text": "Se a uno stesso utente sono assegnati più ruoli, le funzioni disponibili e le pratiche visibili comprendono quelle previste per ciascuno dei ruoli assegnati."
      },
      {
        "type": "heading2",
        "id": "cap-1-accesso-ruoli-e-visibilita-1-3-pratiche-visibili-per-ruolo",
        "text": "1.3 Pratiche visibili per ruolo"
      },
      {
        "type": "table",
        "headers": [
          "Ruolo",
          "Pratiche visibili"
        ],
        "rows": [
          [
            "Tecnico rilevatore",
            "Non accede al gestionale e, pertanto, non ha accesso ad alcuna pratica."
          ],
          [
            "Istruttore tecnico",
            "Le pratiche che gli sono state assegnate o che ha creato, nell’Area Agraria o nell’Area Tecnica di competenza."
          ],
          [
            "Capo Settore",
            "Le pratiche del Settore di competenza."
          ],
          [
            "Responsabile dell’istruttoria tecnica",
            "Le pratiche dell’Area Agraria o dell’Area Tecnica di competenza."
          ],
          [
            "Direttore tecnico",
            "Le pratiche dell’Area Agraria o dell’Area Tecnica di competenza."
          ],
          [
            "Istruttore amministrativo",
            "Le pratiche della fase amministrativa che gli sono state assegnate."
          ],
          [
            "Responsabile dell’istruttoria amministrativa",
            "Le pratiche della fase amministrativa."
          ],
          [
            "Direttore amministrativo",
            "Le pratiche della fase amministrativa."
          ],
          [
            "Amministratore del sistema",
            "Tutte le pratiche."
          ]
        ]
      },
      {
        "type": "heading2",
        "id": "cap-1-accesso-ruoli-e-visibilita-1-4-viste-disponibili-per-ruolo",
        "text": "1.4 Viste disponibili per ruolo"
      },
      {
        "type": "paragraph",
        "text": "La Home mostra a ciascun utente le viste disponibili in base al ruolo assegnato. L’Amministratore del sistema ha accesso a tutte le viste e non viene pertanto ripetuto nella tabella sottoriportata, salvo per la vista Gestione utenti, che costituisce una sua specifica prerogativa."
      },
      {
        "type": "table",
        "headers": [
          "Vista",
          "Ruoli che possono accedere"
        ],
        "rows": [
          [
            "Elenco pratiche",
            "Tutti i ruoli"
          ],
          [
            "Nuova pratica",
            "Istruttore tecnico"
          ],
          [
            "Mappa",
            "Tutti i ruoli"
          ],
          [
            "Prezzari",
            "Responsabile dell’istruttoria tecnica"
          ],
          [
            "Parametri sanzionatori",
            "Responsabile dell’istruttoria amministrativa"
          ],
          [
            "Rubrica",
            "Responsabile dell’istruttoria amministrativa"
          ],
          [
            "Dashboard",
            "Tutti i ruoli"
          ],
          [
            "Report",
            "Tutti i ruoli"
          ],
          [
            "Regolamento irriguo",
            "Tutti i ruoli"
          ],
          [
            "Guida operativa",
            "Tutti i ruoli"
          ],
          [
            "Gestione utenti",
            "Amministratore del sistema"
          ]
        ]
      },
      {
        "type": "callout",
        "title": "Accesso alle schermate di istruttoria",
        "text": "Nell’Elenco pratiche selezionare la pratica e premere la matita in basso a destra, nell’area Azioni. Il GII apre l’istruttoria tecnica o amministrativa in base al ruolo. Se la matita è disabilitata, verificare se occorre prima prendere in carico la pratica. Quando il passaggio spetta a un altro ruolo, la schermata si apre in sola lettura."
      }
    ]
  },
  {
    "id": "cap-2-orientarsi-home-elenco-pratiche-dettaglio-e-allarmi",
    "order": 2,
    "title": "2. Orientarsi: Home, Elenco pratiche, Dettaglio e allarmi",
    "roles": [
      "*"
    ],
    "blocks": [
      {
        "type": "lead",
        "text": "Per passare da una vista all’altra, utilizzare le card della Home oppure il menu laterale, presente sulla sinistra in tutte le altre viste.\n\nPer individuare le attività da svolgere, aprire l’Elenco pratiche e selezionare la scheda In attesa mia, che raccoglie le pratiche che richiedono un intervento dell’utente."
      },
      {
        "type": "heading2",
        "id": "cap-2-orientarsi-home-elenco-pratiche-dettaglio-e-allarmi-2-1-home",
        "text": "2.1 Home"
      },
      {
        "type": "paragraph",
        "text": "La Home mostra una card per ciascuna vista disponibile per il proprio ruolo; facendo clic su una card si apre la vista corrispondente. Nell’intestazione, in alto a destra, sono indicati il nome dell’utente collegato («Benvenuto, …») e, sotto, il ruolo con cui opera; se all’utente sono assegnati più ruoli, accanto al ruolo compare il simbolo +, che apre l’elenco delle Assegnazioni operative. A sinistra del nome si trova la campanella degli allarmi, descritta nel paragrafo 2.4."
      },
      {
        "type": "figure",
        "text": "Figura – Home del gestionale e viste disponibili per ruolo"
      },
      {
        "type": "heading2",
        "id": "cap-2-orientarsi-home-elenco-pratiche-dettaglio-e-allarmi-2-2-elenco-pratiche-le-tre-viste-operative",
        "text": "2.2 Elenco pratiche: le tre viste operative"
      },
      {
        "type": "paragraph",
        "text": "L’Elenco pratiche è la vista da cui si accede alle pratiche e dalla quale si avvia ogni attività sulla singola pratica. L’elenco riporta soltanto le pratiche che l’utente è autorizzato a vedere in base al proprio ruolo e al proprio ambito di competenza (Area e Settore), secondo le regole descritte nel Cap. 1.3. Ad esempio, il Capo Settore vede le pratiche del proprio Settore, mentre l’Istruttore tecnico vede le pratiche che gli sono state assegnate e quelle che ha creato."
      },
      {
        "type": "paragraph",
        "text": "La vista è divisa in tre parti:"
      },
      {
        "type": "bullet",
        "text": "Le schede In attesa mia, In attesa di altri e Tutte le pratiche indicano quante pratiche contiene ciascun elenco. Premere Filtri per mostrare o nascondere i criteri di ricerca. Si può cercare per tipo, numero, origine, area, settore, intervallo di date e stato. Ogni riga identifica una pratica e riporta i numeri della rilevazione, del rapporto e dell’atto, la data, l’origine, lo stato e l’ultimo passaggio."
      },
      {
        "type": "bullet",
        "text": "A destra si trova il Dettaglio della pratica selezionata, cioè della pratica su cui si è fatto clic nella tabella. Il Dettaglio riporta i Dati generali della pratica e, nelle schede sottostanti, il trasgressore, le violazioni, i luoghi e i dati tecnici, la mappa, la Nota spese, gli allegati e l’Iter. Il Dettaglio serve alla sola consultazione ed è descritto nel paragrafo 2.3."
      },
      {
        "type": "bullet",
        "text": "In basso si trova l’area Azioni, che contiene i comandi per lavorare la pratica selezionata. A sinistra compare il pulsante Prendi in carico, quando la pratica deve ancora essere presa in carico, oppure il pulsante Gestisci istruttoria, con il quale si assegna, si trasmette, si rimanda o si respinge la pratica. A destra si trova il pulsante con l’icona della matita, che apre la schermata di lavorazione della pratica. I comandi disponibili dipendono dal proprio ruolo e dalla fase in cui si trova la pratica."
      },
      {
        "type": "figure",
        "text": "Figura – Elenco pratiche con schede e pannello filtri"
      },
      {
        "type": "table",
        "headers": [
          "Scheda",
          "Cosa contiene",
          "Quando usarla"
        ],
        "rows": [
          [
            "In attesa mia",
            "Soltanto le pratiche che richiedono un intervento dell’utente.",
            "È la scheda da utilizzare per il lavoro quotidiano."
          ],
          [
            "In attesa di altri",
            "Le pratiche visibili all’utente che sono in carico a un altro ruolo oppure in attesa della presa in carico da parte di un altro ruolo.",
            "Per seguire le pratiche già trasmesse e verificare presso quale ruolo si trovano."
          ],
          [
            "Tutte le pratiche",
            "Tutte le pratiche accessibili all’utente, comprese quelle respinte o concluse.",
            "Per cercare una pratica, consultare le pratiche passate e ricostruire l’iter di una pratica."
          ]
        ]
      },
      {
        "type": "paragraph",
        "text": "Per capire a chi spetta il prossimo passaggio, consultare Il mio stato e le colonne che indicano chi ha trasmesso la pratica e chi l’ha ricevuta. Fase istruttoria distingue la fase tecnica da quella amministrativa. Stato pratica riporta l’ultimo passaggio registrato nell’Iter. Ultimo agg. indica quando la pratica è stata aggiornata."
      },
      {
        "type": "callout",
        "title": "La colonna Il mio stato",
        "text": "Se compare Da prendere in carico, prendere in carico la pratica prima di modificarla. In carico indica che si può procedere. Istruttoria assegnata indica che il Capo Settore o il Responsabile dell’istruttoria amministrativa ha scelto l’istruttore. Trasmesso indica che il passaggio successivo spetta a un altro ruolo. Rimandato indica una richiesta di integrazione e Respinto indica che la pratica è stata respinta. Il filtro Stato usa le stesse diciture. Solo l’Amministratore vede le pratiche con Stato pratica ARCHIVIATA."
      },
      {
        "type": "heading3",
        "id": "cap-2-orientarsi-home-elenco-pratiche-dettaglio-e-allarmi-filtrare-l-elenco-pratiche",
        "text": "Filtrare l’Elenco pratiche"
      },
      {
        "type": "step",
        "number": 1,
        "text": "Aprire l’Elenco pratiche e scegliere la scheda adatta allo scopo: In attesa mia, In attesa di altri oppure Tutte le pratiche.",
        "label": "Scegliere la scheda dell’Elenco pratiche"
      },
      {
        "type": "step",
        "number": 2,
        "text": "Quando occorre restringere l’elenco, premere il pulsante Filtri per aprire la fascia dei filtri e impostare uno o più criteri.",
        "label": "Filtrare le pratiche"
      },
      {
        "type": "step",
        "number": 3,
        "text": "Ordinare l’elenco facendo clic sull’intestazione delle colonne di interesse. Per il lavoro quotidiano è utile mantenere visibile la colonna Ultimo aggiornamento.",
        "label": "Ordinare l’elenco"
      },
      {
        "type": "step",
        "number": 4,
        "text": "Per eliminare tutti i filtri impostati utilizzare il pulsante Pulisci filtri. In questo modo si evita che una pratica risulti apparentemente “scomparsa” a causa di un filtro rimasto attivo.",
        "label": "Azzerare i filtri"
      },
      {
        "type": "step",
        "number": 5,
        "text": "Selezionare una pratica per visualizzarne i dettagli e le azioni disponibili.",
        "label": "Selezionare una pratica"
      },
      {
        "type": "callout",
        "title": "Amministratore del sistema",
        "text": "L’Amministratore del sistema dispone della visualizzazione completa di tutte le pratiche e può quindi supportare gli utenti nelle attività di controllo e di assistenza."
      },
      {
        "type": "heading2",
        "id": "cap-2-orientarsi-home-elenco-pratiche-dettaglio-e-allarmi-2-3-dettaglio-pratica-consultare-senza-lavorare",
        "text": "2.3 Dettaglio pratica: consultare senza modificare"
      },
      {
        "type": "paragraph",
        "text": "Il Dettaglio pratica consente di consultare le informazioni della pratica selezionata, suddivise in schede. In questa vista i dati possono essere soltanto consultati: le eventuali modifiche si effettuano nelle viste di lavorazione previste per il proprio ruolo e per la fase in cui si trova la pratica."
      },
      {
        "type": "step",
        "number": 1,
        "text": "Consultare i dati del trasgressore."
      },
      {
        "type": "step",
        "number": 2,
        "text": "Consultare le violazioni contestate."
      },
      {
        "type": "step",
        "number": 3,
        "text": "Consultare i luoghi e i dati della rilevazione."
      },
      {
        "type": "step",
        "number": 4,
        "text": "Visualizzare la pratica sulla mappa."
      },
      {
        "type": "step",
        "number": 5,
        "text": "Consultare la Nota spese."
      },
      {
        "type": "step",
        "number": 6,
        "text": "Consultare e aprire gli allegati."
      },
      {
        "type": "step",
        "number": 7,
        "text": "Ricostruire l’iter della pratica."
      },
      {
        "type": "paragraph",
        "text": "Le funzioni richiamate in questo paragrafo soltanto per la consultazione sono descritte in dettaglio nei capitoli dedicati: la Nota spese nel Cap. 18, la Mappa nel Cap. 20 e gli Allegati, l’Anteprima fascicolo e l’Iter nel Cap. 24."
      },
      {
        "type": "heading2",
        "id": "cap-2-orientarsi-home-elenco-pratiche-dettaglio-e-allarmi-2-4-allarmi-e-scadenze",
        "text": "2.4 Allarmi e scadenze"
      },
      {
        "type": "paragraph",
        "text": "Quando sono presenti allarmi, nell’intestazione del gestionale compare la campanella. Facendo clic sulla campanella si apre il pannello “Allarmi e scadenze”, che per ciascun allarme indica la pratica, il tipo di evento, il mittente, il ruolo, la data e, per le scadenze, il termine da rispettare."
      },
      {
        "type": "heading3",
        "id": "cap-2-orientarsi-home-elenco-pratiche-dettaglio-e-allarmi-gestire-un-allarme-di-workflow",
        "text": "Gestire un allarme dell’iter"
      },
      {
        "type": "step",
        "number": 1,
        "text": "Aprire la pratica interessata dall’allarme o dalla scadenza."
      },
      {
        "type": "step",
        "number": 2,
        "text": "Archiviare un allarme quando il comando è disponibile."
      },
      {
        "type": "callout",
        "title": "Attenzione",
        "text": "Gli allarmi dell’iter che richiedono la presa in carico di una pratica non devono essere trattati come semplici promemoria: l’allarme si chiude quando viene eseguita l’azione richiesta sulla pratica."
      },
      {
        "type": "paragraph",
        "text": "Per il significato degli allarmi, degli eventi e degli stati sintetici della pratica vedere Cap. 25."
      },
      {
        "type": "heading2",
        "id": "cap-2-orientarsi-home-elenco-pratiche-dettaglio-e-allarmi-2-5-il-logo-del-gestionale",
        "text": "2.5 Il logo del gestionale"
      },
      {
        "type": "paragraph",
        "text": "Il logo del gestionale nasce da un’unica forma, la goccia, ripetuta due volte con orientamenti opposti.",
        "inlineFigure": "Logo del gestionale"
      },
      {
        "type": "paragraph",
        "text": "La goccia blu richiama l’acqua, elemento essenziale dell’attività del Consorzio. La seconda, verde, è la stessa goccia capovolta: con la punta rivolta verso il basso diventa un segnaposto, simbolo di un luogo preciso sul territorio."
      },
      {
        "type": "paragraph",
        "text": "Le due forme, sfalsate in diagonale, si sovrappongono lasciando al centro uno spazio bianco. Il blu e il verde riprendono i colori del logo del Consorzio di Bonifica della Sardegna Meridionale, mantenendo un legame diretto con la sua identità visiva."
      },
      {
        "type": "paragraph",
        "text": "Il Consorzio custodisce un territorio fatto di acqua e campi, di canali e reti irrigue, di alberi disposti in filari a protezione delle colture dal vento. Un territorio in cui ogni elemento ha un luogo, una funzione e una storia."
      },
      {
        "type": "paragraph",
        "text": "Quando viene rilevata un’infrazione, tutto comincia da un punto preciso: un campo, un idrante o un tratto di condotta. È da quel luogo che prende avvio un percorso che coinvolge persone, competenze e responsabilità diverse."
      },
      {
        "type": "paragraph",
        "text": "Il logo di GII racchiude queste due dimensioni. La goccia rappresenta il Consorzio e il suo legame con l’acqua; il segnaposto rappresenta il territorio e il luogo da cui nasce ogni pratica."
      },
      {
        "type": "paragraph",
        "text": "Nel punto in cui le due forme si sovrappongono rimane uno spazio bianco. È il simbolo dell’integrazione: il luogo in cui si incontrano le aree tecniche e amministrative, le persone, le informazioni, i documenti e le decisioni. Elementi distinti che, attraverso GII, diventano parte di un unico procedimento."
      },
      {
        "type": "paragraph",
        "text": "È in questo incontro che prende forma la Gestione Integrata delle Infrazioni: dal primo rilievo sul territorio fino alla conclusione della pratica."
      }
    ]
  },
  {
    "id": "cap-3-il-ciclo-completo-della-pratica",
    "order": 3,
    "title": "3. Il ciclo completo della pratica",
    "roles": [
      "*"
    ],
    "blocks": [
      {
        "type": "lead",
        "text": "Ogni pratica attraversa una sequenza fissa di passaggi: ciascun ruolo svolge la propria attività e trasmette la pratica al ruolo successivo. Se durante una verifica emerge la necessità di correggere o integrare dati o documenti, la pratica viene rimandata al ruolo competente. Completata la correzione, la pratica ripercorre i passaggi previsti fino al ruolo che aveva richiesto l’integrazione, il quale riprende la propria verifica; da quel momento la pratica prosegue secondo l’iter ordinario."
      },
      {
        "type": "table",
        "headers": [
          "Fase",
          "Passaggio ordinario",
          "Risultato"
        ],
        "rows": [
          [
            "Origine",
            "La pratica può avere origine in due modi distinti, ciascuno previsto in funzione del tipo di infrazione e, conseguentemente, del ruolo che può rilevarla: il Tecnico rilevatore invia la rilevazione al Capo Settore tramite Esri Survey123, utilizzando il rilevamento “Infrazioni”; l’Istruttore tecnico crea la pratica direttamente nel gestionale.",
            "La rilevazione è disponibile nel gestionale."
          ],
          [
            "Istruttoria tecnica",
            "Istruttore tecnico → Capo Settore",
            "L’istruttoria è trasmessa per la verifica. Se la pratica è stata creata dall’Istruttore tecnico, la prima trasmissione è registrata come nuova rilevazione."
          ],
          [
            "Verifica",
            "Capo Settore → Responsabile dell’istruttoria tecnica",
            "L’istruttoria è verificata. Quando il Capo Settore esprime per la prima volta esito positivo, il gestionale attribuisce il numero ufficiale del rapporto tecnico."
          ],
          [
            "Validazione",
            "Responsabile dell’istruttoria tecnica → Direttore tecnico",
            "L’istruttoria tecnica è validata."
          ],
          [
            "Approvazione",
            "Direttore tecnico → Responsabile dell’istruttoria amministrativa",
            "L’istruttoria tecnica è approvata e la pratica entra nella fase amministrativa."
          ],
          [
            "Assegnazione amministrativa",
            "Responsabile dell’istruttoria amministrativa → Istruttore amministrativo",
            "L’istruttoria amministrativa è assegnata."
          ],
          [
            "Istruttoria amministrativa",
            "L’Istruttore amministrativo esprime l’esito dell’istruttoria. In caso di esito conforme il gestionale genera la Proposta di contestazione; l’Istruttore amministrativo predispone la bozza di determinazione e trasmette il fascicolo al Responsabile dell’istruttoria amministrativa.",
            "Il fascicolo amministrativo è trasmesso per la verifica."
          ],
          [
            "Validazione amministrativa",
            "Responsabile dell’istruttoria amministrativa → Istruttore amministrativo",
            "L’istruttoria amministrativa è validata e l’Istruttore amministrativo prosegue con gli adempimenti documentali."
          ],
          [
            "Atto di accertamento",
            "L’Istruttore amministrativo prepara l’Atto, il Responsabile dell’istruttoria amministrativa lo verifica e infine l’Istruttore amministrativo cura la firma e il protocollo.",
            "L’Atto è approvato, firmato e protocollato."
          ],
          [
            "Post-notifica",
            "L’Istruttore amministrativo registra gli eventi successivi alla notifica, compresi il pagamento, l’eventuale ricorso, l’eventuale esito del CdA e la definizione della pratica. L’eventuale riapertura segue la procedura descritta nel Cap. 17.",
            "La pratica è definita secondo l’esito effettivo del procedimento."
          ]
        ]
      },
      {
        "type": "figure",
        "text": "Figura – Schema generale dell’iter tecnico-amministrativo"
      },
      {
        "type": "heading3",
        "id": "cap-3-il-ciclo-completo-della-pratica-percorsi-di-integrazione",
        "text": "Percorsi di integrazione"
      },
      {
        "type": "table",
        "headers": [
          "Chi richiede l’integrazione",
          "A chi viene trasmessa",
          "Come torna l’esito"
        ],
        "rows": [
          [
            "Capo Settore",
            "Istruttore tecnico",
            "Istruttore tecnico → Capo Settore"
          ],
          [
            "Responsabile dell’istruttoria tecnica",
            "Istruttore tecnico",
            "Istruttore tecnico → Capo Settore → Responsabile dell’istruttoria tecnica"
          ],
          [
            "Direttore tecnico",
            "L’Istruttore tecnico oppure il Responsabile dell’istruttoria tecnica, in base agli aspetti da correggere",
            "Attraverso i passaggi tecnici previsti, fino al Direttore tecnico"
          ],
          [
            "Istruttore amministrativo",
            "Responsabile dell’istruttoria amministrativa",
            "Il Responsabile dell’istruttoria amministrativa esamina la non conformità segnalata e trasmette l’esito all’Istruttore amministrativo, che prende nuovamente in carico la pratica e ripete la propria valutazione."
          ],
          [
            "Responsabile dell’istruttoria amministrativa — aspetti amministrativi",
            "Istruttore amministrativo",
            "Istruttore amministrativo → Responsabile dell’istruttoria amministrativa"
          ],
          [
            "Responsabile dell’istruttoria amministrativa — aspetti tecnici",
            "Responsabile dell’istruttoria tecnica",
            "Responsabile dell’istruttoria tecnica → Direttore tecnico → Responsabile dell’istruttoria amministrativa. Se sono necessarie correzioni da parte dell’Istruttore tecnico, l’esito passa prima dal Capo Settore e dal Responsabile dell’istruttoria tecnica"
          ]
        ]
      },
      {
        "type": "paragraph",
        "text": "Nell’Elenco pratiche selezionare la pratica e premere Gestisci istruttoria nell’area Azioni. Scegliere uno degli esiti disponibili nel menu Azione. Per il Responsabile dell’istruttoria tecnica e il Direttore tecnico il menu si chiama Esito verifica. Quando richiesto, indicare il motivo della decisione o gli aspetti da integrare. L’Istruttore amministrativo esprime l’esito e trasmette il fascicolo dalla scheda Iter approvativo (Cap. 11)."
      },
      {
        "type": "paragraph",
        "text": "Le integrazioni tecniche sono descritte nel Cap. 9. Le fasi amministrative e documentali richiamate nello schema sono descritte nei Cap. 13, Cap. 14, Cap. 15, Cap. 16 e Cap. 17."
      },
      {
        "type": "callout",
        "title": "Regola delle integrazioni",
        "text": "Nella fase tecnica possono chiedere integrazioni il Capo Settore, il Responsabile dell’istruttoria tecnica e il Direttore tecnico. L’Istruttore tecnico risponde alle richieste ricevute. Nella fase amministrativa possono chiederle sia l’Istruttore sia il Responsabile dell’istruttoria amministrativa. Dopo le correzioni, ogni operatore trasmette l’esito al successivo. L’Iter registra «Esito integrazione trasmesso» a ogni passaggio intermedio. Chi ha chiesto l’integrazione riprende la verifica, la validazione o l’approvazione quando riceve l’esito."
      }
    ]
  },
  {
    "id": "cap-4-nuova-rilevazione-e-nuova-pratica",
    "order": 4,
    "title": "4. Nuova rilevazione e nuova pratica",
    "roles": [
      "CS",
      "IT"
    ],
    "blocks": [
      {
        "type": "heading2",
        "id": "cap-4-nuova-rilevazione-e-nuova-pratica-4-1-caso-a-rilevazione-proveniente-dal-tr",
        "text": "4.1 Caso A: rilevazione proveniente dal Tecnico rilevatore"
      },
      {
        "type": "paragraph",
        "text": "Nel modulo «Infrazioni» di Esri Survey123 il punto indicato sulla mappa determina il Settore di destinazione. Il sistema identifica il distretto e cerca reti e manufatti del Consorzio entro 2 metri. Se risultano più Settori, il Tecnico rilevatore sceglie a quale inviare la rilevazione. Se il punto è fuori dal comprensorio e non risultano reti o manufatti entro 2 metri, l’invio è bloccato. Dopo l’invio il GII ricava i dati catastali dal punto e avvisa il Capo Settore con l’allarme «Nuova rilevazione ricevuta»."
      },
      {
        "type": "figure",
        "text": "Figura – Rilevazione con Esri Survey123"
      },
      {
        "type": "heading3",
        "id": "cap-4-nuova-rilevazione-e-nuova-pratica-cs-assegnare-una-rilevazione-proveniente-dal-tr",
        "text": "Capo Settore — assegnare una rilevazione proveniente dal Tecnico rilevatore"
      },
      {
        "type": "step",
        "number": 1,
        "text": "Aprire la rilevazione ricevuta.",
        "label": "Aprire la rilevazione ricevuta"
      },
      {
        "type": "step",
        "number": 2,
        "text": "Controllare nel Dettaglio pratica i dati già rilevati, in particolare il trasgressore, la violazione, la localizzazione, i dati tecnici e gli allegati.",
        "label": "Verificare i dati della rilevazione"
      },
      {
        "type": "step",
        "number": 3,
        "text": "Prendere in carico la pratica.",
        "label": "Prendere in carico la pratica"
      },
      {
        "type": "step",
        "number": 4,
        "text": "Assegnare la pratica a un Istruttore tecnico."
      },
      {
        "type": "step",
        "number": 5,
        "text": "Verificare che la pratica sia passata dalla scheda In attesa mia alla scheda In attesa di altri.",
        "label": "Verificare l’avvenuta assegnazione"
      },
      {
        "type": "callout",
        "title": "Cosa accade dopo",
        "text": "L’Iter registra l’evento “Istruttoria assegnata” con il nominativo dell’Istruttore tecnico selezionato. L’Istruttore tecnico riceve l’allarme “Nuova istruttoria ricevuta” e trova la pratica nella scheda In attesa mia, nello stato Da prendere in carico."
      },
      {
        "type": "callout",
        "title": "Attenzione",
        "text": "Se la rilevazione è stata creata direttamente da un Istruttore tecnico, il Capo Settore non deve assegnarla nuovamente, perché l’Istruttore tecnico che l’ha creata è già associato alla pratica."
      },
      {
        "type": "heading2",
        "id": "cap-4-nuova-rilevazione-e-nuova-pratica-4-2-caso-b-pratica-creata-direttamente-dall-it",
        "text": "4.2 Caso B: pratica creata direttamente dall’Istruttore tecnico"
      },
      {
        "type": "paragraph",
        "text": "L’Istruttore tecnico crea la pratica direttamente nel gestionale con la vista Nuova pratica. L’Istruttore tecnico che crea la pratica ne diventa automaticamente l’istruttore e la pratica è già in carico a lui: non deve quindi essere presa in carico né assegnata dal Capo Settore."
      },
      {
        "type": "paragraph",
        "text": "Se l’Istruttore tecnico è assegnato a più Settori, aprendo la vista Nuova pratica il gestionale mostra un pulsante per ciascun Settore, con l’indicazione «Area … · Settore …»: premere il pulsante del Settore al quale appartiene la nuova pratica. Se l’Istruttore tecnico è assegnato a un solo Settore, la scelta non viene richiesta e si apre direttamente la scheda della nuova pratica."
      },
      {
        "type": "heading3",
        "id": "cap-4-nuova-rilevazione-e-nuova-pratica-it-creare-una-nuova-pratica",
        "text": "Istruttore tecnico — creare una nuova pratica"
      },
      {
        "type": "step",
        "number": 1,
        "text": "Avviare una nuova pratica."
      },
      {
        "type": "step",
        "number": 2,
        "text": "Verificare i Dati generali."
      },
      {
        "type": "step",
        "number": 3,
        "text": "Compilare i dati del Trasgressore.",
        "label": "Compilare il Trasgressore"
      },
      {
        "type": "step",
        "number": 4,
        "text": "Compilare la Violazione."
      },
      {
        "type": "step",
        "number": 5,
        "text": "Compilare Luoghi e dati tecnici."
      },
      {
        "type": "step",
        "number": 6,
        "text": "Salvare la nuova pratica."
      },
      {
        "type": "step",
        "number": 7,
        "text": "Compilare la Nota spese, se prevista.",
        "label": "Compilare la Nota spese"
      },
      {
        "type": "step",
        "number": 8,
        "text": "Gestire gli allegati della pratica.",
        "label": "Gestire gli allegati"
      },
      {
        "type": "step",
        "number": 9,
        "text": "Confermare le modifiche con il pulsante Aggiorna."
      },
      {
        "type": "step",
        "number": 10,
        "text": "Trasmettere la nuova rilevazione al Capo Settore."
      },
      {
        "type": "callout",
        "title": "Cosa accade dopo",
        "text": "Il Capo Settore riceve l’allarme “Nuova rilevazione ricevuta”. A differenza della rilevazione proveniente dal Tecnico rilevatore, in questo caso l’Istruttore tecnico è già associato alla pratica: il Capo Settore deve quindi procedere alla verifica e non a una nuova assegnazione."
      },
      {
        "type": "figure",
        "text": "Figura – Creazione di una nuova pratica da parte dell’Istruttore tecnico"
      }
    ]
  },
  {
    "id": "cap-5-istruttoria-tecnica-dell-it",
    "order": 5,
    "title": "5. Istruttoria tecnica",
    "roles": [
      "IT",
      "ADMIN"
    ],
    "blocks": [
      {
        "type": "lead",
        "text": "L’Istruttore tecnico compila la pratica nella fase tecnica. Può lavorare una pratica soltanto quando gli è stata assegnata dal Capo Settore, o quando l’ha creata lui stesso, e dopo averla presa in carico. Se la pratica gli viene rimandata per integrazione, deve prenderla nuovamente in carico prima di apportare le correzioni richieste; non può invece rimandare a sua volta la pratica ad altri ruoli."
      },
      {
        "type": "paragraph",
        "text": "Questo capitolo descrive i controlli che il gestionale applica al salvataggio, la trasmissione dell’istruttoria al Capo Settore, l’archiviazione di una pratica creata per errore e la segnalazione di una rilevazione di competenza di un altro Settore. La compilazione delle singole schede è descritta nel Cap. 4.2; la Nota spese nel Cap. 18; gli Allegati, l’Anteprima fascicolo e l’Iter nel Cap. 24."
      },
      {
        "type": "paragraph",
        "text": "Quando si preme il pulsante Salva, il gestionale controlla i dati inseriti. Se uno dei controlli elencati di seguito non è rispettato, il salvataggio viene bloccato e un messaggio indica il dato da correggere."
      },
      {
        "type": "heading2",
        "id": "cap-5-istruttoria-tecnica-dell-it-5-2-controlli-al-salvataggio",
        "text": "5.1 Controlli al salvataggio"
      },
      {
        "type": "bullet",
        "text": "Il codice fiscale della persona fisica, se compilato, deve essere composto da 16 caratteri."
      },
      {
        "type": "bullet",
        "text": "La partita IVA della persona giuridica, se compilata, deve essere composta da 11 cifre."
      },
      {
        "type": "bullet",
        "text": "Nella Nota spese, la matricola della tessera elettronica, se aggiunta all’elenco delle attrezzature, deve essere composta da 5 cifre e non può essere indicata più di una volta all’interno della stessa pratica."
      },
      {
        "type": "bullet",
        "text": "Art. 15: è obbligatorio indicare se l’abuso è Parziale o Totale. Nel caso di abuso Parziale, le superfici dichiarata e irrigata devono essere maggiori di zero e la superficie irrigata deve essere maggiore di quella dichiarata. Nel caso di abuso Totale, la superficie irrigata deve essere maggiore di zero e quella dichiarata viene automaticamente impostata a zero."
      },
      {
        "type": "bullet",
        "text": "Art. 16: la superficie dichiarata deve essere maggiore di zero."
      },
      {
        "type": "bullet",
        "text": "Art. 17: è obbligatorio selezionare la fattispecie. Nel caso di variazione tardiva devono essere indicate la superficie dichiarata e la superficie variata. Nel caso di rinuncia tardiva deve essere indicata la superficie dichiarata e le altre superfici vengono automaticamente impostate a zero."
      },
      {
        "type": "bullet",
        "text": "Se è stata selezionata almeno una violazione, è obbligatorio indicare se il trasgressore era presente o assente."
      },
      {
        "type": "bullet",
        "text": "Per le violazioni che richiedono la localizzazione sulla mappa, la pratica non può essere salvata se il punto non è stato impostato."
      },
      {
        "type": "bullet",
        "text": "Il punto impostato o spostato deve ricadere nel Settore della pratica: se ricade in un altro Settore, il salvataggio viene bloccato. Se una rilevazione proveniente dal Tecnico rilevatore riguarda un altro Settore, annullare lo spostamento del punto e segnalarlo al Capo Settore con l’azione “Settore non competente”, descritta nel Cap. 5.3."
      },
      {
        "type": "bullet",
        "text": "Una Nota spese iniziata ma non completata deve essere completata oppure eliminata prima di poter proseguire."
      },
      {
        "type": "heading3",
        "id": "cap-5-istruttoria-tecnica-dell-it-it-completare-e-trasmettere-l-istruttoria-tecnica",
        "text": "Istruttore tecnico — completare e trasmettere l’istruttoria tecnica"
      },
      {
        "type": "step",
        "number": 1,
        "text": "Prendere in carico la pratica assegnata.",
        "label": "Prendere in carico la pratica"
      },
      {
        "type": "step",
        "number": 2,
        "text": "Aprire la lavorazione tecnica e controllare, una scheda alla volta, Trasgressore, Violazione, Luoghi e dati tecnici, Nota spese e Allegati.",
        "label": "Verificare i dati dell’istruttoria"
      },
      {
        "type": "step",
        "number": 3,
        "text": "Correggere i dati e premere il pulsante Salva. Se il gestionale segnala controlli che bloccano il salvataggio, correggere i dati indicati e salvare nuovamente.",
        "label": "Correggere e salvare i dati"
      },
      {
        "type": "step",
        "number": 4,
        "text": "Controllare l’Anteprima fascicolo e, se necessario, tornare alla scheda che contiene il dato da correggere.",
        "label": "Verificare il fascicolo"
      },
      {
        "type": "step",
        "number": 5,
        "text": "Chiudere la lavorazione tecnica e, nell’Elenco pratiche, utilizzare il pulsante Gestisci istruttoria per trasmettere la pratica al Capo Settore.",
        "label": "Trasmettere l’istruttoria tecnica"
      },
      {
        "type": "step",
        "number": 6,
        "text": "Confermare la trasmissione al Capo Settore.",
        "label": "Confermare la trasmissione"
      },
      {
        "type": "callout",
        "title": "Cosa accade dopo",
        "text": "La pratica passa al Capo Settore, che diventa il ruolo competente. L’Iter registra l’evento “Nuova rilevazione trasmessa” oppure l’evento “Istruttoria trasmessa per verifica”, a seconda del caso."
      },
      {
        "type": "heading2",
        "id": "cap-5-istruttoria-tecnica-dell-it-5-3-archiviare-una-pratica-creata-per-errore",
        "text": "5.2 Archiviare una pratica creata per errore"
      },
      {
        "type": "paragraph",
        "text": "Se l’Istruttore tecnico ha creato una pratica per errore, ad esempio in un Settore sbagliato o in doppio, può archiviarla con la voce Elimina del pannello Gestisci istruttoria. La voce è disponibile soltanto per le pratiche create dallo stesso Istruttore tecnico e mai lavorate dal Capo Settore, dal Responsabile dell’istruttoria tecnica o dal Direttore tecnico."
      },
      {
        "type": "step",
        "number": 1,
        "text": "Selezionare la pratica nell’Elenco pratiche e verificare che possa essere archiviata.",
        "label": "Verificare che la pratica sia archiviabile"
      },
      {
        "type": "step",
        "number": 2,
        "text": "Premere il pulsante Gestisci istruttoria e selezionare la voce Elimina.",
        "label": "Archiviare la pratica"
      },
      {
        "type": "step",
        "number": 3,
        "text": "Inserire la nota obbligatoria con la motivazione dell’archiviazione e confermare.",
        "label": "Motivare e confermare l’archiviazione"
      },
      {
        "type": "callout",
        "title": "Effetto dell’azione",
        "text": "L’azione Elimina archivia la pratica, registra nell’Iter l’evento “Archiviazione” e rimuove la pratica dagli elenchi ordinari. La pratica resta consultabile dall’Amministratore del sistema."
      },
      {
        "type": "heading2",
        "id": "cap-5-istruttoria-tecnica-dell-it-5-4-rilevazione-di-competenza-di-un-altro-settore",
        "text": "5.3 Rilevazione di competenza di un altro Settore"
      },
      {
        "type": "paragraph",
        "text": "L’Istruttore tecnico non può spostare una pratica in un altro Settore, né spostando il punto in mappa né in altro modo. Se ritiene che una rilevazione proveniente dal Tecnico rilevatore sia di competenza di un altro Settore, lo segnala al proprio Capo Settore, che decide se trasferirla."
      },
      {
        "type": "bullet",
        "text": "L’azione è disponibile soltanto per le rilevazioni provenienti dal Tecnico rilevatore, prima che sia stato attribuito il numero del rapporto tecnico, e soltanto se, nel punto della rilevazione, il Tecnico rilevatore ha dovuto scegliere fra più Settori della stessa Area."
      },
      {
        "type": "bullet",
        "text": "Nel menu Azione del pannello Gestisci istruttoria la voce riporta il nome del Settore della pratica, ad esempio «Settore Distretto 2 Serramanna non competente»."
      },
      {
        "type": "heading3",
        "id": "cap-5-istruttoria-tecnica-dell-it-segnalare-settore-non-competente",
        "text": "Istruttore tecnico — segnalare che la rilevazione è di un altro Settore"
      },
      {
        "type": "step",
        "number": 1,
        "text": "Premere il pulsante Gestisci istruttoria e selezionare la voce «… non competente».",
        "label": "Scegliere Settore non competente"
      },
      {
        "type": "step",
        "number": 2,
        "text": "Aprire il menu a tendina Settore ritenuto competente e selezionare il Settore al quale appartiene la rilevazione.",
        "label": "Indicare il Settore competente"
      },
      {
        "type": "step",
        "number": 3,
        "text": "Compilare il campo Motivazione, che è obbligatorio, e confermare.",
        "label": "Motivare e confermare la segnalazione"
      },
      {
        "type": "callout",
        "title": "Attenzione",
        "text": "Se il Capo Settore trasferisce la rilevazione, i dati inseriti durante l’istruttoria vengono persi (modifiche ai dati, Nota spese, allegati aggiunti e spostamento del punto) e vengono ripristinati i valori inviati dal Tecnico rilevatore."
      },
      {
        "type": "callout",
        "title": "Cosa accade dopo",
        "text": "La pratica torna al Capo Settore, che riceve l’allarme “Istruttoria trasmessa – Settore non competente” con l’indicazione del Settore ritenuto competente e della motivazione. L’Iter registra lo stesso evento."
      }
    ]
  },
  {
    "id": "cap-6-verifica-del-capo-settore",
    "order": 6,
    "title": "6. Verifica del Capo Settore",
    "roles": [
      "CS",
      "ADMIN"
    ],
    "blocks": [
      {
        "type": "lead",
        "text": "Quando compare «Nuova rilevazione ricevuta», controllare chi ha inviato la pratica. Se proviene dal Tecnico rilevatore, assegnarla a un Istruttore tecnico (Cap. 4.1). Se un Istruttore tecnico ha creato e istruito direttamente la pratica, verificarla. L’allarme «Nuova istruttoria ricevuta» indica invece che l’istruttore ha completato una pratica ricevuta in assegnazione. Anche in questo caso occorre verificarla."
      },
      {
        "type": "heading2",
        "id": "cap-6-verifica-del-capo-settore-6-1-distinguere-i-due-casi",
        "text": "6.1 Distinguere i due casi"
      },
      {
        "type": "table",
        "headers": [
          "Caso",
          "Segnale operativo",
          "Azione del Capo Settore"
        ],
        "rows": [
          [
            "Rilevazione proveniente dal Tecnico rilevatore",
            "Alla pratica non è ancora assegnato un Istruttore tecnico.",
            "Prendere in carico la rilevazione e assegnarla a un Istruttore tecnico, come descritto nel Cap. 4.1."
          ],
          [
            "Nuova pratica creata dall’Istruttore tecnico",
            "L’Istruttore tecnico che ha creato la pratica è già associato alla pratica.",
            "Prendere in carico la pratica e verificarla secondo la procedura che segue."
          ]
        ]
      },
      {
        "type": "heading3",
        "id": "cap-6-verifica-del-capo-settore-cs-verificare-l-istruttoria",
        "text": "Capo Settore — verificare l’istruttoria"
      },
      {
        "type": "step",
        "number": 1,
        "text": "Prendere in carico la pratica da verificare.",
        "label": "Prendere in carico la pratica"
      },
      {
        "type": "step",
        "number": 2,
        "text": "Consultare il Dettaglio pratica e verificare la coerenza di trasgressore, violazioni, localizzazione, Nota spese, allegati e Iter.",
        "label": "Verificare l’istruttoria"
      },
      {
        "type": "step",
        "number": 3,
        "text": "Aprire il pannello Gestisci istruttoria e scegliere l’esito della verifica."
      },
      {
        "type": "step",
        "number": 4,
        "text": "Se la pratica è corretta, scegliere l’esito Conforme e confermare la trasmissione al Responsabile dell’istruttoria tecnica.",
        "label": "Approvare l’istruttoria"
      },
      {
        "type": "step",
        "number": 5,
        "text": "Se sono necessarie correzioni, rimandare la pratica all’Istruttore tecnico per integrazione e inserire la motivazione richiesta.",
        "label": "Richiedere un’integrazione"
      },
      {
        "type": "step",
        "number": 6,
        "text": "Se la violazione non sussiste o l’accertamento non può proseguire, respingere la pratica.",
        "label": "Respingere la pratica"
      },
      {
        "type": "callout",
        "title": "Cosa accade dopo",
        "text": "Con esito positivo l’Iter registra l’evento “Istruttoria verificata” e la pratica viene trasmessa al Responsabile dell’istruttoria tecnica. Alla prima verifica con esito positivo il gestionale attribuisce il numero ufficiale del rapporto tecnico e la relativa data. Con la richiesta di integrazione l’Iter registra l’evento “Istruttoria rimandata per integrazione” e la pratica torna all’Istruttore tecnico. Con il respingimento l’Iter registra l’evento “Respinta”, insieme alla motivazione indicata; la pratica non prosegue e nell’Elenco pratiche assume lo stato Respinto."
      },
      {
        "type": "figure",
        "text": "Figura – Gestisci istruttoria del Capo Settore"
      },
      {
        "type": "heading2",
        "id": "cap-6-verifica-del-capo-settore-6-2-rilevazione-di-competenza-di-un-altro-settore",
        "text": "6.2 Rilevazione di competenza di un altro Settore"
      },
      {
        "type": "paragraph",
        "text": "Quando l’Istruttore tecnico segnala che la rilevazione è di competenza di un altro Settore, con la procedura descritta nel Cap. 5.3, il Capo Settore riceve l’allarme «Istruttoria trasmessa – Settore non competente». Aprendo il pannello Gestisci istruttoria trova, in testa al pannello, il Settore indicato dall’Istruttore tecnico e la sua motivazione."
      },
      {
        "type": "bullet",
        "text": "In questo caso il menu a tendina Azione propone soltanto due voci: il trasferimento della rilevazione al Settore indicato e il rimando all’Istruttore tecnico. Il Capo Settore non può né approvare né respingere la pratica."
      },
      {
        "type": "heading3",
        "id": "cap-6-verifica-del-capo-settore-trasferire-la-rilevazione",
        "text": "Capo Settore — trasferire la rilevazione a un altro Settore"
      },
      {
        "type": "step",
        "number": 1,
        "text": "Prendere in carico la pratica.",
        "label": "Prendere in carico la pratica"
      },
      {
        "type": "step",
        "number": 2,
        "text": "Valutare la segnalazione esaminando il Settore indicato e la motivazione e, se utile, la posizione del punto nella scheda Mappa del Dettaglio pratica.",
        "label": "Valutare la segnalazione"
      },
      {
        "type": "step",
        "number": 3,
        "text": "Se la segnalazione è fondata, trasferire la rilevazione al Settore indicato.",
        "label": "Trasferire la rilevazione"
      },
      {
        "type": "step",
        "number": 4,
        "text": "Se la segnalazione non è fondata, rimandare la pratica all’Istruttore tecnico.",
        "label": "Rimandare all’Istruttore tecnico"
      },
      {
        "type": "callout",
        "title": "Cosa accade dopo",
        "text": "Il trasferimento ripristina i dati inviati dal Tecnico rilevatore. Si perdono le modifiche apportate durante l’istruttoria, compresi la Nota spese, gli allegati aggiunti e lo spostamento del punto. La pratica non è più assegnata all’Istruttore tecnico. Il nuovo Capo Settore riceve «Nuova rilevazione ricevuta», vede chi ha eseguito il trasferimento alla voce «Trasferita da» e assegna la pratica come indicato nel Cap. 4.1. L’Iter registra «Rilevazione trasferita ad altro Settore»."
      },
      {
        "type": "bullet",
        "text": "Il Capo Settore che riceve una rilevazione trasferita non può respingerla. Se anche il nuovo Istruttore tecnico ritiene che la rilevazione sia di competenza di un altro Settore, può segnalarlo con la stessa procedura."
      }
    ]
  },
  {
    "id": "cap-7-validazione-del-responsabile-istruttoria-tecnica",
    "order": 7,
    "title": "7. Validazione del Responsabile dell’istruttoria tecnica",
    "roles": [
      "RIT",
      "ADMIN"
    ],
    "blocks": [
      {
        "type": "lead",
        "text": "Dopo la verifica del Capo Settore, il Responsabile dell’istruttoria tecnica riceve l’allarme «Nuova istruttoria ricevuta». Può compilare soltanto Occorrenza e Grado di gravità, quando previsti per la violazione. Dopo il controllo trasmette la pratica al Direttore tecnico oppure la rimanda all’Istruttore tecnico per integrazione. Non può respingerla."
      },
      {
        "type": "heading3",
        "id": "cap-7-validazione-del-responsabile-istruttoria-tecnica-rit-validare-una-pratica",
        "text": "Responsabile dell’istruttoria tecnica — validare una pratica"
      },
      {
        "type": "step",
        "number": 1,
        "text": "Prendere in carico la pratica da validare.",
        "label": "Prendere in carico la pratica"
      },
      {
        "type": "step",
        "number": 2,
        "text": "Esaminare l’istruttoria nel Dettaglio pratica selezionata e nel fascicolo.",
        "label": "Verificare fascicolo e Iter"
      },
      {
        "type": "step",
        "number": 3,
        "text": "Quando sono previsti per il tipo di infrazione, compilare Occorrenza e Gravità nella lavorazione tecnica e premere il pulsante Salva.",
        "label": "Compilare Occorrenza e Grado di gravità"
      },
      {
        "type": "step",
        "number": 4,
        "text": "Scegliere l’esito della validazione tecnica.",
        "label": "Scegliere l’esito della validazione"
      },
      {
        "type": "step",
        "number": 5,
        "text": "Se l’istruttoria è corretta, scegliere l’esito Conforme e confermare la trasmissione al Direttore tecnico.",
        "label": "Validare l’istruttoria tecnica"
      },
      {
        "type": "step",
        "number": 6,
        "text": "Se sono necessarie correzioni, rimandare la pratica all’Istruttore tecnico.",
        "label": "Richiedere un’integrazione"
      },
      {
        "type": "callout",
        "title": "Cosa accade dopo",
        "text": "Con esito positivo l’Iter registra l’evento “Istruttoria validata” e la pratica viene trasmessa al Direttore tecnico. Con la richiesta di integrazione l’Iter registra l’evento “Istruttoria rimandata per integrazione” e la pratica torna all’Istruttore tecnico."
      }
    ]
  },
  {
    "id": "cap-8-approvazione-del-direttore-d-area",
    "order": 8,
    "title": "8. Approvazione del Direttore tecnico",
    "roles": [
      "DT",
      "ADMIN"
    ],
    "blocks": [
      {
        "type": "lead",
        "text": "Il Direttore tecnico conclude la fase tecnica. Riceve la pratica dal Responsabile dell’istruttoria tecnica, con l’allarme «Nuova istruttoria ricevuta», e non ne modifica i dati: dopo averla esaminata, la approva e la trasmette al Responsabile dell’istruttoria amministrativa, la rimanda per integrazione oppure la respinge."
      },
      {
        "type": "heading3",
        "id": "cap-8-approvazione-del-direttore-d-area-dt-approvare-integrare-o-respingere",
        "text": "Direttore tecnico — approvare, integrare o respingere"
      },
      {
        "type": "step",
        "number": 1,
        "text": "Prendere in carico la pratica da approvare.",
        "label": "Prendere in carico la pratica"
      },
      {
        "type": "step",
        "number": 2,
        "text": "Esaminare l’istruttoria tecnica nel Dettaglio pratica selezionata e nel fascicolo.",
        "label": "Verificare il fascicolo tecnico"
      },
      {
        "type": "step",
        "number": 3,
        "text": "Scegliere l’esito dell’approvazione tecnica.",
        "label": "Scegliere l’esito dell’approvazione"
      },
      {
        "type": "step",
        "number": 4,
        "text": "Per approvare l’istruttoria scegliere l’esito Conforme e confermare: la pratica entra nella fase amministrativa e viene trasmessa al Responsabile dell’istruttoria amministrativa.",
        "label": "Approvare l’istruttoria tecnica"
      },
      {
        "type": "step",
        "number": 5,
        "text": "Se sono necessarie correzioni, rimandare la pratica per integrazione indicando gli aspetti da correggere.",
        "label": "Richiedere un’integrazione"
      },
      {
        "type": "step",
        "number": 6,
        "text": "Se la violazione non sussiste o l’accertamento non può proseguire, respingere l’istruttoria tecnica.",
        "label": "Respingere l’istruttoria tecnica"
      },
      {
        "type": "callout",
        "title": "Cosa accade dopo",
        "text": "Con l’approvazione l’Iter registra l’evento “Istruttoria approvata” e la pratica viene trasmessa al Responsabile dell’istruttoria amministrativa, nella fase amministrativa. Con la richiesta di integrazione l’Iter registra l’evento “Istruttoria rimandata per integrazione” e la pratica torna al Responsabile dell’istruttoria tecnica oppure all’Istruttore tecnico, secondo gli aspetti da correggere. Con il respingimento l’Iter registra l’evento “Respinta”, insieme alla motivazione indicata; la pratica non prosegue verso la fase amministrativa e nell’Elenco pratiche assume lo stato Respinto."
      }
    ]
  },
  {
    "id": "cap-9-integrazioni-tecniche",
    "order": 9,
    "title": "9. Integrazioni tecniche",
    "roles": [
      "IT",
      "CS",
      "RIT",
      "DT",
      "RIA",
      "ADMIN"
    ],
    "blocks": [
      {
        "type": "lead",
        "text": "La pratica torna a chi deve correggerla. Dopo la correzione, l’operatore trasmette l’esito al collega che segue nell’iter. Ogni destinatario lo inoltra fino a quando chi ha chiesto l’integrazione lo riceve e riprende la verifica. La tabella indica il percorso da seguire in base a chi ha fatto la richiesta."
      },
      {
        "type": "table",
        "headers": [
          "Richiedente",
          "Destinazione iniziale",
          "Percorso dell’esito dopo la correzione",
          "Quando riprende il normale iter"
        ],
        "rows": [
          [
            "Capo Settore",
            "Istruttore tecnico",
            "Istruttore tecnico → Capo Settore",
            "Al Capo Settore, che verifica nuovamente la pratica."
          ],
          [
            "Responsabile dell’istruttoria tecnica",
            "Istruttore tecnico",
            "Istruttore tecnico → Capo Settore → Responsabile dell’istruttoria tecnica",
            "Quando l’esito arriva al Responsabile dell’istruttoria tecnica che aveva richiesto l’integrazione."
          ],
          [
            "Direttore tecnico",
            "Istruttore tecnico, oppure Responsabile dell’istruttoria tecnica se la richiesta riguarda soltanto Occorrenza o Grado di gravità",
            "Se la pratica è stata trasmessa all’Istruttore tecnico: Istruttore tecnico → Capo Settore → Responsabile dell’istruttoria tecnica → Direttore tecnico. Se la pratica è stata trasmessa al Responsabile dell’istruttoria tecnica: Responsabile dell’istruttoria tecnica → Direttore tecnico.",
            "Al Direttore tecnico che aveva richiesto l’integrazione."
          ],
          [
            "Responsabile dell’istruttoria amministrativa — integrazione tecnica",
            "Responsabile dell’istruttoria tecnica",
            "Responsabile dell’istruttoria tecnica → Direttore tecnico → Responsabile dell’istruttoria amministrativa",
            "Al Responsabile dell’istruttoria amministrativa, che riprende la verifica amministrativa; l’esito non viene trasmesso automaticamente all’Istruttore amministrativo."
          ]
        ]
      },
      {
        "type": "heading3",
        "id": "cap-9-integrazioni-tecniche-ruolo-destinatario-rispondere-a-una-richiesta-di-integrazione",
        "text": "Ruolo destinatario — rispondere a una richiesta di integrazione"
      },
      {
        "type": "step",
        "number": 1,
        "text": "Aprire la pratica rimandata per integrazione.",
        "label": "Aprire la pratica rimandata"
      },
      {
        "type": "step",
        "number": 2,
        "text": "Prendere in carico la pratica rimandata.",
        "label": "Prendere in carico la pratica"
      },
      {
        "type": "step",
        "number": 3,
        "text": "Leggere la motivazione del rimando e verificare nell’Iter quale ruolo ha richiesto l’integrazione e quali aspetti ha indicato.",
        "label": "Leggere la richiesta di integrazione"
      },
      {
        "type": "step",
        "number": 4,
        "text": "Se si deve eseguire la correzione, aprire la lavorazione tecnica, correggere i dati indicati nella richiesta e salvare.",
        "label": "Eseguire le correzioni richieste"
      },
      {
        "type": "step",
        "number": 5,
        "text": "Trasmettere l’esito dell’integrazione con il pulsante Gestisci istruttoria.",
        "label": "Trasmettere l’esito dell’integrazione"
      },
      {
        "type": "step",
        "number": 6,
        "text": "Controllare che la pratica sia passata al ruolo successivo.",
        "label": "Verificare il passaggio della pratica"
      },
      {
        "type": "callout",
        "title": "Cosa accade dopo",
        "text": "Il ruolo successivo riceve l’allarme “Esito integrazione ricevuto”. Quando l’esito raggiunge il ruolo che aveva richiesto l’integrazione, questo riprende la propria verifica, validazione o approvazione."
      },
      {
        "type": "callout",
        "title": "Attenzione",
        "text": "Anche quando l’integrazione è stata richiesta dal Responsabile dell’istruttoria tecnica, l’Istruttore tecnico trasmette l’esito al Capo Settore, senza saltare questo passaggio. Allo stesso modo, un’integrazione tecnica richiesta dal Responsabile dell’istruttoria amministrativa passa dal Responsabile dell’istruttoria tecnica e dal Direttore tecnico prima di tornare al Responsabile dell’istruttoria amministrativa."
      }
    ]
  },
  {
    "id": "cap-10-ingresso-nella-fase-amministrativa-e-assegnazione",
    "order": 10,
    "title": "10. Ingresso nella fase amministrativa e assegnazione",
    "roles": [
      "RIA",
      "IA",
      "ADMIN"
    ],
    "blocks": [
      {
        "type": "lead",
        "text": "Con l’approvazione del Direttore tecnico la pratica entra nella fase amministrativa e passa al Responsabile dell’istruttoria amministrativa, che riceve l’allarme «Nuova istruttoria ricevuta». Il Responsabile dell’istruttoria amministrativa prende in carico la pratica, ne esamina il fascicolo tecnico e la assegna a un Istruttore amministrativo, che svolgerà l’istruttoria amministrativa."
      },
      {
        "type": "heading3",
        "id": "cap-10-ingresso-nella-fase-amministrativa-e-assegnazione-ria-assegnare-una-nuova-istruttoria-amministrativa",
        "text": "Responsabile dell’istruttoria amministrativa — assegnare una nuova istruttoria amministrativa"
      },
      {
        "type": "step",
        "number": 1,
        "text": "Aprire la pratica ricevuta."
      },
      {
        "type": "step",
        "number": 2,
        "text": "Prendere in carico la pratica da assegnare.",
        "label": "Prendere in carico la pratica"
      },
      {
        "type": "step",
        "number": 3,
        "text": "Esaminare il fascicolo tecnico nel Dettaglio pratica selezionata.",
        "label": "Verificare il fascicolo tecnico"
      },
      {
        "type": "step",
        "number": 4,
        "text": "Assegnare la pratica a un Istruttore amministrativo."
      },
      {
        "type": "step",
        "number": 5,
        "text": "Premere il pulsante Conferma.",
        "label": "Confermare l’assegnazione"
      },
      {
        "type": "step",
        "number": 6,
        "text": "Verificare che la pratica sia passata dalla scheda In attesa mia alla scheda In attesa di altri.",
        "label": "Verificare l’avvenuta assegnazione"
      },
      {
        "type": "callout",
        "title": "Cosa accade dopo",
        "text": "L’Iter registra l’evento “Istruttoria assegnata” con il nominativo dell’Istruttore amministrativo selezionato. L’Istruttore amministrativo riceve l’allarme “Nuova istruttoria ricevuta” e trova la pratica nella scheda In attesa mia, nello stato Da prendere in carico."
      }
    ]
  },
  {
    "id": "cap-11-istruttoria-amministrativa-dell-ia",
    "order": 11,
    "title": "11. Istruttoria amministrativa",
    "roles": [
      "IA",
      "ADMIN"
    ],
    "blocks": [
      {
        "type": "lead",
        "text": "L’Istruttore amministrativo prende in carico la pratica assegnata dal Responsabile dell’istruttoria amministrativa. Nell’Elenco pratiche preme la matita nell’area Azioni. Le schede Trasgressore, Contestazioni, Riapertura e Dati generali sono in sola lettura. Per chiedere la correzione dei dati del trasgressore o delle contestazioni, scegliere Non conforme al passaggio 5. Dopo la trasmissione al Responsabile è possibile solo consultare il fascicolo. Se la pratica ritorna, prenderla di nuovo in carico per modificarla."
      },
      {
        "type": "paragraph",
        "text": "Questo capitolo descrive l’esito dell’istruttoria amministrativa e la trasmissione del fascicolo al Responsabile. Le attività successive sono descritte nei capitoli dedicati: la determinazione nel Cap. 13, l’Atto di accertamento nel Cap. 14, le modalità di pagamento e gli avvisi pagoPA nel Cap. 15, la notifica e lo stato del pagamento nel Cap. 16, il ricorso, il CdA, la riapertura e la definizione nel Cap. 17, gli Allegati, il fascicolo e l’Iter nel Cap. 24."
      },
      {
        "type": "heading2",
        "id": "cap-11-istruttoria-amministrativa-dell-ia-11-2-importi-calcolati-e-dati-manuali",
        "text": "11.1 Importi calcolati e dati manuali"
      },
      {
        "type": "callout",
        "title": "Attenzione",
        "text": "Gli importi riportati nella sezione Importi totali della scheda Contestazioni (Sanzione dovuta, Rimborso spese/risarcimento danni, Risarcimento attrezzatura, Spese di notifica e Totale da pagare) sono calcolati dal gestionale a partire dai dati della pratica e dai parametri sanzionatori configurati, e non possono essere modificati a mano. Se un importo non è corretto, occorre correggere il dato da cui deriva, con una non conformità (passaggio 5)."
      },
      {
        "type": "heading3",
        "id": "cap-11-istruttoria-amministrativa-dell-ia-ia-esprimere-l-esito-dell-istruttoria-amministrativa",
        "text": "Istruttore amministrativo — esprimere l’esito dell’istruttoria amministrativa"
      },
      {
        "type": "step",
        "number": 1,
        "text": "Prendere in carico la pratica assegnata.",
        "label": "Prendere in carico la pratica"
      },
      {
        "type": "step",
        "number": 2,
        "text": "Aprire la lavorazione amministrativa ed esaminare Trasgressore, Contestazioni, Allegati e Iter approvativo.",
        "label": "Verificare e completare i dati amministrativi"
      },
      {
        "type": "step",
        "number": 3,
        "text": "Aprire il pannello Gestisci istruttoria della lavorazione amministrativa."
      },
      {
        "type": "step",
        "number": 4,
        "text": "Scegliere nel menu a tendina Esito la voce Conforme, se la pratica può proseguire, oppure Non conforme, se occorrono correzioni.",
        "label": "Scegliere Conforme o Non conforme"
      },
      {
        "type": "step",
        "number": 5,
        "text": "In caso di esito Non conforme, indicare gli aspetti da correggere e la motivazione e confermare il rimando al Responsabile dell’istruttoria amministrativa.",
        "label": "Motivare la non conformità"
      },
      {
        "type": "step",
        "number": 6,
        "text": "In caso di esito Conforme, il gestionale registra l’esito e genera la Proposta di contestazione; la pratica resta all’Istruttore amministrativo per la predisposizione della bozza di determinazione.",
        "label": "Confermare l’esito conforme"
      },
      {
        "type": "step",
        "number": 7,
        "text": "Predisporre la bozza di determinazione e trasmettere il fascicolo al Responsabile dell’istruttoria amministrativa.",
        "label": "Predisporre e trasmettere il fascicolo"
      },
      {
        "type": "callout",
        "title": "Cosa accade dopo",
        "text": "Il Responsabile dell’istruttoria amministrativa riceve la pratica soltanto quando l’Istruttore amministrativo preme il pulsante Trasmetti fascicolo al Responsabile; l’esito Conforme, da solo, non trasmette la pratica."
      }
    ]
  },
  {
    "id": "cap-12-verifica-ria-e-cicli-di-integrazione-amministrativa-tecnica",
    "order": 12,
    "title": "12. Verifica del Responsabile dell’istruttoria amministrativa e cicli di integrazione amministrativa/tecnica",
    "roles": [
      "RIA",
      "IA",
      "RIT",
      "ADMIN"
    ],
    "blocks": [
      {
        "type": "lead",
        "text": "Con l’allarme «Nuovo fascicolo ricevuto» il Responsabile dell’istruttoria amministrativa esamina il fascicolo e decide se validarlo o chiedere correzioni. Per gli aspetti amministrativi la pratica torna all’Istruttore amministrativo. Per quelli tecnici passa al Responsabile dell’istruttoria tecnica. Al termine delle correzioni tecniche il Responsabile dell’istruttoria amministrativa riprende la verifica."
      },
      {
        "type": "heading3",
        "id": "cap-12-verifica-ria-e-cicli-di-integrazione-amministrativa-tecnica-ria-verificare-il-fascicolo-trasmesso-dall-ia",
        "text": "Responsabile dell’istruttoria amministrativa — verificare il fascicolo trasmesso dall’Istruttore amministrativo"
      },
      {
        "type": "step",
        "number": 1,
        "text": "Prendere in carico il fascicolo da verificare.",
        "label": "Prendere in carico il fascicolo"
      },
      {
        "type": "step",
        "number": 2,
        "text": "Aprire la lavorazione amministrativa ed esaminare l’Iter approvativo, il fascicolo e gli allegati.",
        "label": "Verificare il fascicolo amministrativo"
      },
      {
        "type": "step",
        "number": 3,
        "text": "Scegliere l’esito della verifica amministrativa.",
        "label": "Scegliere l’esito della verifica"
      },
      {
        "type": "step",
        "number": 4,
        "text": "Se il fascicolo è corretto, validarlo con l’esito Conforme.",
        "label": "Validare il fascicolo"
      },
      {
        "type": "step",
        "number": 5,
        "text": "Se il fascicolo deve essere corretto, scegliere l’esito Non conforme e indicare gli aspetti da integrare o rettificare.",
        "label": "Richiedere un’integrazione"
      },
      {
        "type": "step",
        "number": 6,
        "text": "Premere il pulsante Conferma: il destinatario viene individuato automaticamente in base agli aspetti spuntati.",
        "label": "Confermare il rimando"
      },
      {
        "type": "callout",
        "title": "Cosa accade dopo",
        "text": "Con esito positivo l’Iter registra l’evento “Istruttoria validata” e l’Istruttore amministrativo riceve l’allarme “Fascicolo ricevuto”. Con esito negativo la pratica viene trasmessa al ruolo competente per le correzioni richieste."
      },
      {
        "type": "callout",
        "title": "Attenzione",
        "text": "Durante la verifica dell’Atto di accertamento, l’esito Non conforme riguarda esclusivamente la correzione amministrativa dell’Atto e la pratica torna all’Istruttore amministrativo; non viene aperta una nuova integrazione tecnica dell’istruttoria. La verifica dell’Atto è descritta nel Cap. 14.2."
      },
      {
        "type": "heading2",
        "id": "cap-12-verifica-ria-e-cicli-di-integrazione-amministrativa-tecnica-12-1-integrazione-amministrativa-ia-ria",
        "text": "12.1 Integrazione amministrativa tra Istruttore amministrativo e Responsabile dell’istruttoria amministrativa"
      },
      {
        "type": "paragraph",
        "text": "Se l’Istruttore amministrativo sceglie Non conforme (Cap. 11, passaggio 5), il Responsabile dell’istruttoria amministrativa prende in carico la pratica ed esamina la segnalazione. In Gestisci istruttoria sceglie «Trasmetti esito integrazione» dal menu Azione e descrive l’esito nel campo di testo. La pratica torna allo stesso istruttore, che la prende nuovamente in carico ed esprime un nuovo esito."
      },
      {
        "type": "heading2",
        "id": "cap-12-verifica-ria-e-cicli-di-integrazione-amministrativa-tecnica-12-2-integrazione-tecnica-chiesta-dal-ria",
        "text": "12.2 Integrazione tecnica chiesta dal Responsabile dell’istruttoria amministrativa"
      },
      {
        "type": "paragraph",
        "text": "Quando il Responsabile dell’istruttoria amministrativa spunta aspetti tecnici, la pratica viene trasmessa al Responsabile dell’istruttoria tecnica. Se la correzione riguarda Occorrenza o Gravità, la esegue direttamente; negli altri casi rimanda la pratica all’Istruttore tecnico, e la correzione ripercorre i passaggi tecnici descritti nel Cap. 9. Completata la correzione, il Responsabile dell’istruttoria tecnica trasmette l’esito al Direttore tecnico, che a sua volta lo trasmette al Responsabile dell’istruttoria amministrativa, sempre con la voce «Trasmetti esito integrazione». Il Responsabile dell’istruttoria amministrativa riprende quindi la propria verifica; l’esito non viene trasmesso automaticamente all’Istruttore amministrativo."
      }
    ]
  },
  {
    "id": "cap-13-determinazione",
    "order": 13,
    "title": "13. Determinazione",
    "roles": [
      "IA",
      "RIA",
      "DA",
      "ADMIN"
    ],
    "blocks": [
      {
        "type": "lead",
        "text": "La determinazione viene predisposta dall’Istruttore amministrativo in più passaggi. Il gestionale genera i documenti Word, verifica i PDF caricati e registra gli estremi di protocollo e della determinazione. Alcune operazioni si svolgono invece fuori dal gestionale: la conversione dei documenti da Word a PDF, la protocollazione e l’adozione della determinazione da parte del Direttore; i documenti che ne risultano vengono poi caricati nel gestionale."
      },
      {
        "type": "callout",
        "title": "La barra Azioni dei documenti",
        "text": "Per la determinazione aprire Iter approvativo. Per l’Atto di accertamento aprire Notifica. Nella barra Azioni, accanto a Gestisci istruttoria, la matita sul foglio genera o rigenera il file Word, la freccia verso l’alto carica il PDF, l’aeroplanino invia la pratica al Responsabile dell’istruttoria amministrativa e la busta prepara l’e-mail per il protocollo o il Direttore. Seguire l’indicatore animato e passare il puntatore sull’icona per leggere il comando disponibile. Per inviare l’e-mail, aprire il file .eml scaricato con il programma di posta, controllare il messaggio e inviarlo."
      },
      {
        "type": "heading2",
        "id": "cap-13-determinazione-13-1-dall-esito-ia-alla-trasmissione-al-ria",
        "text": "13.1 Dall’esito dell’Istruttore amministrativo alla trasmissione al Responsabile dell’istruttoria amministrativa"
      },
      {
        "type": "heading3",
        "id": "cap-13-determinazione-ia-preparare-la-proposta-di-contestazione",
        "text": "Istruttore amministrativo — predisporre la bozza di determinazione e trasmettere il fascicolo"
      },
      {
        "type": "callout",
        "title": "Proposta di contestazione e determinazione",
        "text": "Con l’esito Conforme il gestionale genera, o aggiorna se già presente, la Proposta di contestazione e la inserisce nel fascicolo come bozza. L’Istruttore amministrativo non predispone questo documento: predispone invece la bozza di determinazione."
      },
      {
        "type": "step",
        "number": 1,
        "text": "Dopo aver espresso l’esito Conforme, controllare nella scheda Iter approvativo la Proposta di contestazione generata dal gestionale.",
        "label": "Verificare la Proposta di contestazione e la bozza"
      },
      {
        "type": "step",
        "number": 2,
        "text": "Generare il documento Word della bozza di determinazione con il pulsante Genera bozza.",
        "label": "Generare la bozza di determinazione"
      },
      {
        "type": "step",
        "number": 3,
        "text": "Aprire il documento Word con il programma utilizzato in ufficio e salvarlo in formato PDF.",
        "label": "Completare e convertire la bozza in PDF"
      },
      {
        "type": "step",
        "number": 4,
        "text": "Caricare il PDF della bozza di determinazione con il pulsante Carica bozza PDF.",
        "label": "Caricare il PDF della bozza"
      },
      {
        "type": "step",
        "number": 5,
        "text": "Controllare nell’Anteprima fascicolo che la documentazione sia completa.",
        "label": "Verificare il fascicolo"
      },
      {
        "type": "step",
        "number": 6,
        "text": "Trasmettere il fascicolo al Responsabile dell’istruttoria amministrativa.",
        "label": "Trasmettere il fascicolo al Responsabile"
      },
      {
        "type": "callout",
        "title": "Cosa accade dopo",
        "text": "La pratica diventa in sola lettura per l’Istruttore amministrativo e il Responsabile dell’istruttoria amministrativa riceve l’allarme “Nuovo fascicolo ricevuto”. L’Iter registra l’evento “Fascicolo trasmesso per verifica”."
      },
      {
        "type": "heading2",
        "id": "cap-13-determinazione-13-2-validazione-ria-e-ritorno-all-ia",
        "text": "13.2 Validazione del Responsabile dell’istruttoria amministrativa e ritorno all’Istruttore amministrativo"
      },
      {
        "type": "paragraph",
        "text": "Se il Responsabile dell’istruttoria amministrativa valida il fascicolo, la pratica torna all’Istruttore amministrativo, che riceve l’allarme «Fascicolo ricevuto», e la Proposta di contestazione viene rigenerata nella versione approvata, senza la filigrana di bozza. Se invece il Responsabile dell’istruttoria amministrativa esprime l’esito Non conforme, l’Istruttore amministrativo deve prendere nuovamente in carico la pratica, eseguire le correzioni richieste, esprimere di nuovo l’esito e rigenerare la bozza di determinazione."
      },
      {
        "type": "heading2",
        "id": "cap-13-determinazione-13-3-trasmissione-al-protocollo-e-acquisizione-del-fascicolo-protocollato",
        "text": "13.3 Trasmissione al protocollo e acquisizione del fascicolo protocollato"
      },
      {
        "type": "heading3",
        "id": "cap-13-determinazione-ia-inviare-e-riacquisire-il-fascicolo-protocollato",
        "text": "Istruttore amministrativo — inviare e riacquisire il fascicolo protocollato"
      },
      {
        "type": "step",
        "number": 1,
        "text": "Dopo la validazione del Responsabile dell’istruttoria amministrativa, preparare l’e-mail per il protocollo con il pulsante Trasmetti fascicolo al protocollo.",
        "label": "Trasmettere il fascicolo al protocollo"
      },
      {
        "type": "step",
        "number": 2,
        "text": "Attendere la protocollazione del fascicolo, che avviene fuori dal gestionale.",
        "label": "Protocollare il fascicolo"
      },
      {
        "type": "step",
        "number": 3,
        "text": "Caricare insieme tutti i PDF protocollati con il pulsante Carica fascicolo protocollato.",
        "label": "Caricare i PDF protocollati"
      },
      {
        "type": "step",
        "number": 4,
        "text": "Salvare nella pratica gli estremi di protocollo acquisiti.",
        "label": "Salvare gli estremi di protocollo"
      },
      {
        "type": "callout",
        "title": "Attenzione",
        "text": "I PDF restituiti dal protocollo devono essere selezionati e caricati tutti insieme, in un’unica operazione: il gestionale non accetta il caricamento di un documento alla volta."
      },
      {
        "type": "heading2",
        "id": "cap-13-determinazione-13-4-determinazione-definitiva-e-trasmissione-al-direttore",
        "text": "13.4 Determinazione definitiva e trasmissione al Direttore"
      },
      {
        "type": "heading3",
        "id": "cap-13-determinazione-ia-completare-la-determinazione-dopo-il-protocollo",
        "text": "Istruttore amministrativo — completare la determinazione dopo il protocollo"
      },
      {
        "type": "step",
        "number": 1,
        "text": "Dopo aver salvato gli estremi di protocollo, aggiornare il documento Word della determinazione con il pulsante Aggiorna determinazione.",
        "label": "Aggiornare la determinazione con il protocollo"
      },
      {
        "type": "step",
        "number": 2,
        "text": "Caricare il PDF della determinazione con il pulsante Carica PDF della determinazione e verifica corrispondenza.",
        "label": "Caricare il PDF definitivo della determinazione"
      },
      {
        "type": "step",
        "number": 3,
        "text": "Preparare l’e-mail per il Direttore con il pulsante Prepara e-mail al Direttore.",
        "label": "Salvare gli estremi della determinazione"
      },
      {
        "type": "step",
        "number": 4,
        "text": "Dopo l’adozione, caricare il PDF della determinazione adottata e salvare gli estremi acquisiti.",
        "label": "Preparare l’e-mail al Direttore amministrativo"
      },
      {
        "type": "callout",
        "title": "Cosa accade dopo",
        "text": "La determinazione viene quindi adottata secondo il procedimento previsto e costituisce la base per l’Atto di accertamento. La preparazione dell’Atto è descritta nel Cap. 14."
      },
      {
        "type": "callout",
        "title": "Sostituzione del PDF della determinazione",
        "text": "Se il PDF della determinazione adottata archiviato nella pratica è errato, l’Istruttore amministrativo può sostituirlo con il pulsante a freccia verso l’alto, che in questo caso porta il nome «Sostituisci PDF determinazione», finché l’Atto di accertamento non è stato protocollato. Se il PDF manca, lo stesso pulsante porta il nome «Ripristina PDF determinazione». In entrambi i casi l’istruttoria non viene riaperta."
      }
    ]
  },
  {
    "id": "cap-14-atto-di-accertamento",
    "order": 14,
    "title": "14. Atto di accertamento",
    "roles": [
      "IA",
      "RIA",
      "DA",
      "ADMIN"
    ],
    "blocks": [
      {
        "type": "lead",
        "text": "L’Atto di accertamento si prepara nella scheda Notifica della lavorazione amministrativa, dopo l’adozione della determinazione. I documenti dell’Atto si generano, si caricano e si trasmettono con i pulsanti a icona della barra Azioni della scheda Notifica, descritti nel Cap. 13. Prima di generare la bozza dell’Atto occorre inserire i dati di pagamento e di notifica."
      },
      {
        "type": "heading2",
        "id": "cap-14-atto-di-accertamento-14-1-prerequisiti",
        "text": "14.1 Prerequisiti"
      },
      {
        "type": "bullet",
        "text": "La Modalità di pagamento deve essere compilata."
      },
      {
        "type": "bullet",
        "text": "Il Tipo di notifica deve essere compilato."
      },
      {
        "type": "bullet",
        "text": "Le Spese di notifica devono essere compilate; se non sono previste spese, inserire comunque l’importo 0,00."
      },
      {
        "type": "bullet",
        "text": "La determinazione deve essere stata adottata e registrata (Cap. 13.4)."
      },
      {
        "type": "paragraph",
        "text": "La predisposizione del piano di pagamento e degli eventuali avvisi pagoPA è descritta nel Cap. 15. La registrazione dell’esito della notifica, che avviene dopo il protocollo dell’Atto, è descritta nel Cap. 16.1."
      },
      {
        "type": "heading3",
        "id": "cap-14-atto-di-accertamento-ia-preparare-e-trasmettere-la-bozza-dell-atto",
        "text": "Istruttore amministrativo — preparare e trasmettere la bozza dell’Atto"
      },
      {
        "type": "step",
        "number": 1,
        "text": "Aprire la scheda Notifica e compilare Modalità di pagamento, Tipo di notifica e Spese di notifica.",
        "label": "Compilare i dati per l’Atto e la notifica"
      },
      {
        "type": "step",
        "number": 2,
        "text": "Salvare i dati inseriti.",
        "label": "Salvare i dati"
      },
      {
        "type": "step",
        "number": 3,
        "text": "Generare il documento Word della bozza dell’Atto con il pulsante Genera bozza Word dell’Atto.",
        "label": "Generare la bozza Word dell’Atto"
      },
      {
        "type": "step",
        "number": 4,
        "text": "Caricare il PDF con il pulsante Carica la bozza PDF dell’Atto di accertamento.",
        "label": "Caricare la bozza PDF dell’Atto"
      },
      {
        "type": "step",
        "number": 5,
        "text": "Controllare la versione caricata e l’Anteprima fascicolo.",
        "label": "Verificare la bozza e il fascicolo"
      },
      {
        "type": "step",
        "number": 6,
        "text": "Trasmettere l’Atto al Responsabile dell’istruttoria amministrativa con il pulsante Trasmetti Atto per la verifica.",
        "label": "Trasmettere l’Atto per la verifica"
      },
      {
        "type": "callout",
        "title": "Cosa accade dopo",
        "text": "Il Responsabile dell’istruttoria amministrativa riceve l’allarme “Atto di accertamento ricevuto” e prende in carico la verifica. Finché il Responsabile dell’istruttoria amministrativa non conclude la verifica, l’Istruttore amministrativo non può modificare l’Atto."
      },
      {
        "type": "heading2",
        "id": "cap-14-atto-di-accertamento-14-2-verifica-del-ria",
        "text": "14.2 Verifica del Responsabile dell’istruttoria amministrativa"
      },
      {
        "type": "heading3",
        "id": "cap-14-atto-di-accertamento-ria-verificare-l-atto",
        "text": "Responsabile dell’istruttoria amministrativa — verificare l’Atto"
      },
      {
        "type": "step",
        "number": 1,
        "text": "Prendere in carico l’Atto da verificare.",
        "label": "Prendere in carico l’Atto"
      },
      {
        "type": "step",
        "number": 2,
        "text": "Controllare la bozza dell’Atto confrontandola con i dati della pratica e con la determinazione approvata.",
        "label": "Verificare la bozza dell’Atto"
      },
      {
        "type": "step",
        "number": 3,
        "text": "Scegliere l’esito della verifica dell’Atto.",
        "label": "Scegliere l’esito della verifica"
      },
      {
        "type": "step",
        "number": 4,
        "text": "Se l’Atto è corretto, approvarlo con l’esito Conforme.",
        "label": "Approvare l’Atto"
      },
      {
        "type": "step",
        "number": 5,
        "text": "Se l’Atto deve essere corretto, esprimere l’esito Non conforme.",
        "label": "Rimandare l’Atto per correzione"
      },
      {
        "type": "callout",
        "title": "Cosa accade dopo",
        "text": "L’Istruttore amministrativo riceve l’allarme “Atto di accertamento ricevuto”."
      },
      {
        "type": "heading2",
        "id": "cap-14-atto-di-accertamento-14-3-versione-senza-filigrana-firma-e-protocollo",
        "text": "14.3 Versione senza filigrana, firma e protocollo"
      },
      {
        "type": "heading3",
        "id": "cap-14-atto-di-accertamento-ia-completare-l-atto-approvato",
        "text": "Istruttore amministrativo — completare l’Atto approvato"
      },
      {
        "type": "step",
        "number": 1,
        "text": "Dopo l’approvazione del Responsabile dell’istruttoria amministrativa, generare l’Atto senza filigrana con il pulsante Genera Atto senza filigrana.",
        "label": "Generare l’Atto senza filigrana"
      },
      {
        "type": "step",
        "number": 2,
        "text": "Caricare il PDF dell’Atto senza filigrana con il pulsante Carica PDF senza filigrana.",
        "label": "Caricare il PDF senza filigrana"
      },
      {
        "type": "step",
        "number": 3,
        "text": "Preparare l’e-mail per il Direttore con il pulsante Prepara e-mail dell’Atto di accertamento al Direttore.",
        "label": "Preparare l’e-mail al Direttore amministrativo"
      },
      {
        "type": "step",
        "number": 4,
        "text": "Dopo la firma digitale, che avviene fuori dal gestionale, utilizzare il comando Carica il PDF firmato digitalmente dal Direttore.",
        "label": "Caricare l’Atto firmato digitalmente"
      },
      {
        "type": "step",
        "number": 5,
        "text": "Preparare l’e-mail per il protocollo con il pulsante Trasmetti l’Atto firmato al protocollo.",
        "label": "Trasmettere l’Atto al protocollo"
      },
      {
        "type": "step",
        "number": 6,
        "text": "Quando i documenti protocollati sono disponibili, caricarli tutti insieme con il pulsante Carica insieme i PDF restituiti dal protocollo.",
        "label": "Caricare i documenti protocollati"
      },
      {
        "type": "step",
        "number": 7,
        "text": "Salvare gli estremi di protocollo acquisiti per l’Atto.",
        "label": "Salvare gli estremi di protocollo"
      },
      {
        "type": "callout",
        "title": "Attenzione",
        "text": "La firma digitale e la protocollazione avvengono fuori dal gestionale; i documenti firmati e protocollati devono poi essere caricati nel gestionale, come descritto nei passaggi 4 e 6."
      }
    ]
  },
  {
    "id": "cap-15-modalita-di-pagamento-e-avvisi-pagopa",
    "order": 15,
    "title": "15. Modalità di pagamento e avvisi pagoPA",
    "roles": [
      "IA",
      "RIA",
      "ADMIN"
    ],
    "blocks": [
      {
        "type": "lead",
        "text": "Il piano di pagamento si predispone nella scheda Pagamento della lavorazione amministrativa, prima della generazione dell’Atto di accertamento. Il piano può essere modificato finché le fasi successive dell’Atto non lo bloccano; se la pratica non prevede alcun importo da pagare, la scheda lo segnala e il piano non è richiesto."
      },
      {
        "type": "heading2",
        "id": "cap-15-modalita-di-pagamento-e-avvisi-pagopa-15-1-modalita-supportate",
        "text": "15.1 Modalità supportate"
      },
      {
        "type": "paragraph",
        "text": "Nel menu a tendina Modalità pagamento si può scegliere tra pagoPA, Bonifico bancario, Pagamento misto e Altro. Con pagoPA il piano viene ricostruito dagli avvisi caricati (paragrafo 15.3); con le altre modalità il piano si imposta indicando il numero delle rate (paragrafo 15.2)."
      },
      {
        "type": "heading2",
        "id": "cap-15-modalita-di-pagamento-e-avvisi-pagopa-15-2-piano-non-pagopa",
        "text": "15.2 Piano non pagoPA"
      },
      {
        "type": "heading3",
        "id": "cap-15-modalita-di-pagamento-e-avvisi-pagopa-impostare-un-piano-di-pagamento-manuale",
        "text": "Impostare un piano di pagamento manuale"
      },
      {
        "type": "step",
        "number": 1,
        "text": "Compilare il campo Numero rate concesse. Il valore 0 indica il pagamento in un’unica soluzione; il valore 1 non costituisce un piano rateale valido; con un valore pari o superiore a 2 il gestionale crea l’unica soluzione e le rate numerate.",
        "label": "Impostare il numero di rate"
      },
      {
        "type": "step",
        "number": 2,
        "text": "Utilizzare il comando Imposta piano; se esistono già posizioni modificabili, utilizzare il comando Aggiorna piano.",
        "label": "Creare o aggiornare il piano"
      },
      {
        "type": "step",
        "number": 3,
        "text": "Per ciascuna posizione compilare Modalità, Importo dovuto e Scadenza. Se la modalità scelta lo richiede, aggiungere anche i riferimenti di pagamento disponibili.",
        "label": "Compilare le posizioni di pagamento"
      },
      {
        "type": "step",
        "number": 4,
        "text": "Dopo aver modificato una posizione, utilizzare il comando Aggiorna della stessa posizione.",
        "label": "Aggiornare una posizione"
      },
      {
        "type": "step",
        "number": 5,
        "text": "Se la posizione prevede un documento di pagamento, caricarlo con il pulsante Carica bollettino della riga.",
        "label": "Allegare il documento di pagamento"
      },
      {
        "type": "step",
        "number": 6,
        "text": "Verificare nel riepilogo che tutte le posizioni risultino complete e che la somma degli importi corrisponda al totale da pagare; quindi salvare la pratica.",
        "label": "Verificare e salvare il piano"
      },
      {
        "type": "callout",
        "title": "Attenzione",
        "text": "Il piano non può essere ricostruito quando sulle posizioni risultano già registrati pagamenti o altri dati che verrebbero persi con la sostituzione delle posizioni."
      },
      {
        "type": "heading2",
        "id": "cap-15-modalita-di-pagamento-e-avvisi-pagopa-15-3-caricamento-batch-degli-avvisi-pagopa",
        "text": "15.3 Caricamento degli avvisi pagoPA"
      },
      {
        "type": "heading3",
        "id": "cap-15-modalita-di-pagamento-e-avvisi-pagopa-ia-caricare-gli-avvisi-pagopa",
        "text": "Istruttore amministrativo — caricare gli avvisi pagoPA"
      },
      {
        "type": "step",
        "number": 1,
        "text": "Selezionare la modalità pagoPA e utilizzare il comando Carica avvisi pagoPA.",
        "label": "Caricare gli avvisi pagoPA"
      },
      {
        "type": "step",
        "number": 2,
        "text": "Selezionare insieme tutti i PDF degli avvisi: l’avviso per l’unica soluzione e, se previste, gli avvisi di tutte le rate.",
        "label": "Selezionare tutti gli avvisi"
      },
      {
        "type": "step",
        "number": 3,
        "text": "Controllare il piano pagoPA ricostruito automaticamente dal gestionale a partire dagli avvisi caricati.",
        "label": "Verificare il piano pagoPA"
      },
      {
        "type": "step",
        "number": 4,
        "text": "Salvare il piano pagoPA nella pratica.",
        "label": "Salvare il piano pagoPA"
      },
      {
        "type": "callout",
        "title": "Cosa accade dopo",
        "text": "Quando tutte le posizioni sono complete, lo stato del pagamento diventa “Generato”; se il piano non è completo, lo stato indica che il piano deve essere completato."
      },
      {
        "type": "heading2",
        "id": "cap-15-modalita-di-pagamento-e-avvisi-pagopa-15-4-sostituire-avvisi-pagopa-esistenti",
        "text": "15.4 Sostituire avvisi pagoPA esistenti"
      },
      {
        "type": "heading3",
        "id": "cap-15-modalita-di-pagamento-e-avvisi-pagopa-sostituire-un-piano-pagopa",
        "text": "Sostituire un piano pagoPA"
      },
      {
        "type": "step",
        "number": 1,
        "text": "Utilizzare nuovamente il comando Carica avvisi pagoPA e selezionare l’intero nuovo gruppo di avvisi.",
        "label": "Caricare il nuovo set di avvisi"
      },
      {
        "type": "step",
        "number": 2,
        "text": "Leggere il riepilogo della sostituzione: il gestionale indica se sostituirà la sola posizione attuale oppure più posizioni, con i relativi documenti.",
        "label": "Verificare cosa verrà sostituito"
      },
      {
        "type": "step",
        "number": 3,
        "text": "Confermare con il comando Sostituisci avvisi.",
        "label": "Confermare la sostituzione"
      },
      {
        "type": "step",
        "number": 4,
        "text": "Controllare il nuovo piano ricostruito dal gestionale.",
        "label": "Verificare il nuovo piano"
      },
      {
        "type": "step",
        "number": 5,
        "text": "Salvare il nuovo piano pagoPA.",
        "label": "Salvare il nuovo piano"
      },
      {
        "type": "callout",
        "title": "Attenzione",
        "text": "La sostituzione non è consentita quando sulle posizioni risultano già registrati dati di pagamento che non devono essere persi."
      },
      {
        "type": "paragraph",
        "text": "L’aggiornamento dello stato del pagamento dopo il perfezionamento della notifica è descritto nel Cap. 16.2; la registrazione dell’incasso e la definizione finale della pratica sono descritte nel Cap. 17.4."
      }
    ]
  },
  {
    "id": "cap-16-protocollo-notifica-e-pagamento",
    "order": 16,
    "title": "16. Protocollo, notifica e pagamento",
    "roles": [
      "IA",
      "RIA",
      "ADMIN"
    ],
    "blocks": [
      {
        "type": "paragraph",
        "text": "L’esito della notifica e lo stato del pagamento si registrano nella lavorazione amministrativa e sono di competenza dell’Istruttore amministrativo. Il Responsabile dell’istruttoria amministrativa può consultare questi dati, ma non modificarli."
      },
      {
        "type": "heading2",
        "id": "cap-16-protocollo-notifica-e-pagamento-16-1-registrare-l-esito-della-notifica",
        "text": "16.1 Registrare l’esito della notifica"
      },
      {
        "type": "lead",
        "text": "La sezione Protocollo e notifica della scheda Notifica può essere compilata soltanto dopo che l’Atto firmato è stato restituito dal protocollo e i relativi estremi sono stati salvati (Cap. 14.3)."
      },
      {
        "type": "heading3",
        "id": "cap-16-protocollo-notifica-e-pagamento-ia-registrare-la-notifica",
        "text": "Istruttore amministrativo — registrare la notifica"
      },
      {
        "type": "step",
        "number": 1,
        "text": "Verificare che gli estremi di protocollo dell’Atto siano presenti; questi dati sono in sola lettura.",
        "label": "Verificare gli estremi di protocollo"
      },
      {
        "type": "step",
        "number": 2,
        "text": "Aprire il menu a tendina Esito notifica e selezionare l’esito tra quelli disponibili.",
        "label": "Selezionare l’esito della notifica"
      },
      {
        "type": "step",
        "number": 3,
        "text": "Utilizzare il comando Carica documentazione esito notifica e caricare il PDF protocollato che prova l’esito della notifica, ad esempio la relata di notifica, le ricevute PEC, l’avviso di ricevimento postale o un’altra prova prevista.",
        "label": "Caricare la documentazione della notifica"
      },
      {
        "type": "step",
        "number": 4,
        "text": "Salvare l’esito della notifica e gli estremi acquisiti dal documento.",
        "label": "Salvare l’esito della notifica"
      },
      {
        "type": "callout",
        "title": "Cosa accade dopo",
        "text": "Con gli esiti “Notificata” o “Compiuta giacenza” diventano disponibili le attività successive relative al pagamento, al ricorso e alla definizione della pratica. Con gli esiti “Non notificata” o “Irreperibile” queste attività non sono ancora disponibili. Se viene scelto l’esito “Altro”, è necessario descrivere l’esito e registrare successivamente un esito conclusivo. Le attività successive alla notifica sono descritte nel Cap. 17."
      },
      {
        "type": "heading2",
        "id": "cap-16-protocollo-notifica-e-pagamento-16-2-stato-del-pagamento",
        "text": "16.2 Stato del pagamento"
      },
      {
        "type": "callout",
        "title": "Stato del pagamento e incasso",
        "text": "Dopo il perfezionamento della notifica, la scheda Pagamento mostra in sola lettura il piano e il totale e consente di aggiornare soltanto il campo Stato pagamento e le note. L’importo effettivamente incassato, la data e i riferimenti si registrano invece nella scheda Definizione, sezione Incasso (Cap. 17.4)."
      },
      {
        "type": "heading2",
        "id": "cap-16-protocollo-notifica-e-pagamento-16-3-allarmi-post-notifica",
        "text": "16.3 Allarmi post-notifica"
      },
      {
        "type": "table",
        "headers": [
          "Allarme",
          "Quando compare / significato"
        ],
        "rows": [
          [
            "Pagamento in scadenza / scaduto",
            "Esiste un importo dovuto che non è stato pagato per intero e la scadenza è vicina oppure è già superata."
          ],
          [
            "Ricorso presentato oltre il termine",
            "È registrato un ricorso presentato dopo il termine previsto."
          ],
          [
            "Termine ricorso in scadenza / scaduto",
            "Non risulta presentato alcun ricorso e il termine per presentarlo è vicino oppure è già superato."
          ],
          [
            "Scadenza rideterminata in scadenza / scaduta",
            "A seguito di un esito successivo esiste un importo o un termine rideterminato, e la relativa scadenza è vicina oppure è già superata."
          ],
          [
            "Pratica da definire",
            "I termini successivi alla notifica sono trascorsi, ma la pratica non è ancora stata definita."
          ]
        ]
      },
      {
        "type": "paragraph",
        "text": "Gli allarmi di scadenza vengono segnalati con 5 giorni di preavviso. La gestione e il significato generale degli allarmi sono descritti nel Cap. 25.1."
      }
    ]
  },
  {
    "id": "cap-17-ricorso-cda-riapertura-e-definizione",
    "order": 17,
    "title": "17. Ricorso, CdA, riapertura e definizione",
    "roles": [
      "IA",
      "RIA",
      "DA",
      "ADMIN"
    ],
    "blocks": [
      {
        "type": "paragraph",
        "text": "Le schede Ricorso, CdA e Definizione della lavorazione amministrativa sono compilate dall’Istruttore amministrativo e diventano compilabili soltanto dopo che la notifica è stata registrata con esito Notificata o Compiuta giacenza (Cap. 16.1). Il Responsabile dell’istruttoria amministrativa e il Direttore amministrativo possono soltanto consultarle. La scheda Riapertura è invece compilata dal Responsabile dell’istruttoria amministrativa (paragrafo 17.3)."
      },
      {
        "type": "heading2",
        "id": "cap-17-ricorso-cda-riapertura-e-definizione-17-1-ricorso-riesame-post-notifica",
        "text": "17.1 Ricorso / riesame post-notifica"
      },
      {
        "type": "heading3",
        "id": "cap-17-ricorso-cda-riapertura-e-definizione-registrare-un-ricorso",
        "text": "Istruttore amministrativo — registrare un ricorso"
      },
      {
        "type": "step",
        "number": 1,
        "text": "Dopo il perfezionamento della notifica, aprire la scheda Ricorso.",
        "label": "Aprire la sezione Ricorso"
      },
      {
        "type": "step",
        "number": 2,
        "text": "Indicare se il ricorso o l’istanza è stato presentato e, quando i campi sono applicabili, compilare la data di presentazione, il protocollo, il soggetto che lo ha presentato con il relativo codice fiscale o partita IVA, l’eventuale sospensione del pagamento, l’oggetto o la motivazione e le note.",
        "label": "Compilare i dati del ricorso"
      },
      {
        "type": "step",
        "number": 3,
        "text": "Verificare il termine indicato dal gestionale e l’eventuale segnalazione di presentazione oltre il termine.",
        "label": "Verificare i termini"
      },
      {
        "type": "step",
        "number": 4,
        "text": "Salvare i dati del ricorso.",
        "label": "Salvare il ricorso"
      },
      {
        "type": "heading2",
        "id": "cap-17-ricorso-cda-riapertura-e-definizione-17-2-esito-del-cda",
        "text": "17.2 Esito del CdA"
      },
      {
        "type": "heading3",
        "id": "cap-17-ricorso-cda-riapertura-e-definizione-registrare-l-esito-del-cda",
        "text": "Istruttore amministrativo — registrare l’esito del CdA"
      },
      {
        "type": "step",
        "number": 1,
        "text": "Aprire la scheda CdA.",
        "label": "Aprire la sezione CdA"
      },
      {
        "type": "step",
        "number": 2,
        "text": "Registrare l’esito e gli estremi della decisione o dell’atto che la formalizza.",
        "label": "Registrare l’esito del CdA"
      },
      {
        "type": "step",
        "number": 3,
        "text": "Se la decisione ridetermina l’importo o la scadenza, compilare i nuovi valori e le relative note.",
        "label": "Aggiornare importo o scadenza"
      },
      {
        "type": "step",
        "number": 4,
        "text": "Quando previsto, registrare l’operatore e la data di definizione dell’esito, quindi salvare.",
        "label": "Completare e salvare l’esito"
      },
      {
        "type": "step",
        "number": 5,
        "text": "Se la decisione del CdA richiede una nuova istruttoria amministrativa, passare alla scheda Riapertura.",
        "label": "Avviare la riapertura, se richiesta"
      },
      {
        "type": "heading2",
        "id": "cap-17-ricorso-cda-riapertura-e-definizione-17-3-riapertura-amministrativa",
        "text": "17.3 Riapertura amministrativa"
      },
      {
        "type": "paragraph",
        "text": "La scheda Riapertura è consultabile nella fase amministrativa, ma la sua compilazione è riservata al Responsabile dell’istruttoria amministrativa. La scheda registra che, dopo l’esito del CdA e su indicazione del Direttore amministrativo, deve essere avviata una nuova istruttoria amministrativa; lo storico precedente viene conservato."
      },
      {
        "type": "heading3",
        "id": "cap-17-ricorso-cda-riapertura-e-definizione-ria-riaprire-e-avviare-un-nuovo-ciclo-amministrativo",
        "text": "Responsabile dell’istruttoria amministrativa — riaprire e avviare una nuova istruttoria amministrativa"
      },
      {
        "type": "step",
        "number": 1,
        "text": "Aprire la scheda Riapertura e registrare l’ordine di riapertura, indicando la causa, la data, il soggetto che ha disposto la riapertura, gli estremi dell’autorizzazione e la motivazione.",
        "label": "Registrare l’ordine di riapertura"
      },
      {
        "type": "step",
        "number": 2,
        "text": "Salvare la riapertura."
      },
      {
        "type": "step",
        "number": 3,
        "text": "Tornare al pannello Gestisci istruttoria e utilizzare il comando Avvia nuova istruttoria amministrativa.",
        "label": "Avviare una nuova istruttoria amministrativa"
      },
      {
        "type": "step",
        "number": 4,
        "text": "Selezionare l’Istruttore amministrativo che svolgerà la nuova istruttoria e confermare.",
        "label": "Assegnare il nuovo Istruttore amministrativo"
      },
      {
        "type": "step",
        "number": 5,
        "text": "Verificare che la pratica risulti da prendere in carico per l’Istruttore amministrativo incaricato della nuova istruttoria.",
        "label": "Verificare la nuova assegnazione"
      },
      {
        "type": "callout",
        "title": "Cosa accade dopo",
        "text": "I dati necessari alla nuova istruttoria vengono riaperti, mentre lo storico del ricorso, del CdA e della riapertura resta consultabile nell’Iter e nelle relative sezioni. La consultazione dello storico nell’Iter è descritta nel Cap. 24.3."
      },
      {
        "type": "heading2",
        "id": "cap-17-ricorso-cda-riapertura-e-definizione-17-4-incasso-e-definizione",
        "text": "17.4 Incasso e definizione"
      },
      {
        "type": "heading3",
        "id": "cap-17-ricorso-cda-riapertura-e-definizione-registrare-l-incasso-e-definire-la-pratica",
        "text": "Istruttore amministrativo — registrare l’incasso e definire la pratica"
      },
      {
        "type": "step",
        "number": 1,
        "text": "Aprire la scheda Definizione.",
        "label": "Aprire la sezione Definizione"
      },
      {
        "type": "step",
        "number": 2,
        "text": "Nella sezione Incasso compilare insieme i campi Importo incassato, Data incasso ed Estremi incasso.",
        "label": "Registrare l’incasso"
      },
      {
        "type": "step",
        "number": 3,
        "text": "Controllare lo stato del pagamento proposto dal gestionale: un importo incassato pari o superiore al totale dovuto porta allo stato Pagato; un importo maggiore di zero ma inferiore al totale porta allo stato Parziale. Le eventuali eccedenze vengono segnalate.",
        "label": "Verificare lo stato del pagamento"
      },
      {
        "type": "step",
        "number": 4,
        "text": "Selezionare nel menu a tendina Esito definizione pratica la voce che corrisponde all’esito effettivo del procedimento.",
        "label": "Selezionare la modalità di definizione"
      },
      {
        "type": "step",
        "number": 5,
        "text": "Completare le note e salvare.",
        "label": "Salvare la definizione"
      }
    ]
  },
  {
    "id": "cap-18-nota-spese",
    "order": 18,
    "title": "18. Nota spese",
    "roles": [
      "IT",
      "RIT",
      "ADMIN"
    ],
    "blocks": [
      {
        "type": "lead",
        "text": "Per le violazioni degli artt. 8, 27, 30 e 39, l’Istruttore tecnico registra i costi sostenuti dal Consorzio. Se la pratica richiede più note spese, selezionare la violazione a cui attribuire la spesa prima di aggiungere la voce."
      },
      {
        "type": "heading2",
        "id": "cap-18-nota-spese-18-1-avviare-una-nota-spese",
        "text": "18.1 Avviare una Nota spese"
      },
      {
        "type": "heading3",
        "id": "cap-18-nota-spese-it-creare-o-completare-una-nota-spese",
        "text": "Istruttore tecnico — creare o completare una Nota spese"
      },
      {
        "type": "step",
        "number": 1,
        "text": "Aprire la pratica in modifica e selezionare Nota spese. Per una nuova pratica, salvare prima i dati iniziali per abilitare Sfoglia prezzario.",
        "label": "Aprire la Nota spese"
      },
      {
        "type": "step",
        "number": 2,
        "text": "Selezionare la violazione a cui attribuire le spese. Per l’art. 30 indicare se l’attrezzatura è recuperabile e, per la riparazione, selezionare quella interessata.",
        "label": "Scegliere la violazione a cui si riferisce la spesa"
      },
      {
        "type": "step",
        "number": 3,
        "text": "Premere Sfoglia prezzario. Scegliere il listino da consultare in base al tipo (interno o regionale) e all’anno.",
        "label": "Aprire il consultatore"
      },
      {
        "type": "step",
        "number": 4,
        "text": "Nel Browser nota spese selezionare le voci, aggiungerle al carrello e premere Conferma. Per i comandi del carrello vedere il Cap. 18.3.",
        "label": "Trasferire le voci"
      },
      {
        "type": "step",
        "number": 5,
        "text": "Nella categoria di costo interessata modificare la riga, inserire una quantità positiva nell’unità di misura indicata e confermare la modifica. Per correggere una quantità intervenire sulla riga esistente. Per le tessere completare i dati previsti al Cap. 18.2.",
        "label": "Indicare le quantità"
      },
      {
        "type": "step",
        "number": 6,
        "text": "Premere Salva nella lavorazione tecnica. La conferma del carrello e la modifica delle quantità aggiornano la bozza. Dopo il salvataggio, il documento è disponibile in Anteprima.",
        "label": "Salvare la pratica"
      },
      {
        "type": "callout",
        "title": "Perché una nota spese può contenere prezzi di annualità diverse",
        "text": "Nella stessa nota spese si possono inserire voci di prezzari di anni diversi. Per ogni riga il GII conserva il prezzo e l’anno del listino di provenienza. Le righe restano consultabili nel Dettaglio pratica anche dopo la sostituzione o l’eliminazione del listino. Modificando la quantità, il GII usa il prezzo memorizzato. Eliminando e reinserendo la voce, si acquisisce il prezzo del listino selezionato."
      },
      {
        "type": "callout",
        "title": "Chi può modificare la nota spese",
        "text": "La nota spese è modificabile solo dall’Istruttore tecnico durante la sua istruttoria. Gli altri utenti autorizzati possono consultarla in sola lettura. Anche per l’Istruttore tecnico la nota è in sola lettura al di fuori di questa fase."
      },
      {
        "type": "heading2",
        "id": "cap-18-nota-spese-18-3-art-30-attrezzature-recuperabili-e-non-recuperabili",
        "text": "18.2 Art. 30: attrezzature recuperabili e non recuperabili"
      },
      {
        "type": "bullet",
        "text": "Per un’attrezzatura recuperabile registrare l’attrezzatura e selezionarla prima di aggiungere i costi di riparazione. Se sono presenti più attrezzature dello stesso tipo, distinguerle mediante la numerazione assegnata."
      },
      {
        "type": "bullet",
        "text": "Per ogni tessera elettronica inserire una matricola di cinque cifre. La matricola è univoca e non può essere ripetuta nella stessa nota spese."
      },
      {
        "type": "bullet",
        "text": "Per detrarre la cauzione, selezionare Cauzione decurtata."
      },
      {
        "type": "bullet",
        "text": "Per un’attrezzatura non recuperabile il consultatore propone Attrezzature (risarcimento Art. 30). Selezionare la voce corrispondente. L’importo deliberato comprende già l’IVA ed è escluso dalla base delle spese generali."
      },
      {
        "type": "bullet",
        "text": "Nel riepilogo la Decurtazione cauzione e il Risarcimento attrezzatura sono indicati separatamente."
      },
      {
        "type": "heading2",
        "id": "cap-18-nota-spese-18-4-browser-e-carrello",
        "text": "18.3 Browser e carrello"
      },
      {
        "type": "heading3",
        "id": "cap-18-nota-spese-selezionare-voci-dal-browser-nota-spese",
        "text": "Selezionare voci dal Browser nota spese"
      },
      {
        "type": "step",
        "number": 1,
        "text": "Al primo accesso scegliere il tipo e l’anno nel menu Prezzario. Sono disponibili al massimo un listino interno e uno regionale attivi. Possono riferirsi ad anni diversi. Per i risarcimenti dell’art. 30 il GII propone il listino dedicato.\nCercare per codice o descrizione, oppure restringere la ricerca per famiglia, capitolo e sottocapitolo.",
        "label": "Scegliere il prezzario attivo"
      },
      {
        "type": "step",
        "number": 2,
        "text": "Selezionare la riga in Elenco voci e premere Aggiungi. Il carrello accetta una sola volta lo stesso codice dello stesso prezzario. Per impiegare più unità, indicare la quantità dopo il trasferimento.",
        "label": "Aggiungere una voce"
      },
      {
        "type": "step",
        "number": 3,
        "text": "Premere Voci aggiunte per aprire il carrello. I prezzi ordinari sono indicati al netto dell’IVA, ove prevista.",
        "label": "Aprire il carrello"
      },
      {
        "type": "step",
        "number": 4,
        "text": "Usare Rimuovi voce per togliere una riga oppure Svuota elenco per cancellare l’intero contenuto del carrello. Le righe già inserite nella nota restano invariate.",
        "label": "Correggere la selezione"
      },
      {
        "type": "step",
        "number": 5,
        "text": "Premere Conferma e attendere la fine del calcolo IVA. Il numero tra parentesi indica le voci del carrello. Se il calcolo si interrompe, leggere il messaggio e seguire le indicazioni del Cap. 18.5. Annulla riporta alla pratica senza trasferire le voci.\nSe il codice è già presente per la stessa violazione e per la stessa attrezzatura, il GII evita di duplicare la riga ordinaria. Le tessere elettroniche si distinguono mediante la matricola.",
        "label": "Confermare o annullare"
      },
      {
        "type": "heading2",
        "id": "cap-18-calcolo-iva",
        "text": "18.4 Prezzi finiti, IVA e spese generali"
      },
      {
        "type": "paragraph",
        "text": "Alla conferma del carrello il GII calcola il prezzo da riportare nella nota spese e nel PDF. L’operatore indica le quantità senza aggiungere l’IVA manualmente. Il documento mostra direttamente il prezzo finito."
      },
      {
        "type": "table",
        "headers": [
          "Voce",
          "Trattamento nella nota spese"
        ],
        "rows": [
          [
            "Voci elementari per mezzi e trasporti (AT) e materiali (PR)",
            "L’IVA si applica al prezzo netto."
          ],
          [
            "Voci elementari di manodopera consortile (RU)",
            "Il costo resta invariato."
          ],
          [
            "Prezzo analizzato, compreso il nolo a caldo",
            "Il GII esamina le componenti fino alle voci elementari e applica l’IVA una sola volta alle quote soggette."
          ],
          [
            "Risarcimento attrezzature (RA)",
            "Il GII usa l’importo già comprensivo di IVA, senza spese generali."
          ]
        ]
      },
      {
        "type": "paragraph",
        "text": "Per ciascuna componente il GII usa l’aliquota vigente al 31 dicembre dell’anno del relativo prezzario. Se un’analisi interna comprende una voce del prezzario regionale di un anno precedente, le aliquote IVA applicabili alle singole componenti possono essere diverse. Per le voci del prezzario regionale il GII usa il prezzo al netto delle spese generali e degli utili di impresa, sia nella nota spese sia nelle analisi interne."
      },
      {
        "type": "callout",
        "title": "Esempio verificato · Escavatore a caldo",
        "text": "Per un’ora di lavoro il mezzo costa 52,99 € e l’operaio 31,71 €. Con aliquota al 22% l’IVA sul mezzo è 11,6578 €. Il prezzo unitario finito è 96,3578 € e l’importo per un’ora è 96,36 €."
      },
      {
        "type": "paragraph",
        "text": "Il GII moltiplica il prezzo unitario a quattro decimali per la quantità e arrotonda l’importo della riga ai centesimi. Calcola le spese generali sul totale delle voci ordinarie, inclusa la manodopera e l’IVA già applicata. Alle spese generali non aggiunge altra IVA. Con la sola riga dell’esempio e spese generali al 15%, il totale è 96,36 € + 14,45 € = 110,81 €."
      },
      {
        "type": "callout",
        "title": "Dati conservati al salvataggio",
        "text": "Per le nuove righe ordinarie il GII registra anche prezzo unitario netto, base unitaria soggetta a IVA, aliquota e importo IVA della riga. Con più aliquote il campo dell’aliquota unica resta vuoto. Per la sola manodopera base, aliquota e imposta valgono zero. Le righe precedenti all’introduzione del calcolo possono avere i quattro campi vuoti."
      },
      {
        "type": "heading2",
        "id": "cap-18-anomalie-carrello",
        "text": "18.5 Se una voce manca o il trasferimento si interrompe"
      },
      {
        "type": "table",
        "headers": [
          "Situazione",
          "Come procedere"
        ],
        "rows": [
          [
            "Listino o voce assente",
            "Verificare tipo, anno e filtri. Chiedere al responsabile di controllare lo stato sia del listino sia della voce."
          ],
          [
            "Prezzo cambiato",
            "Rimuovere la voce dal carrello e selezionarla di nuovo dal listino aggiornato."
          ],
          [
            "Aliquota mancante o discordante",
            "Verificare con il responsabile la validità di IVA_PERC per l’anno della componente segnalata."
          ],
          [
            "Composizione non disponibile",
            "Per i semilavorati (SL) e i prodotti finiti (PF) verificare che sia presente l’analisi. Se una voce AT, SL o PF proviene da un listino eliminato, chiedere al responsabile di ricaricarlo. Per materiali (PR) e manodopera (RU) il GII può riconoscere la famiglia dal codice."
          ],
          [
            "Campi IVA mancanti al salvataggio",
            "Segnalare all’amministratore la vista di modifica indicata nel messaggio. Attendere la conferma di salvataggio prima di lasciare la pratica."
          ]
        ]
      }
    ]
  },
  {
    "id": "cap-19-prezzari-e-nuovi-prezzi",
    "order": 19,
    "title": "19. Prezzari e parametri",
    "roles": [
      "RIT",
      "RIA",
      "ADMIN"
    ],
    "blocks": [
      {
        "type": "lead",
        "text": "Il Responsabile dell’istruttoria tecnica gestisce i prezzari e i parametri della nota spese nella pagina Prezzari. Per sanzioni, riduzioni e cauzione, il Responsabile dell’istruttoria amministrativa usa la pagina Parametri sanzionatori."
      },
      {
        "type": "table",
        "headers": [
          "Scheda",
          "Quando usarla"
        ],
        "rows": [
          [
            "Caricamento",
            "Importare, attivare, esportare o eliminare un prezzario."
          ],
          [
            "Gestione",
            "Creare un’annualità del prezzario interno, modificare le voci e comporre le analisi."
          ],
          [
            "Parametri",
            "Impostare IVA, spese generali e importi per il risarcimento delle attrezzature."
          ],
          [
            "Consultazione",
            "Cercare una voce e aprirne il dettaglio, anche nei prezzari disattivati."
          ]
        ]
      },
      {
        "type": "heading2",
        "id": "cap-19-prezzari-e-nuovi-prezzi-19-1-caricare-un-prezzario-regionale",
        "text": "19.1 Caricare e gestire un prezzario"
      },
      {
        "type": "heading3",
        "id": "cap-19-prezzari-e-nuovi-prezzi-rit-admin-importare-un-prezzario",
        "text": "Importare un prezzario regionale o interno"
      },
      {
        "type": "step",
        "label": "Scegliere il file",
        "text": "In Prezzari → Caricamento premere Scegli file. Per il prezzario regionale selezionare lo ZIP originale con i CSV degli articoli e delle analisi. Per il prezzario interno selezionare il modello Excel compilato o un file esportato dal GII.",
        "number": 1
      },
      {
        "type": "step",
        "label": "Indicare la descrizione",
        "text": "Il GII ricava Tipo prezzario e Anno dai codici degli articoli. Questi due campi sono in sola lettura. Per correggere l’anno, modificare i codici nel file e selezionarlo di nuovo. In Descrizione prezzario si può modificare il nome proposto.",
        "number": 2
      },
      {
        "type": "step",
        "label": "Caricare il prezzario",
        "text": "Per rendere subito disponibile il listino nelle note spese, selezionare Attiva dopo il caricamento. Premere Carica prezzario. Se esiste già un listino dello stesso tipo e anno, il GII propone le opzioni indicate di seguito.",
        "number": 3
      },
      {
        "type": "table",
        "headers": [
          "Listino già presente",
          "Effetto della scelta"
        ],
        "rows": [
          [
            "Regionale · Sostituisci",
            "Sostituisce l’intera annualità. Se nel nuovo file manca una voce utilizzata in un’analisi interna, il GII blocca la sostituzione."
          ],
          [
            "Interno · Sostituisci",
            "Aggiunge le nuove voci e aggiorna quelle con lo stesso codice e le relative analisi. Le voci assenti dal file restano in archivio."
          ],
          [
            "Interno · Mantieni",
            "Aggiunge solo le nuove voci con le relative analisi. Conserva le voci già presenti e le loro analisi."
          ],
          [
            "Annulla",
            "Interrompe il caricamento."
          ]
        ]
      },
      {
        "type": "paragraph",
        "text": "Al termine, il riepilogo indica gli articoli e le righe di analisi caricati e gli eventuali ricalcoli. Premere Chiudi. Nell’elenco, la colonna Analisi riporta il numero di righe di analisi dell’intera annualità."
      },
      {
        "type": "heading3",
        "id": "cap-19-azioni-listino",
        "text": "Operazioni su un prezzario caricato"
      },
      {
        "type": "step",
        "label": "Attivare o disattivare un prezzario",
        "text": "Nella colonna Azioni usare l’interruttore sulla riga del prezzario. Attivando un’annualità si disattiva quella precedente dello stesso tipo per tutti gli utenti. Possono essere attivi insieme un prezzario interno e uno regionale, anche di anni diversi.",
        "number": 1
      },
      {
        "type": "step",
        "label": "Esportare una copia",
        "text": "Nella colonna Azioni premere Esporta prezzario e scegliere Excel (.xlsx) o ZIP (CSV). Il file contiene i dati registrati nel GII. Per conservare tutte le colonne originali della Regione, tenere anche lo ZIP di origine.",
        "number": 2
      },
      {
        "type": "step",
        "label": "Eliminare un prezzario",
        "text": "Disattivare il prezzario e premere Elimina prezzario. Confermare con Elimina. Se altre analisi ne utilizzano le voci, il GII indica quante sono coinvolte. Scegliere Elimina comunque per procedere o Annulla per conservare il listino. L’eliminazione è definitiva.",
        "number": 3
      },
      {
        "type": "callout",
        "title": "Effetti sulle analisi interne",
        "text": "Un prezzario regionale disattivato resta consultabile e le sue voci si possono ancora usare nelle analisi interne. Se lo si elimina, ogni riga già inserita conserva codice, descrizione, unità di misura, quantità, prezzo e importo. Il totale resta invariato. L’analisi originale non è più consultabile e la colonna Tipologia può riportare «Non disponibile»."
      },
      {
        "type": "paragraph",
        "text": "Se per calcolare l’IVA occorre l’analisi eliminata, ricaricare il prezzario di provenienza. Il GII riconosce le voci dal codice e ricalcola le analisi interne collegate in caso di variazioni. Le note spese già salvate conservano gli importi originari."
      },
      {
        "type": "heading3",
        "id": "cap-19-modello-interno",
        "text": "Compilare il modello Excel del prezzario interno"
      },
      {
        "type": "paragraph",
        "text": "In Caricamento premere Scarica modello prezzario interno. Indicare Anno del modello e premere Scarica Excel. Compilare un file per anno mantenendo i nomi dei fogli e le intestazioni. Per creare un’annualità direttamente nel GII, seguire il Cap. 19.2."
      },
      {
        "type": "table",
        "headers": [
          "Foglio",
          "Compilazione"
        ],
        "rows": [
          [
            "Classificazione",
            "Per aggiungere un capitolo, inserire quattro celle nelle colonne A–D alla fine del gruppo della famiglia, spostando le celle in basso. Indicare sigla e denominazione della famiglia, codice libero di quattro cifre e denominazione. Per i materiali (PR) i codici da 0001 a 0006 sono riservati alle voci precedenti."
          ],
          [
            "Nuovo sottocapitolo",
            "Nelle colonne F–H inserire il riferimento al capitolo (ad esempio AT.0001), il codice del sottocapitolo e la denominazione. Tenere unite le righe dello stesso capitolo. Per un nuovo gruppo usare la prima riga libera. Al caricamento le aggiunte diventano disponibili per tutte le annualità."
          ],
          [
            "Articoli",
            "Scegliere in ordine la famiglia (codice e denominazione) nel campo Tipologia, il capitolo e il sottocapitolo. I tre campi sono obbligatori. Se si cambia famiglia, scegliere di nuovo capitolo e sottocapitolo. Inserire codice univoco, articolo, unità di misura e prezzo netto. Nel codice CBSM26_AT.0001.0002.0001, 26 indica l’anno 2026, AT la famiglia, 0001 il capitolo, 0002 il sottocapitolo e 0001 il progressivo."
          ],
          [
            "Articoli · campi facoltativi",
            "Si possono indicare CIG, RUP, data del contratto, anno di gara, fornitore e codice articolo contrattuale. Formattare CIG e codice contrattuale come testo. In Attivo inserire 1 per attivare la voce o 0 per disattivarla. Se il campo è vuoto, il GII usa 1. Nelle esportazioni da ricaricare conservare le Note."
          ],
          [
            "Analisi",
            "Inserire una riga per componente. In Codice analisi indicare la voce del foglio Articoli di cui si calcola il prezzo. In Codice dettaglio indicare la componente utilizzata. Compilare descrizione, unità di misura, quantità, prezzo unitario e importo. Se tutte le voci sono elementari, lasciare solo le intestazioni."
          ]
        ]
      },
      {
        "type": "paragraph",
        "text": "Inserire prezzi non negativi, al netto dell’IVA, senza aggiungere spese generali o utili d’impresa. Per ogni componente moltiplicare la quantità, maggiore di zero, per il prezzo unitario. La somma degli importi deve coincidere con il prezzo della voce nel foglio Articoli. Se si usano formule, ricalcolare il foglio e salvare il file prima di caricarlo."
      },
      {
        "type": "heading2",
        "id": "cap-19-prezzari-e-nuovi-prezzi-19-2-creare-un-nuovo-prezzo",
        "text": "19.2 Creare una voce del prezzario interno"
      },
      {
        "type": "paragraph",
        "text": "In Prezzari → Gestione scegliere l’anno nel campo Anno prezzario e premere Nuovo prezzo. Se il pulsante è disabilitato perché è già selezionata una voce, premere × in Seleziona voce."
      },
      {
        "type": "callout",
        "title": "Creare un’annualità senza importare un file",
        "text": "In Anno prezzario scegliere + Nuova annualità. Indicare l’anno nel modulo della nuova voce. Il GII crea il prezzario al primo salvataggio. Se è già attivo un altro prezzario interno, il nuovo listino resta disattivato. Dopo il salvataggio non si può cambiare l’anno della voce."
      },
      {
        "type": "heading3",
        "id": "cap-19-prezzari-e-nuovi-prezzi-rit-admin-creare-un-nuovo-prezzo-elementare",
        "text": "Creare un prezzo elementare"
      },
      {
        "type": "step",
        "label": "Scegliere la tipologia",
        "text": "In Tipologia di prezzo selezionare ELEMENTARE per inserire direttamente il prezzo unitario.",
        "number": 1
      },
      {
        "type": "step",
        "label": "Assegnare la voce a un capitolo",
        "text": "Selezionare Famiglia, Capitolo e Sottocapitolo. Per creare un livello scegliere + Nuovo capitolo o + Nuovo sottocapitolo e indicarne il nome. Il GII genera il codice articolo. I nuovi capitoli e sottocapitoli sono disponibili per tutte le annualità e nei modelli Excel scaricati successivamente.",
        "number": 2
      },
      {
        "type": "step",
        "label": "Inserire il prezzo",
        "text": "Compilare Descrizione e Unità di misura. In Prezzo unitario (€) indicare il prezzo di una sola unità al netto dell’IVA. Le Note sono facoltative. Per inserire i dati del contratto aprire Riferimenti contrattuali.",
        "number": 3
      },
      {
        "type": "step",
        "label": "Salvare la voce",
        "text": "Premere Salva. La nuova voce elementare è attiva. Per disattivarla usare l’interruttore Stato.",
        "number": 4
      },
      {
        "type": "callout",
        "title": "Semilavorati e prodotti finiti",
        "text": "Per inserire un semilavorato o un prodotto finito in una nota spese, il GII deve poter distinguere il costo della manodopera dalle altre componenti. Se manca l’analisi, il GII blocca il calcolo dell’IVA."
      },
      {
        "type": "heading3",
        "id": "cap-19-prezzari-e-nuovi-prezzi-rit-admin-creare-un-nuovo-prezzo-analizzato",
        "text": "Creare un prezzo analizzato"
      },
      {
        "type": "step",
        "label": "Inserire i dati della voce",
        "text": "In Gestione scegliere l’anno, premere Nuovo prezzo e selezionare ANALIZZATA in Tipologia di prezzo. Compilare Famiglia, Capitolo, Sottocapitolo, Descrizione e Unità di misura. Il GII calcola il prezzo unitario sommando gli importi delle righe di analisi.",
        "number": 1
      },
      {
        "type": "step",
        "label": "Salvare la voce e aprire la prima riga",
        "text": "Premere Salva. La voce resta disattivata durante la compilazione. In Righe di analisi premere Nuova riga.",
        "number": 2
      },
      {
        "type": "step",
        "label": "Scegliere il prezzario di origine",
        "text": "Per utilizzare una voce interna lasciare INTERNO nel campo Origine. L’anno coincide con quello della voce in preparazione e non è modificabile. Per una voce del prezzario regionale scegliere REGIONALE e selezionare Anno prezzario. Si può usare anche un’annualità precedente o disattivata. Le stesse regole sulle annualità valgono per le analisi importate.",
        "number": 3
      },
      {
        "type": "step",
        "label": "Cercare la componente",
        "text": "In Cerca voce sorgente digitare almeno due caratteri del codice o della descrizione e selezionare la voce. Per i codici CBSM scegliere l’origine INTERNO, per i codici SAR scegliere REGIONALE.",
        "number": 4
      },
      {
        "type": "step",
        "label": "Aggiungere la riga",
        "text": "In Quantità indicare quante unità della componente occorrono per una sola unità della voce analizzata. Inserire un valore maggiore di zero e premere Aggiungi. Ripetere da Nuova riga per ciascuna componente.",
        "number": 5
      },
      {
        "type": "step",
        "label": "Attivare la voce",
        "text": "Azionare l’interruttore Stato e confermare con Riattiva. Per selezionare la voce nella nota spese devono essere attivi sia la voce sia il prezzario interno della relativa annualità.",
        "number": 6
      },
      {
        "type": "callout",
        "title": "Quali voci si possono aggiungere",
        "text": "La colonna Tipologia distingue le voci elementari da quelle analizzate. Una voce disattivata resta consultabile ma non si può aggiungere a una nuova analisi. Una voce non può includere sé stessa, neppure attraverso altre analisi."
      },
      {
        "type": "heading2",
        "id": "cap-19-prezzari-e-nuovi-prezzi-19-3-modificare-voci-interne",
        "text": "19.3 Modificare le voci del prezzario interno"
      },
      {
        "type": "heading3",
        "id": "cap-19-prezzari-e-nuovi-prezzi-rit-admin-modificare-un-nuovo-prezzo-esistente",
        "text": "Modificare una voce importata o creata nel GII"
      },
      {
        "type": "step",
        "label": "Selezionare la voce",
        "text": "In Prezzari → Gestione scegliere Anno prezzario. Usare Famiglia, Tipologia di prezzo o Cerca voce per restringere l’elenco. Scegliere la voce in Seleziona voce.",
        "number": 1
      },
      {
        "type": "step",
        "label": "Modificare i dati della voce",
        "text": "Premere Modifica voce. Si possono aggiornare descrizione, unità di misura, note e riferimenti contrattuali. Per una voce elementare si può modificare anche il prezzo netto. Cambiando famiglia, capitolo o sottocapitolo il GII genera un nuovo codice. Premere Salva modifiche.",
        "number": 2
      },
      {
        "type": "step",
        "label": "Modificare un prezzo analizzato",
        "text": "In Righe di analisi selezionare la componente, premere Modifica riga e confermare con Aggiorna. Per rimuoverla usare Elimina riga. Le frecce nella colonna Ordina spostano la riga. Finché sono presenti righe di analisi, la voce non può diventare elementare.",
        "number": 3
      },
      {
        "type": "callout",
        "title": "Ricalcolo dei prezzi",
        "text": "Il GII aggiorna i riferimenti e ricalcola le analisi interne che utilizzano la voce, anche indirettamente. Se cambia l’unità di misura, le quantità restano invariate. Per adeguarle usare Modifica riga nelle analisi interessate. I prezzari regionali e le note spese già salvate restano invariati."
      },
      {
        "type": "step",
        "label": "Disattivare o eliminare la voce",
        "text": "Per sospenderne l’uso, azionare l’interruttore Stato e confermare con Disattiva. Per eliminarla definitivamente insieme alle sue righe di analisi, premere Elimina voce e confermare. Se altre analisi utilizzano la voce, rimuoverla prima dalle relative righe.",
        "number": 4
      },
      {
        "type": "heading2",
        "id": "cap-19-prezzari-e-nuovi-prezzi-19-4-parametri",
        "text": "19.4 Parametri"
      },
      {
        "type": "paragraph",
        "text": "Per le aliquote e gli importi delle attrezzature aprire Prezzari → Parametri. Per sanzioni, riduzioni e cauzione aprire Parametri sanzionatori e selezionare la categoria interessata."
      },
      {
        "type": "heading3",
        "id": "cap-19-classificazione-consortile",
        "text": "Gestire la classificazione consortile"
      },
      {
        "type": "paragraph",
        "text": "In Prezzari → Parametri aprire Classificazione e scegliere la famiglia. Il repertorio è comune a tutte le annualità e può contenere capitoli e sottocapitoli senza articoli associati. Il filtro Stato mostra inizialmente le classificazioni attive. Selezionare Disattivati per visualizzare quelle escluse dalle nuove selezioni, oppure Tutti per consultare l’intera classificazione della famiglia."
      },
      {
        "type": "paragraph",
        "text": "Premere + Capitolo per creare un capitolo. Per creare un sottocapitolo selezionare il capitolo e premere + Sottocapitolo. Indicare la denominazione e confermare. Il GII assegna il codice."
      },
      {
        "type": "paragraph",
        "text": "Nella colonna Azioni premere l’icona Modifica della riga interessata per cambiarne la denominazione. Il codice rimane invariato. La nuova denominazione è disponibile per le nuove voci, mentre le voci già registrate conservano i propri dati."
      },
      {
        "type": "paragraph",
        "text": "Disattivare il toggle nella colonna Azioni per escludere una classificazione dalle nuove selezioni e dai modelli Excel scaricati successivamente. Disattivando un capitolo si escludono anche i suoi sottocapitoli, i cui toggle risultano disattivati e non modificabili. Riattivando il capitolo si ripristina lo stato individuale di ciascun sottocapitolo. Le voci già registrate rimangono in archivio."
      },
      {
        "type": "paragraph",
        "text": "Premere l’icona Elimina nella colonna Azioni per rimuovere una classificazione non associata a voci di prezzario o a note spese conservate di alcuna annualità. Un capitolo può essere eliminato quando non contiene sottocapitoli. La disattivazione non è un requisito per l’eliminazione."
      },
      {
        "type": "paragraph",
        "text": "Le nuove classificazioni introdotte nel modello XLSX vengono registrate durante il caricamento e sono disponibili per tutte le annualità. L’omissione di capitoli o sottocapitoli dal file Excel non li elimina dal GII. Per rinominare, disattivare o eliminare una classificazione già registrata utilizzare la scheda Classificazione."
      },
      {
        "type": "heading3",
        "id": "cap-19-prezzari-e-nuovi-prezzi-creare-o-modificare-un-parametro",
        "text": "Inserire e aggiornare i parametri"
      },
      {
        "type": "step",
        "label": "Aprire il modulo",
        "text": "Nella scheda interessata premere Nuovo parametro. Per intervenire su un parametro esistente premere Modifica parametro sulla sua riga.",
        "number": 1
      },
      {
        "type": "step",
        "label": "Nota spese · impostare IVA o spese generali",
        "text": "Nella scheda Nota spese inserire «Aliquota IVA» o «Spese generali» in Descrizione parametro. Il GII genera rispettivamente i codici IVA_PERC e SPESE_GENERALI_PERC. In Aliquota (%) digitare il numero senza il simbolo della percentuale, ad esempio 22 o 15.",
        "number": 2
      },
      {
        "type": "step",
        "label": "Attrezzature · inserire il risarcimento",
        "text": "Nella scheda Attrezzature scegliere Tipo di attrezzatura. Il GII compila la descrizione. In Valore unitario (€) inserire l’importo deliberato per il risarcimento, comprensivo di IVA. A questo importo non si aggiungono spese generali.",
        "number": 3
      },
      {
        "type": "step",
        "label": "Parametri sanzionatori · inserire un valore",
        "text": "Scegliere la categoria del parametro e compilare Descrizione parametro. Inserire il valore nel campo numerico o testuale previsto per il parametro.",
        "number": 4
      },
      {
        "type": "step",
        "label": "Salvare il parametro",
        "text": "Indicare Anno e Valido da. Lasciare Valido a vuoto se non è prevista una scadenza. Impostare Attivo e premere Salva per un nuovo parametro o Aggiorna per una modifica.",
        "number": 5
      },
      {
        "type": "step",
        "label": "Esportare l’elenco",
        "text": "Premere Esporta CSV nella scheda interessata.",
        "number": 6
      },
      {
        "type": "callout",
        "title": "Registrare una variazione dell’IVA",
        "text": "Aprire il parametro precedente. In Valido a inserire il giorno prima della nuova decorrenza e premere Aggiorna. Lasciare attivo il periodo precedente per i prezzari degli anni passati. Creare un nuovo parametro con la nuova aliquota. Anno deve coincidere con l’anno di Valido da. Il GII impedisce la sovrapposizione di periodi IVA attivi."
      },
      {
        "type": "paragraph",
        "text": "Per ogni componente il GII applica l’aliquota IVA valida al 31 dicembre dell’anno del prezzario di provenienza. Per le spese generali usa la percentuale attiva più recente. Il Cap. 18.4 descrive il calcolo nella nota spese."
      },
      {
        "type": "heading2",
        "id": "cap-19-prezzari-e-nuovi-prezzi-19-5-consultazione-prezzari",
        "text": "19.5 Consultazione prezzari"
      },
      {
        "type": "heading3",
        "id": "cap-19-prezzari-e-nuovi-prezzi-consultare-una-voce-di-prezzario",
        "text": "Cercare una voce e aprire il dettaglio"
      },
      {
        "type": "step",
        "label": "Scegliere il listino",
        "text": "In Prezzari → Consultazione aprire il menu Prezzario e scegliere il tipo e l’anno. L’elenco comprende anche i listini disattivati. Per gli importi dell’art. 30 selezionare Attrezzature (risarcimento Art.30).",
        "number": 1
      },
      {
        "type": "step",
        "label": "Cercare una voce",
        "text": "Nel campo Cerca digitare il codice o parte della descrizione. Per cancellare il testo premere ×.",
        "number": 2
      },
      {
        "type": "step",
        "label": "Filtrare per capitolo",
        "text": "Nel pannello Navigazione livelli selezionare il ramo desiderato. Per rimuovere il filtro sul capitolo scegliere Tutte le voci.",
        "number": 3
      },
      {
        "type": "step",
        "label": "Ordinare le voci",
        "text": "In Elenco voci premere l’intestazione Codice, Descrizione, UM o Prezzo. Premere di nuovo la stessa intestazione per invertire l’ordine. Per tornare all’ordine iniziale usare Ripristina ordinamento predefinito.",
        "number": 4
      },
      {
        "type": "step",
        "label": "Consultare il dettaglio",
        "text": "In Elenco voci selezionare una riga per visualizzare descrizione, unità di misura e prezzo. Per le voci interne sono disponibili anche gli eventuali riferimenti contrattuali. Per le voci analizzate il dettaglio riporta componenti, quantità e importi.",
        "number": 5
      },
      {
        "type": "paragraph",
        "text": "Per aggiungere una voce alla nota spese, aprire la pratica e usare Sfoglia prezzario nella scheda Nota spese, come descritto nel Cap. 18.3."
      }
    ]
  },
  {
    "id": "cap-20-mappa",
    "order": 20,
    "title": "20. Mappa",
    "roles": [
      "*"
    ],
    "blocks": [
      {
        "type": "lead",
        "text": "La vista Mappa consente di consultare il territorio attraverso tre ricerche: Dati catastali, Opere CBSM e Infrazioni."
      },
      {
        "type": "heading2",
        "id": "cap-20-mappa-20-1-dati-catastali",
        "text": "20.1 Dati catastali"
      },
      {
        "type": "heading3",
        "id": "cap-20-mappa-cercare-una-particella-catastale",
        "text": "Cercare una particella catastale"
      },
      {
        "type": "step",
        "number": 1,
        "text": "Aprire la vista Mappa e selezionare la ricerca Dati catastali.",
        "label": "Aprire Dati catastali"
      },
      {
        "type": "step",
        "number": 2,
        "text": "Aprire il menu a tendina Comune e selezionare il Comune, che è un criterio obbligatorio.",
        "label": "Selezionare il Comune"
      },
      {
        "type": "step",
        "number": 3,
        "text": "Restringere progressivamente la ricerca con i menu a tendina Sezione, Foglio e Mappale. I menu sono collegati tra loro: ciascuno mostra soltanto i valori compatibili con le scelte effettuate nei menu precedenti.",
        "label": "Impostare Sezione, Foglio e Mappale"
      },
      {
        "type": "step",
        "number": 4,
        "text": "Eseguire la ricerca della particella catastale."
      },
      {
        "type": "step",
        "number": 5,
        "text": "Consultare i risultati e la particella evidenziata sulla mappa. Prima di eseguire una nuova ricerca, cancellare i criteri impostati con il pulsante Annulla.",
        "label": "Consultare i risultati"
      },
      {
        "type": "heading2",
        "id": "cap-20-mappa-20-2-opere-cbsm",
        "text": "20.2 Opere CBSM"
      },
      {
        "type": "heading3",
        "id": "cap-20-mappa-cercare-un-opera",
        "text": "Cercare un’opera"
      },
      {
        "type": "step",
        "number": 1,
        "text": "Selezionare la ricerca Opere CBSM.",
        "label": "Aprire Opere CBSM"
      },
      {
        "type": "step",
        "number": 2,
        "text": "Impostare uno o più criteri tra Stato, Tipo e Nome. Anche in questo caso i menu a tendina sono collegati tra loro e mostrano soltanto i valori compatibili con le scelte già effettuate.",
        "label": "Impostare i criteri di ricerca"
      },
      {
        "type": "step",
        "number": 3,
        "text": "Eseguire la ricerca delle opere che corrispondono ai criteri impostati."
      },
      {
        "type": "heading2",
        "id": "cap-20-mappa-20-3-infrazioni",
        "text": "20.3 Infrazioni"
      },
      {
        "type": "heading3",
        "id": "cap-20-mappa-cercare-una-pratica-sulla-mappa",
        "text": "Cercare una pratica sulla mappa"
      },
      {
        "type": "step",
        "number": 1,
        "text": "Selezionare la ricerca Infrazioni.",
        "label": "Aprire Infrazioni"
      },
      {
        "type": "step",
        "number": 2,
        "text": "Impostare i criteri di interesse tra Articolo violato, Tipo pratica, Numero pratica, Anno, Nominativo / Ragione sociale e CF / P. IVA. Se il Tipo pratica resta impostato su Tutti e non viene indicato alcun altro criterio, la ricerca restituisce tutte le pratiche che l’utente è autorizzato a vedere.",
        "label": "Impostare i criteri"
      },
      {
        "type": "step",
        "number": 3,
        "text": "Per cercare una pratica in base al numero, aprire il menu a tendina Tipo pratica e selezionare il tipo di pratica di interesse, fra Rilevazione, Rapporto tecnico e Atto di accertamento; quindi scrivere il numero nel campo Numero pratica e, se utile, l’anno nel campo Anno.",
        "label": "Cercare per numero"
      },
      {
        "type": "bullet",
        "text": "Il numero della pratica deve essere scritto con le sole cifre. La ricerca avviene sul numero esatto e non su parte di esso: scrivendo 8 viene trovata la pratica numero 8, ma non le pratiche 18 o 81. Per le rilevazioni l’anno da indicare è quello della data di rilevazione; per i rapporti tecnici e gli atti di accertamento è l’anno che compare nel numero della pratica (ad esempio 2026 nel numero R-25/2026)."
      },
      {
        "type": "bullet",
        "text": "Se nel menu a tendina Tipo pratica si seleziona Rapporto tecnico o Atto di accertamento senza indicare alcun numero, la ricerca restituisce tutte le pratiche per le quali è stato redatto, rispettivamente, un rapporto tecnico o un atto di accertamento."
      },
      {
        "type": "bullet",
        "text": "Il menu a tendina Articolo violato contiene soltanto gli articoli le cui violazioni prevedono la geolocalizzazione, cioè l’indicazione della posizione sulla mappa."
      },
      {
        "type": "step",
        "number": 4,
        "text": "Eseguire la ricerca con il pulsante Cerca.",
        "label": "Eseguire la ricerca"
      },
      {
        "type": "step",
        "number": 5,
        "text": "Leggere il messaggio che compare sotto i campi di ricerca. Il messaggio indica quante pratiche sono state trovate e, se alcune pratiche non sono visualizzate sulla mappa, ne spiega il motivo; ad esempio: “26 pratiche trovate: 19 visualizzate in mappa perché le loro violazioni prevedono la geolocalizzazione, 7 non visualizzate perché le loro violazioni non la prevedono.” Quando i risultati sono molto numerosi, il messaggio indica anche quante pratiche sono effettivamente visualizzate sulla mappa.",
        "label": "Leggere l’esito della ricerca"
      },
      {
        "type": "step",
        "number": 6,
        "text": "Prima di eseguire una nuova ricerca, cancellare i criteri precedenti con il pulsante Annulla.",
        "label": "Azzerare la ricerca"
      },
      {
        "type": "callout",
        "title": "Attenzione",
        "text": "La ricerca Infrazioni restituisce soltanto le pratiche che l’utente è autorizzato a vedere in base al proprio ruolo."
      }
    ]
  },
  {
    "id": "cap-21-dashboard-e-report",
    "order": 21,
    "title": "21. Dashboard e Report",
    "roles": [
      "*"
    ],
    "blocks": [
      {
        "type": "heading2",
        "id": "cap-21-dashboard-e-report-21-1-dashboard",
        "text": "21.1 Dashboard"
      },
      {
        "type": "paragraph",
        "text": "La Dashboard considera soltanto le pratiche che l’utente è autorizzato a vedere in base al proprio ruolo. È organizzata in due schede: Stato operativo e Statistiche."
      },
      {
        "type": "bullet",
        "text": "Stato operativo: mostra il numero delle pratiche di competenza, delle pratiche In attesa mia e In attesa di altri, delle pratiche ferme da oltre 15 giorni e delle pratiche in fase sanzionatoria, oltre alla distribuzione delle pratiche per fase di lavorazione, per ruolo competente e per stato delle attività."
      },
      {
        "type": "bullet",
        "text": "Statistiche: consente di scegliere un periodo, di filtrare i dati per Settore e per tipologia di infrazione e di analizzare la distribuzione delle pratiche per Settore e per tipologia, l’andamento nel tempo, la distribuzione per fase e per ruolo competente, le pratiche critiche e la sintesi operativa."
      },
      {
        "type": "bullet",
        "text": "Il pulsante Aggiorna, con l’icona delle frecce circolari, ricarica i dati; il pulsante Azzera filtri elimina i filtri selezionati nella scheda Statistiche."
      },
      {
        "type": "bullet",
        "text": "Nella scheda Statistiche il pulsante Esporta CSV delle statistiche, con l’icona della freccia che esce dal vassoio, scarica in un file CSV i dati riepilogativi visualizzati, calcolati sul periodo e sui filtri impostati: indicatori, pratiche per Settore, per tipologia di infrazione, per fase e per ruolo competente, andamento delle rilevazioni. L’elenco delle singole pratiche si esporta invece dal Report."
      },
      {
        "type": "heading3",
        "id": "cap-21-dashboard-e-report-usare-la-dashboard-per-il-lavoro-quotidiano",
        "text": "Utilizzare la Dashboard per il lavoro quotidiano"
      },
      {
        "type": "step",
        "number": 1,
        "text": "Aprire la Dashboard e restare sulla scheda Stato operativo per verificare il carico di lavoro corrente.",
        "label": "Aprire lo Stato operativo"
      },
      {
        "type": "step",
        "number": 2,
        "text": "Controllare le pratiche In attesa mia e le pratiche ferme da oltre 15 giorni per individuare quelle da lavorare con priorità.",
        "label": "Individuare le priorità operative"
      },
      {
        "type": "step",
        "number": 3,
        "text": "Utilizzare la scheda Statistiche quando occorre analizzare le pratiche per periodo, per Settore o per tipologia di infrazione.",
        "label": "Aprire le Statistiche"
      },
      {
        "type": "step",
        "number": 4,
        "text": "Fare clic su un Settore o su una tipologia di infrazione nei grafici per restringere l’analisi; utilizzare il pulsante Azzera filtri per tornare all’insieme completo dei dati disponibili.",
        "label": "Filtrare le statistiche"
      },
      {
        "type": "step",
        "number": 5,
        "text": "Utilizzare il pulsante Aggiorna quando è necessario ricaricare i dati dopo lavorazioni recenti. Nella scheda Statistiche utilizzare il pulsante Esporta CSV delle statistiche per riportare i dati in un foglio elettronico.",
        "label": "Aggiornare i dati"
      },
      {
        "type": "heading2",
        "id": "cap-21-dashboard-e-report-21-2-report-pratiche",
        "text": "21.2 Report pratiche"
      },
      {
        "type": "heading3",
        "id": "cap-21-dashboard-e-report-consultare-ed-esportare-il-report",
        "text": "Consultare ed esportare il Report"
      },
      {
        "type": "step",
        "number": 1,
        "text": "Aprire la vista Report.",
        "label": "Aprire il Report"
      },
      {
        "type": "step",
        "number": 2,
        "text": "Impostare uno o più filtri tra Tipo, Numero, Origine, Area, Settore, Dal/Al, Situazione, Fase procedimentale e Competenza attuale.",
        "label": "Impostare i filtri"
      },
      {
        "type": "step",
        "number": 3,
        "text": "Se utile, aprire il menu a tendina Situazione e selezionare In attesa mia, In attesa di altri, Ferme oppure Fase sanzionatoria.",
        "label": "Scegliere la Situazione"
      },
      {
        "type": "step",
        "number": 4,
        "text": "Consultare la tabella Sintesi procedimentale, che riporta le colonne N. rilevazione, Origine, Data rilevazione, Area, Settore, N. rapporto, Istruttore tecnico, N. atto, Istruttore amministrativo, Fase procedimentale, Competenza attuale, Ultimo aggiornamento e Giorni di fermo. La colonna Origine indica TR per le rilevazioni del Tecnico rilevatore e IT per le pratiche create dall’Istruttore tecnico; passando il mouse sulla cella compare la descrizione per esteso.",
        "label": "Consultare la Sintesi procedimentale"
      },
      {
        "type": "step",
        "number": 5,
        "text": "Per ordinare la tabella, fare clic sull’intestazione della colonna di interesse; per ripristinare l’ordinamento iniziale utilizzare il pulsante ↺.",
        "label": "Ordinare il Report"
      },
      {
        "type": "step",
        "number": 6,
        "text": "Per scaricare i dati filtrati utilizzare il pulsante Esporta CSV, con l’icona della freccia che esce dal vassoio. Il file contiene le stesse colonne della tabella, utilizza il punto e virgola come separatore e può essere aperto con Excel o con un altro foglio elettronico. Il pulsante Aggiorna, con l’icona delle frecce circolari, ricarica i dati.",
        "label": "Esportare il CSV"
      },
      {
        "type": "step",
        "number": 7,
        "text": "Per eliminare tutti i filtri e tornare all’elenco completo delle pratiche di competenza, utilizzare il pulsante Pulisci filtri, con l’icona dell’imbuto barrato, posto a destra dei filtri. Il pulsante è attivo soltanto quando è impostato almeno un filtro.",
        "label": "Azzerare i filtri"
      }
    ]
  },
  {
    "id": "cap-22-rubrica-e-regolamento-irriguo",
    "order": 22,
    "title": "22. Rubrica e Regolamento irriguo",
    "roles": [
      "*"
    ],
    "blocks": [
      {
        "type": "heading2",
        "id": "cap-22-rubrica-e-regolamento-irriguo-22-1-rubrica",
        "text": "22.1 Rubrica"
      },
      {
        "type": "lead",
        "text": "La Rubrica è gestita dal Responsabile dell’istruttoria amministrativa e contiene due elenchi distinti: i destinatari delle e-mail e i firmatari autorizzati. Le persone già registrate come utenti del gestionale possono essere riutilizzate, senza inserirle una seconda volta."
      },
      {
        "type": "heading3",
        "id": "cap-22-rubrica-e-regolamento-irriguo-aggiungere-un-destinatario-e-mail",
        "text": "Aggiungere un destinatario e-mail"
      },
      {
        "type": "step",
        "number": 1,
        "text": "Aprire la vista Rubrica, selezionare la sezione Destinatari e-mail e utilizzare il comando Aggiungi destinatario.",
        "label": "Aggiungere un destinatario"
      },
      {
        "type": "step",
        "number": 2,
        "text": "Nel menu a tendina Tipo selezionare Persona fisica oppure Altro. Per una persona fisica compilare Nome e Cognome; per il tipo Altro compilare il campo Denominazione.",
        "label": "Scegliere il tipo di destinatario"
      },
      {
        "type": "step",
        "number": 3,
        "text": "Compilare i campi E-mail e Utilizzo. Gli utilizzi predefiniti sono Destinatario determina, Copia conoscenza determina e Destinatario protocollo.",
        "label": "Compilare e-mail e utilizzo"
      },
      {
        "type": "step",
        "number": 4,
        "text": "Quando il gestionale rileva una persona con lo stesso nome e cognome, verificare se si tratta della stessa persona: in caso affermativo riutilizzare la persona già presente, altrimenti confermare l’inserimento di una persona distinta. Quando richiesto, la data di nascita consente di distinguere le due persone.",
        "label": "Gestire un eventuale omonimo"
      },
      {
        "type": "step",
        "number": 5,
        "text": "Salvare il destinatario e-mail.",
        "label": "Salvare il destinatario"
      },
      {
        "type": "callout",
        "title": "Attenzione",
        "text": "Alcuni utilizzi possono avere un solo destinatario attivo: se il gestionale rileva più destinatari attivi per lo stesso utilizzo, lo segnala e chiede di correggere la situazione."
      },
      {
        "type": "heading3",
        "id": "cap-22-rubrica-e-regolamento-irriguo-aggiungere-un-firmatario",
        "text": "Aggiungere un firmatario"
      },
      {
        "type": "step",
        "number": 1,
        "text": "Aprire la vista Rubrica, selezionare la sezione Firmatari e utilizzare il comando Aggiungi firmatario.",
        "label": "Aggiungere un firmatario"
      },
      {
        "type": "step",
        "number": 2,
        "text": "Nel menu a tendina Titolo selezionare il titolo e compilare Nome e Cognome.",
        "label": "Compilare titolo e nominativo"
      },
      {
        "type": "step",
        "number": 3,
        "text": "Compilare la Data di nascita quando è necessaria per distinguere persone con lo stesso nome e cognome.",
        "label": "Gestire un eventuale omonimo"
      },
      {
        "type": "step",
        "number": 4,
        "text": "Salvare il firmatario."
      },
      {
        "type": "callout",
        "title": "Rimozione dalla Rubrica",
        "text": "La rimozione di una persona da uno dei due elenchi della Rubrica non elimina la persona se questa è ancora registrata come utente del gestionale o se compare nell’altro elenco della Rubrica."
      },
      {
        "type": "heading2",
        "id": "cap-22-rubrica-e-regolamento-irriguo-22-2-regolamento-irriguo",
        "text": "22.2 Regolamento irriguo"
      },
      {
        "type": "heading3",
        "id": "cap-22-rubrica-e-regolamento-irriguo-cercare-e-consultare-il-regolamento",
        "text": "Cercare e consultare il Regolamento"
      },
      {
        "type": "step",
        "number": 1,
        "text": "Aprire la vista Regolamento irriguo.",
        "label": "Aprire il Regolamento irriguo"
      },
      {
        "type": "step",
        "number": 2,
        "text": "Scrivere nel campo Cerca una parola oppure il numero di un articolo.",
        "label": "Cercare nel Regolamento"
      },
      {
        "type": "step",
        "number": 3,
        "text": "In alternativa, aprire o chiudere le sezioni dell’Indice regolamento e selezionare l’articolo desiderato.",
        "label": "Navigare l’indice"
      },
      {
        "type": "step",
        "number": 4,
        "text": "Leggere il testo dell’articolo nel pannello di destra. I riferimenti ad altri articoli presenti nel testo possono essere utilizzati come collegamenti per aprire l’articolo citato.",
        "label": "Leggere l’articolo"
      },
      {
        "type": "step",
        "number": 5,
        "text": "Utilizzare i comandi Articolo precedente e Articolo successivo per scorrere gli articoli in sequenza.",
        "label": "Passare all’articolo precedente o successivo"
      },
      {
        "type": "step",
        "number": 6,
        "text": "Utilizzare i comandi Reimposta indice o Pulisci ricerca quando si vuole tornare alla visualizzazione completa.",
        "label": "Reimpostare indice o ricerca"
      },
      {
        "type": "step",
        "number": 7,
        "text": "Per consultare il documento completo utilizzare, se disponibile, il comando Apri il testo integrale (PDF).",
        "label": "Aprire il PDF completo"
      }
    ]
  },
  {
    "id": "cap-23-gestione-utenti",
    "order": 23,
    "title": "23. Gestione utenti",
    "roles": [
      "ADMIN"
    ],
    "blocks": [
      {
        "type": "lead",
        "text": "Per essere abilitato all’utilizzo del gestionale, l’utente deve disporre di un account attivo nell’organizzazione ArcGIS Online del Consorzio. Una volta verificata questa condizione, l’Amministratore del sistema registra l’utente nel gestionale e gli associa il ruolo e l’ambito di competenza previsti. Quando il ruolo lo richiede, il gestionale associa inoltre automaticamente l’utente al gruppo ArcGIS Online necessario per accedere alle relative funzioni."
      },
      {
        "type": "heading2",
        "id": "cap-23-gestione-utenti-23-1-creare-un-nuovo-utente-gestionale",
        "text": "23.1 Creare un nuovo utente gestionale"
      },
      {
        "type": "heading3",
        "id": "cap-23-gestione-utenti-admin-aggiungere-un-utente",
        "text": "Amministratore del sistema — aggiungere un utente"
      },
      {
        "type": "step",
        "number": 1,
        "text": "Verificare che la persona sia già registrata come membro dell’organizzazione ArcGIS Online del Consorzio.",
        "label": "Verificare l’account ArcGIS Online"
      },
      {
        "type": "step",
        "number": 2,
        "text": "Aprire la vista Gestione utenti e utilizzare il comando Nuovo utente.",
        "label": "Avviare la creazione dell’utente"
      },
      {
        "type": "step",
        "number": 3,
        "text": "Cercare la persona scrivendo il nome, il cognome, il nome utente o l’indirizzo e-mail, quindi utilizzare il comando Seleziona sulla riga del membro corretto. Le persone già registrate nel gestionale e gli account disabilitati sono segnalati e non possono essere selezionati come nuovo utente.",
        "label": "Selezionare la persona"
      },
      {
        "type": "step",
        "number": 4,
        "text": "Controllare i dati identificativi proposti dal gestionale, che vengono letti dall’account ArcGIS Online.",
        "label": "Verificare i dati identificativi"
      },
      {
        "type": "step",
        "number": 5,
        "text": "Nella sezione Assegnazione gestionale aprire il menu a tendina Ruolo e selezionare il ruolo da attribuire all’utente.",
        "label": "Assegnare il ruolo"
      },
      {
        "type": "step",
        "number": 6,
        "text": "Compilare i campi Area e Settore quando sono richiesti. Per alcuni ruoli questi valori sono impostati automaticamente o sono fissi. Il Tecnico rilevatore viene registrato indicando soltanto l’Area.",
        "label": "Definire l’ambito di competenza"
      },
      {
        "type": "step",
        "number": 7,
        "text": "Controllare il Gruppo ArcGIS Online calcolato dal gestionale in base al ruolo e all’ambito selezionati.",
        "label": "Verificare il gruppo calcolato"
      },
      {
        "type": "step",
        "number": 8,
        "text": "Salvare l’utente. Se per il ruolo è previsto un gruppo ArcGIS Online, il gestionale aggiorna automaticamente anche l’appartenenza dell’utente a quel gruppo.",
        "label": "Salvare l’utente"
      },
      {
        "type": "step",
        "number": 9,
        "text": "Verificare che compaia il messaggio Utente aggiunto e che la riga del nuovo utente sia presente nell’elenco.",
        "label": "Verificare la creazione dell’utente"
      },
      {
        "type": "callout",
        "title": "Attenzione",
        "text": "Se la persona non compare tra i membri disponibili, occorre prima aggiungerla all’organizzazione ArcGIS Online del Consorzio."
      },
      {
        "type": "heading2",
        "id": "cap-23-gestione-utenti-23-2-regole-di-assegnazione",
        "text": "23.2 Regole di assegnazione"
      },
      {
        "type": "table",
        "headers": [
          "Ruolo",
          "Ambito organizzativo"
        ],
        "rows": [
          [
            "Tecnico rilevatore",
            "Area Agraria oppure Area Tecnica, con ambito esteso a tutto il comprensorio."
          ],
          [
            "Istruttore tecnico, Capo Settore",
            "Area Agraria oppure Area Tecnica, con il relativo Settore di competenza."
          ],
          [
            "Responsabile dell’istruttoria tecnica",
            "Area Agraria oppure Area Tecnica, con l’ambito tecnico previsto per il ruolo."
          ],
          [
            "Istruttore amministrativo",
            "Area Affari Generali e P.F., con il contesto amministrativo previsto per il ruolo."
          ],
          [
            "Responsabile dell’istruttoria amministrativa",
            "Area Affari Generali e P.F., con il contesto amministrativo previsto per il ruolo."
          ],
          [
            "Direttore tecnico",
            "Area Agraria oppure Area Tecnica; il Settore non deve essere selezionato quando non è previsto."
          ],
          [
            "Direttore amministrativo",
            "Area Affari Generali e P.F."
          ],
          [
            "Amministratore del sistema",
            "Nessun ambito organizzativo richiesto."
          ]
        ]
      },
      {
        "type": "callout",
        "title": "Ruoli apicali con titolare unico",
        "text": "Prima di assegnare un incarico con un solo titolare, revocarlo al titolare attuale. Ogni Settore di ciascuna Area può avere un solo Capo Settore. L’Area Agraria e l’Area Tecnica possono avere ciascuna un Responsabile dell’istruttoria tecnica e un Direttore tecnico. L’Area Affari Generali e P.F. può avere un solo Responsabile dell’istruttoria amministrativa. Il Direttore amministrativo è unico per tutto il gestionale."
      },
      {
        "type": "heading2",
        "id": "cap-23-gestione-utenti-23-3-modificare-e-sincronizzare",
        "text": "23.3 Modificare e sincronizzare"
      },
      {
        "type": "heading3",
        "id": "cap-23-gestione-utenti-modificare-un-utente",
        "text": "Modificare un utente"
      },
      {
        "type": "step",
        "number": 1,
        "text": "Selezionare la riga dell’utente e utilizzare il comando Modifica utente, oppure fare doppio clic sulla riga.",
        "label": "Aprire la modifica dell’utente"
      },
      {
        "type": "step",
        "number": 2,
        "text": "Modificare i dati dell’assegnazione che è consentito cambiare e utilizzare il comando Aggiorna.",
        "label": "Modificare l’assegnazione"
      },
      {
        "type": "step",
        "number": 3,
        "text": "Se il nome, il cognome o l’indirizzo e-mail sono stati modificati in ArcGIS Online, utilizzare il comando Sincronizza. Prima della conferma il gestionale mostra le differenze rilevate; l’aggiornamento viene applicato a tutte le assegnazioni dello stesso utente.",
        "label": "Sincronizzare i dati da ArcGIS Online"
      },
      {
        "type": "step",
        "number": 4,
        "text": "Confermare la sincronizzazione soltanto dopo aver verificato le differenze mostrate.",
        "label": "Confermare la sincronizzazione"
      },
      {
        "type": "heading2",
        "id": "cap-23-gestione-utenti-23-4-aggiungere-una-seconda-assegnazione",
        "text": "23.4 Aggiungere una seconda assegnazione"
      },
      {
        "type": "heading3",
        "id": "cap-23-gestione-utenti-aggiungere-una-nuova-assegnazione-allo-stesso-account",
        "text": "Aggiungere un nuovo ruolo allo stesso utente"
      },
      {
        "type": "step",
        "number": 1,
        "text": "Sulla riga dell’utente utilizzare il comando Nuova assegnazione.",
        "label": "Aggiungere una nuova assegnazione"
      },
      {
        "type": "step",
        "number": 2,
        "text": "Selezionare il nuovo ruolo e il relativo ambito organizzativo, cioè l’Area e, se previsto, il Settore.",
        "label": "Scegliere ruolo e ambito"
      },
      {
        "type": "step",
        "number": 3,
        "text": "Compilare i dati della nuova assegnazione.",
        "label": "Compilare la nuova assegnazione"
      },
      {
        "type": "step",
        "number": 4,
        "text": "Salvare la nuova assegnazione."
      },
      {
        "type": "heading2",
        "id": "cap-23-gestione-utenti-23-5-eliminare-un-profilo-gestionale",
        "text": "23.5 Eliminare un profilo gestionale"
      },
      {
        "type": "heading3",
        "id": "cap-23-gestione-utenti-rimuovere-un-assegnazione-utente",
        "text": "Rimuovere un’assegnazione utente"
      },
      {
        "type": "step",
        "number": 1,
        "text": "Utilizzare il comando Elimina utente sulla riga dell’assegnazione da rimuovere.",
        "label": "Eliminare l’assegnazione"
      },
      {
        "type": "step",
        "number": 2,
        "text": "Leggere il messaggio di conferma e scegliere Elimina.",
        "label": "Confermare l’eliminazione"
      },
      {
        "type": "callout",
        "title": "Cosa accade dopo",
        "text": "L’assegnazione selezionata viene rimossa dal gestionale. Se lo stesso utente non ha altre assegnazioni che richiedono il medesimo gruppo ArcGIS Online, il gestionale rimuove automaticamente anche l’appartenenza a quel gruppo. Il nominativo resta comunque nella Rubrica se è ancora utilizzato come destinatario e-mail o come firmatario."
      }
    ]
  },
  {
    "id": "cap-24-allegati-fascicolo-e-iter",
    "order": 24,
    "title": "24. Allegati, fascicolo e Iter",
    "roles": [
      "*"
    ],
    "blocks": [
      {
        "type": "heading2",
        "id": "cap-24-allegati-fascicolo-e-iter-24-1-allegati",
        "text": "24.1 Allegati"
      },
      {
        "type": "paragraph",
        "text": "Nell’istruttoria tecnica premere Salva per confermare le modifiche agli allegati. Nell’istruttoria amministrativa gli allegati tecnici sono in sola lettura. Per gli allegati amministrativi ordinari, i comandi di aggiunta, sostituzione ed eliminazione hanno effetto immediato. Dopo aver ruotato un’immagine, premere Salva. Per la Determinazione, l’Atto di accertamento, i documenti di protocollo e notifica e gli avvisi pagoPA seguire le procedure dei rispettivi capitoli."
      },
      {
        "type": "heading3",
        "id": "cap-24-allegati-fascicolo-e-iter-gestire-un-allegato-ordinario",
        "text": "Gestire un allegato ordinario"
      },
      {
        "type": "step",
        "number": 1,
        "text": "Aprire la scheda Allegati della pratica in lavorazione.",
        "label": "Aprire gli Allegati"
      },
      {
        "type": "step",
        "number": 2,
        "text": "Aggiungere un allegato con il pulsante Aggiungi allegato; sostituire o eliminare un allegato esistente con i pulsanti Sostituisci allegato ed Elimina allegato della sua riga.",
        "label": "Aggiungere, sostituire o eliminare un allegato"
      },
      {
        "type": "step",
        "number": 3,
        "text": "Aprire il visualizzatore per controllare il documento. Se si tratta di un’immagine con un orientamento errato, utilizzare i pulsanti di rotazione disponibili nel visualizzatore.",
        "label": "Verificare il documento"
      },
      {
        "type": "step",
        "number": 4,
        "text": "Se necessario, proseguire con le altre modifiche della pratica.",
        "label": "Proseguire la lavorazione"
      },
      {
        "type": "step",
        "number": 5,
        "text": "Salvare le modifiche agli allegati con il comando Salva."
      },
      {
        "type": "step",
        "number": 6,
        "text": "Verificare l’elenco aggiornato degli allegati e, se utile, consultare l’Iter, nel quale la modifica risulta registrata.",
        "label": "Verificare gli allegati aggiornati"
      },
      {
        "type": "heading2",
        "id": "cap-24-allegati-fascicolo-e-iter-24-2-anteprima-fascicolo",
        "text": "24.2 Anteprima fascicolo"
      },
      {
        "type": "paragraph",
        "text": "L’Anteprima fascicolo mostra i dati e i documenti già disponibili per la pratica. Durante la creazione di una nuova pratica da parte dell’Istruttore tecnico, l’anteprima diventa utilizzabile dopo il primo salvataggio."
      },
      {
        "type": "heading2",
        "id": "cap-24-allegati-fascicolo-e-iter-24-3-iter-non-solo-passaggi-tra-ruoli",
        "text": "24.3 Iter: non solo passaggi tra ruoli"
      },
      {
        "type": "paragraph",
        "text": "L’Iter consente di ricostruire chi ha svolto ciascun passaggio, quando è avvenuto e quale effetto ha prodotto. Per ogni passaggio sono riportati l’evento, lo stato (In corso oppure Chiuso), i campi Avviato da e Trasmesso a, le date di apertura e di chiusura, le note, i campi modificati manualmente e le variazioni degli allegati."
      },
      {
        "type": "bullet",
        "text": "Le variazioni di stato e di assegnazione sono già descritte dagli eventi dell’Iter e per questo non vengono ripetute nell’elenco Campi modificati."
      },
      {
        "type": "bullet",
        "text": "Le modifiche al contenuto della pratica, cioè ai dati inseriti nelle diverse sezioni, sono invece riportate nell’elenco Campi modificati."
      },
      {
        "type": "bullet",
        "text": "Per gli allegati l’Iter indica se si tratta di un’aggiunta, di una rimozione o di una sostituzione."
      },
      {
        "type": "bullet",
        "text": "Nella scheda Iter gli eventi più recenti sono mostrati per primi. Per invertire l’ordine cronologico fare nuovamente clic sulla scheda Iter; il simbolo accanto al nome della scheda indica l’ordine in uso."
      },
      {
        "type": "heading3",
        "id": "cap-24-allegati-fascicolo-e-iter-ricostruire-una-modifica-con-l-iter",
        "text": "Ricostruire una modifica con l’Iter"
      },
      {
        "type": "step",
        "number": 1,
        "text": "Aprire il Dettaglio pratica e selezionare la scheda Iter.",
        "label": "Aprire l’Iter"
      },
      {
        "type": "step",
        "number": 2,
        "text": "Scorrere gli eventi fino al periodo o al ruolo che si intende verificare.",
        "label": "Individuare il periodo o il ruolo"
      },
      {
        "type": "step",
        "number": 3,
        "text": "Leggere i campi Avviato da e Trasmesso a per individuare chi ha trasmesso la pratica e a chi è passata la responsabilità.",
        "label": "Ricostruire il passaggio di responsabilità"
      },
      {
        "type": "step",
        "number": 4,
        "text": "Controllare l’elenco Campi modificati per individuare quali dati della pratica sono stati inseriti o modificati.",
        "label": "Verificare i campi modificati"
      },
      {
        "type": "step",
        "number": 5,
        "text": "Controllare le modifiche apportate agli allegati.",
        "label": "Verificare le modifiche agli allegati"
      },
      {
        "type": "step",
        "number": 6,
        "text": "Se si tratta di una richiesta di integrazione, leggere la motivazione e seguire i successivi eventi “Esito integrazione trasmesso”, fino al ruolo che aveva richiesto la correzione.",
        "label": "Seguire un ciclo di integrazione"
      }
    ]
  },
  {
    "id": "cap-25-allarmi-stati-ed-eventi-riferimento-operativo",
    "order": 25,
    "title": "25. Allarmi, stati ed eventi: riferimento operativo",
    "roles": [
      "*"
    ],
    "blocks": [
      {
        "type": "heading2",
        "id": "cap-25-allarmi-stati-ed-eventi-riferimento-operativo-25-1-allarmi-di-workflow",
        "text": "25.1 Allarmi di iter"
      },
      {
        "type": "table",
        "headers": [
          "Allarme",
          "Destinatario tipico",
          "Cosa significa / cosa fare"
        ],
        "rows": [
          [
            "Nuova rilevazione ricevuta",
            "Capo Settore",
            "Può trattarsi di una rilevazione proveniente dal Tecnico rilevatore e ancora da assegnare, di una rilevazione trasferita da un altro Settore (in questo caso è riportata l’indicazione “Trasferita da”) oppure di una pratica creata dall’Istruttore tecnico, che risulta già assegnata a lui. Prima di procedere, controllare l’assegnazione."
          ],
          [
            "Istruttoria trasmessa – Settore non competente",
            "Capo Settore",
            "L’Istruttore tecnico ritiene che la rilevazione sia di competenza di un altro Settore. Valutare la segnalazione e trasferire la rilevazione al Settore indicato oppure rimandarla all’Istruttore tecnico (Cap. 6.2)."
          ],
          [
            "Nuova istruttoria ricevuta",
            "Ruolo che deve effettuare il passaggio successivo",
            "Aprire la pratica, prenderla in carico e svolgere la verifica prevista per il proprio ruolo."
          ],
          [
            "Richiesta integrazione ricevuta",
            "Ruolo cui è stata rimandata la pratica",
            "Prendere in carico la pratica, leggere la motivazione del rimando riportata nell’Iter, correggere i dati che è consentito modificare e trasmettere nuovamente l’esito."
          ],
          [
            "Esito integrazione ricevuto",
            "Ruolo che riceve l’esito o ruolo che ha richiesto l’integrazione",
            "Se l’esito deve ancora raggiungere il ruolo che ha richiesto l’integrazione, trasmetterlo al ruolo successivo previsto; se la richiesta era stata formulata dal proprio ruolo, riprendere la verifica della pratica."
          ],
          [
            "Nuovo fascicolo ricevuto",
            "Responsabile dell’istruttoria amministrativa",
            "L’Istruttore amministrativo ha trasmesso il fascicolo amministrativo per la verifica."
          ],
          [
            "Fascicolo ricevuto",
            "Istruttore amministrativo",
            "Il Responsabile dell’istruttoria amministrativa ha restituito o validato il fascicolo; l’Istruttore amministrativo deve procedere con gli adempimenti successivi."
          ],
          [
            "Atto di accertamento ricevuto",
            "Responsabile dell’istruttoria amministrativa o Istruttore amministrativo",
            "L’Atto di accertamento è stato trasmesso al Responsabile dell’istruttoria amministrativa per la verifica, oppure l’Atto approvato è stato restituito all’Istruttore amministrativo."
          ]
        ]
      },
      {
        "type": "heading2",
        "id": "cap-25-allarmi-stati-ed-eventi-riferimento-operativo-25-2-eventi-principali-dell-iter",
        "text": "25.2 Eventi principali dell’Iter"
      },
      {
        "type": "table",
        "headers": [
          "Evento mostrato",
          "Significato operativo"
        ],
        "rows": [
          [
            "Nuova rilevazione trasmessa",
            "L’Istruttore tecnico ha trasmesso al Capo Settore una pratica creata direttamente nel gestionale."
          ],
          [
            "Istruttoria assegnata",
            "La pratica è stata assegnata a un istruttore; nella fase amministrativa è il Responsabile dell’istruttoria amministrativa che assegna la pratica all’Istruttore amministrativo."
          ],
          [
            "Istruttoria trasmessa per verifica",
            "L’Istruttore tecnico ha completato e trasmesso la propria istruttoria al Capo Settore."
          ],
          [
            "Istruttoria trasmessa – Settore non competente",
            "L’Istruttore tecnico ha segnalato al Capo Settore che la rilevazione è di competenza di un altro Settore."
          ],
          [
            "Rilevazione trasferita ad altro Settore",
            "Il Capo Settore ha trasferito la rilevazione al Settore indicato; i dati della pratica sono stati riportati a quelli inviati originariamente dal Tecnico rilevatore."
          ],
          [
            "Istruttoria verificata",
            "Il Capo Settore ha espresso esito positivo e ha trasmesso la pratica al Responsabile dell’istruttoria tecnica."
          ],
          [
            "Istruttoria validata",
            "Il Responsabile dell’istruttoria tecnica ha espresso esito positivo e ha trasmesso la pratica al Direttore tecnico; nella fase amministrativa l’evento indica la validazione da parte del Responsabile dell’istruttoria amministrativa."
          ],
          [
            "Istruttoria approvata",
            "Il Direttore tecnico ha approvato la fase tecnica e ha trasmesso la pratica al Responsabile dell’istruttoria amministrativa."
          ],
          [
            "Istruttoria rimandata per integrazione",
            "È stata aperta una richiesta di integrazione sulla fase tecnica."
          ],
          [
            "Fascicolo rimandato per integrazione",
            "È stata aperta una richiesta di integrazione sul fascicolo amministrativo."
          ],
          [
            "Esito integrazione trasmesso",
            "L’esito di una correzione è stato trasmesso verso il ruolo che aveva richiesto l’integrazione."
          ],
          [
            "Fascicolo trasmesso per verifica",
            "L’Istruttore amministrativo ha trasmesso il fascicolo al Responsabile dell’istruttoria amministrativa."
          ],
          [
            "Atto di accertamento trasmesso per verifica",
            "L’Istruttore amministrativo ha trasmesso la bozza dell’Atto al Responsabile dell’istruttoria amministrativa."
          ],
          [
            "Atto di accertamento rimandato per integrazione",
            "Il Responsabile dell’istruttoria amministrativa ha richiesto una correzione amministrativa dell’Atto."
          ],
          [
            "Atto di accertamento approvato",
            "Il Responsabile dell’istruttoria amministrativa ha approvato l’Atto e lo ha restituito all’Istruttore amministrativo."
          ],
          [
            "Respinta",
            "Il Capo Settore o il Direttore tecnico ha respinto la pratica indicando la motivazione; la pratica non prosegue nell’iter."
          ],
          [
            "Archiviazione",
            "L’Istruttore tecnico ha archiviato una pratica creata direttamente nel gestionale e non ancora trasmessa ai livelli successivi dell’istruttoria."
          ]
        ]
      },
      {
        "type": "heading2",
        "id": "cap-25-allarmi-stati-ed-eventi-riferimento-operativo-25-3-stati-sintetici-nell-elenco",
        "text": "25.3 Stati sintetici nell’Elenco"
      },
      {
        "type": "table",
        "headers": [
          "Stato",
          "Interpretazione"
        ],
        "rows": [
          [
            "Da prendere in carico",
            "La pratica è stata assegnata all’utente ma non è ancora stata presa in carico."
          ],
          [
            "In carico",
            "La pratica è stata presa in carico e può essere lavorata."
          ],
          [
            "Rimandato",
            "La pratica è stata rimandata per una correzione o un’integrazione."
          ],
          [
            "Trasmesso",
            "Il ruolo ha completato il proprio passaggio e la pratica è in attesa che il destinatario la prenda in carico."
          ],
          [
            "Istruttoria assegnata",
            "La pratica è stata assegnata a un istruttore nel passaggio di assegnazione."
          ],
          [
            "Respinto",
            "Il percorso ordinario della pratica è stato interrotto da un esito negativo (respingimento)."
          ],
          [
            "Archiviata",
            "La pratica è stata archiviata con la voce Elimina del pannello Gestisci istruttoria. Non compare più negli elenchi ordinari e resta visibile soltanto all’Amministratore del sistema, con il valore ARCHIVIATA nella colonna Stato pratica."
          ]
        ]
      }
    ]
  },
  {
    "id": "cap-26-indice-rapido-come-faccio-a",
    "order": 26,
    "title": "26. Indice rapido “Come faccio a…”",
    "roles": [
      "*"
    ],
    "blocks": [
      {
        "type": "table",
        "headers": [
          "Attività",
          "Dove leggere la procedura"
        ],
        "rows": [
          [
            "Come assegno una nuova rilevazione?",
            "Cap. 4.1 — il Capo Settore verifica la provenienza della rilevazione e, quando necessario, la assegna a un Istruttore tecnico."
          ],
          [
            "Come creo una nuova pratica?",
            "Cap. 4.2 — creazione di una nuova pratica da parte dell’Istruttore tecnico."
          ],
          [
            "Come imposto o correggo il punto in mappa?",
            "Cap. 4.2.5 — sezione Luoghi e dati tecnici: comandi Imposta punto in mappa, Modifica punto e Centra sul punto; dati catastali e tecnici ricavati dalla posizione del punto."
          ],
          [
            "Come elimino una pratica creata per errore?",
            "Cap. 5.2 — la voce Elimina del pannello Gestisci istruttoria archivia una pratica creata dall’Istruttore tecnico e non ancora lavorata dal Capo Settore o dai ruoli successivi."
          ],
          [
            "Come segnalo che una rilevazione è di un altro Settore?",
            "Cap. 5.3 — l’Istruttore tecnico sceglie, nel pannello Gestisci istruttoria, la voce «… non competente», indicando il Settore ritenuto competente e la motivazione."
          ],
          [
            "Come trasferisco una rilevazione a un altro Settore?",
            "Cap. 6.2 — il Capo Settore valuta la segnalazione dell’Istruttore tecnico e trasferisce la rilevazione al Settore indicato oppure la rimanda all’Istruttore tecnico."
          ],
          [
            "Come completo un’istruttoria tecnica?",
            "Cap. 5 — controllo delle sezioni, salvataggio con Salva, verifica con l’Anteprima e trasmissione."
          ],
          [
            "Come richiedo un’integrazione?",
            "Cap. 6-9 e 12 — utilizzare il comando Gestisci istruttoria dal ruolo che può rimandare la pratica."
          ],
          [
            "Come rispondo a una richiesta di integrazione?",
            "Cap. 9 — presa in carico, correzione, salvataggio e trasmissione dell’esito fino al ruolo che ha richiesto l’integrazione."
          ],
          [
            "Come preparo una Nota spese?",
            "Cap. 18 — scelta della violazione, aggiunta delle voci con Sfoglia prezzario, inserimento delle quantità e salvataggio della pratica."
          ],
          [
            "Come verifico IVA e spese generali?",
            "Cap. 18.4 — prezzi finiti, manodopera, analisi a cascata e importi salvati."
          ],
          [
            "Perché non trovo una voce nella Nota spese?",
            "Cap. 18.5 — disponibilità delle voci ed errori di trasferimento."
          ],
          [
            "Come carico o sostituisco un prezzario?",
            "Cap. 19.1 — annualità, modello Excel, voci duplicate e analisi collegate."
          ],
          [
            "Come aggiorno l’aliquota IVA?",
            "Cap. 19.4 — parametro IVA_PERC e periodi di validità."
          ],
          [
            "Come creo un nuovo prezzo?",
            "Cap. 19.2 — sezione Gestione, con creazione di un prezzo elementare o analizzato."
          ],
          [
            "Dove gestisco i parametri sanzionatori?",
            "Cap. 19.4 — Parametri sanzionatori per il Responsabile dell’istruttoria amministrativa; Parametri nota spese e Prezzi delle attrezzature in Prezzari per il Responsabile dell’istruttoria tecnica."
          ],
          [
            "Come genero la determinazione?",
            "Cap. 13 — esito dell’Istruttore amministrativo, generazione del documento Word e del PDF, verifica del Responsabile dell’istruttoria amministrativa, protocollazione e versione definitiva."
          ],
          [
            "Come sostituisco un PDF della determinazione?",
            "Cap. 13.4 — sostituzione della copia ufficiale, finché l’operazione è consentita."
          ],
          [
            "Come preparo l’Atto di accertamento?",
            "Cap. 14 — condizioni necessarie, bozza, verifica del Responsabile dell’istruttoria amministrativa, versione definitiva, firma e protocollazione."
          ],
          [
            "Come carico gli avvisi pagoPA?",
            "Cap. 15.3 — caricamento degli avvisi pagoPA e controlli automatici."
          ],
          [
            "Come sostituisco gli avvisi pagoPA?",
            "Cap. 15.4 — sostituzione degli avvisi, controllo e salvataggio con Salva."
          ],
          [
            "Come registro una notifica?",
            "Cap. 16.1 — indicazione dell’esito, caricamento della prova di notifica protocollata e salvataggio con Salva."
          ],
          [
            "Come registro un pagamento?",
            "Cap. 16.2 e 17.4 — indicazione dello stato del pagamento e successiva registrazione dell’incasso e della definizione."
          ],
          [
            "Come registro un ricorso?",
            "Cap. 17.1 — registrazione dei dati del ricorso o della richiesta di riesame presentati dopo la notifica."
          ],
          [
            "Come registro l’esito del CdA?",
            "Cap. 17.2 — registrazione della decisione, dell’eventuale nuovo importo e della nuova scadenza, e delle note."
          ],
          [
            "Come riapro una pratica?",
            "Cap. 17.3 — riapertura da parte del Responsabile dell’istruttoria amministrativa e nuova assegnazione all’Istruttore amministrativo."
          ],
          [
            "Come definisco una pratica?",
            "Cap. 17.4 — registrazione dell’incasso e della causa di definizione."
          ],
          [
            "Come cerco una pratica sulla mappa?",
            "Cap. 20.3 — ricerca Infrazioni della Mappa, per tipo e numero della pratica o con gli altri criteri disponibili."
          ],
          [
            "Come esportare un report?",
            "Cap. 21.2 — impostazione dei filtri del Report ed esportazione con il pulsante Esporta CSV."
          ],
          [
            "Come aggiungo un firmatario?",
            "Cap. 22.1 — vista Rubrica, sezione Firmatari."
          ],
          [
            "Come cerco un articolo del Regolamento per numero?",
            "Cap. 22.2 — consultazione dell’indice per numero oppure ricerca del numero dell’articolo, anche scritto nella forma «art 8» o «art. 8»."
          ],
          [
            "Come creo o modifico un utente?",
            "Cap. 23 — registrazione dell’utente, attribuzione dei ruoli e aggiornamento dei dati."
          ],
          [
            "Come ricostruisco chi ha modificato una pratica?",
            "Cap. 24.3 — consultazione dell’Iter: eventi, campi modificati e allegati modificati."
          ]
        ]
      }
    ]
  },
  {
    "id": "appendice-a-regola-pratica-per-distinguere-consultazione-e-lavorazione",
    "order": 129,
    "title": "Appendice A — Regola pratica per distinguere consultazione e lavorazione",
    "roles": [
      "*"
    ],
    "blocks": [
      {
        "type": "table",
        "headers": [
          "Se vuoi…",
          "Usa…",
          "Nota"
        ],
        "rows": [
          [
            "Capire dove si trova la pratica",
            "Elenco pratiche + Stato pratica/Fase istruttoria",
            "Controllare le schede In attesa mia e In attesa di altri."
          ],
          [
            "Leggere dati senza cambiarli",
            "Dettaglio pratica",
            "Trasgressore, Violazione, Luoghi e dati, Mappa, Nota spese, Allegati, Iter."
          ],
          [
            "Modificare dati tecnici",
            "Lavorazione istruttoria tecnica",
            "Soltanto quando il proprio ruolo e lo stato della pratica lo consentono."
          ],
          [
            "Modificare dati amministrativi",
            "Lavorazione amministrativa",
            "È operativa per l’Istruttore amministrativo nelle sezioni abilitate; il Responsabile dell’istruttoria amministrativa utilizza le azioni dell’iter di sua competenza e la sezione Riapertura secondo la procedura prevista, mentre il Direttore amministrativo vi accede in sola consultazione."
          ],
          [
            "Far avanzare o rimandare la pratica",
            "Azioni / Gestisci istruttoria",
            "Dopo aver completato e salvato le modifiche, utilizzare le Azioni previste per trasmettere o rimandare la pratica."
          ],
          [
            "Ricostruire chi ha fatto cosa",
            "Iter",
            "Leggere gli eventi registrati, il mittente, il destinatario e le eventuali modifiche a dati e allegati."
          ],
          [
            "Controllare scadenze",
            "Allarmi e scadenze + Dashboard",
            "Gli allarmi dell’iter e gli allarmi successivi alla notifica hanno finalità diverse."
          ]
        ]
      }
    ]
  },
  {
    "id": "conclusione",
    "order": 130,
    "title": "In sintesi",
    "roles": [
      "*"
    ],
    "blocks": [
      {
        "type": "paragraph",
        "text": "Prima di lavorare una pratica, verificare che compaia tra le pratiche In attesa mia e, se la pratica proviene da un rimando, consultare l’Iter per capire quale integrazione è stata richiesta."
      },
      {
        "type": "paragraph",
        "text": "Prima di trasmettere la pratica o di farla avanzare, controllare che le modifiche siano state salvate e che i documenti richiesti siano completi. Se il comando atteso non è disponibile, verificare nell’Iter quale passaggio deve ancora essere completato."
      }
    ]
  }
] as GuideChapter[]

export const GUIDE_QUICK_LINKS: GuideQuickLink[] = [
  {
    "label": "Come assegno una nuova rilevazione?",
    "description": "Cap. 4.1 — il Capo Settore verifica la provenienza della rilevazione e, quando necessario, la assegna a un Istruttore tecnico.",
    "targetChapterId": "cap-4-nuova-rilevazione-e-nuova-pratica"
  },
  {
    "label": "Come creo una nuova pratica?",
    "description": "Cap. 4.2 — creazione di una nuova pratica da parte dell’Istruttore tecnico.",
    "targetChapterId": "cap-4-nuova-rilevazione-e-nuova-pratica"
  },
  {
    "label": "Come imposto o correggo il punto in mappa?",
    "description": "Cap. 4.2.5 — sezione Luoghi e dati tecnici: comandi Imposta punto in mappa, Modifica punto e Centra sul punto; dati catastali e tecnici ricavati dalla posizione del punto.",
    "targetChapterId": "cap-4-nuova-rilevazione-e-nuova-pratica"
  },
  {
    "label": "Come elimino una pratica creata per errore?",
    "description": "Cap. 5.2 — la voce Elimina del pannello Gestisci istruttoria archivia una pratica creata dall’Istruttore tecnico e non ancora lavorata dal Capo Settore o dai ruoli successivi.",
    "targetChapterId": "cap-5-istruttoria-tecnica-dell-it"
  },
  {
    "label": "Come segnalo che una rilevazione è di un altro Settore?",
    "description": "Cap. 5.3 — l’Istruttore tecnico sceglie, nel pannello Gestisci istruttoria, la voce «… non competente», indicando il Settore ritenuto competente e la motivazione.",
    "targetChapterId": "cap-5-istruttoria-tecnica-dell-it"
  },
  {
    "label": "Come trasferisco una rilevazione a un altro Settore?",
    "description": "Cap. 6.2 — il Capo Settore valuta la segnalazione dell’Istruttore tecnico e trasferisce la rilevazione al Settore indicato oppure la rimanda all’Istruttore tecnico.",
    "targetChapterId": "cap-6-verifica-del-capo-settore"
  },
  {
    "label": "Come completo un’istruttoria tecnica?",
    "description": "Cap. 5 — controllo delle sezioni, salvataggio con Salva, verifica con l’Anteprima e trasmissione.",
    "targetChapterId": "cap-5-istruttoria-tecnica-dell-it"
  },
  {
    "label": "Come richiedo un’integrazione?",
    "description": "Cap. 6-9 e 12 — utilizzare il comando Gestisci istruttoria dal ruolo che può rimandare la pratica.",
    "targetChapterId": "cap-6-verifica-del-capo-settore"
  },
  {
    "label": "Come rispondo a una richiesta di integrazione?",
    "description": "Cap. 9 — presa in carico, correzione, salvataggio e trasmissione dell’esito fino al ruolo che ha richiesto l’integrazione.",
    "targetChapterId": "cap-9-integrazioni-tecniche"
  },
  {
    "label": "Come preparo una Nota spese?",
    "description": "Cap. 18 — scelta della violazione, aggiunta delle voci con Sfoglia prezzario, inserimento delle quantità e salvataggio della pratica.",
    "targetChapterId": "cap-18-nota-spese"
  },
  {
    "label": "Come verifico IVA e spese generali?",
    "description": "Cap. 18.4 — prezzi finiti, manodopera, analisi a cascata e importi salvati.",
    "targetChapterId": "cap-18-nota-spese"
  },
  {
    "label": "Perché non trovo una voce nella Nota spese?",
    "description": "Cap. 18.5 — disponibilità delle voci ed errori di trasferimento.",
    "targetChapterId": "cap-18-nota-spese"
  },
  {
    "label": "Come carico o sostituisco un prezzario?",
    "description": "Cap. 19.1 — annualità, modello Excel, voci duplicate e analisi collegate.",
    "targetChapterId": "cap-19-prezzari-e-nuovi-prezzi"
  },
  {
    "label": "Come aggiorno l’aliquota IVA?",
    "description": "Cap. 19.4 — parametro IVA_PERC e periodi di validità.",
    "targetChapterId": "cap-19-prezzari-e-nuovi-prezzi"
  },
  {
    "label": "Come creo un nuovo prezzo?",
    "description": "Cap. 19.2 — sezione Gestione, con creazione di un prezzo elementare o analizzato.",
    "targetChapterId": "cap-19-prezzari-e-nuovi-prezzi"
  },
  {
    "label": "Dove gestisco i parametri sanzionatori?",
    "description": "Cap. 19.4 — Parametri sanzionatori per il Responsabile dell’istruttoria amministrativa; Parametri nota spese e Prezzi delle attrezzature in Prezzari per il Responsabile dell’istruttoria tecnica.",
    "targetChapterId": "cap-19-prezzari-e-nuovi-prezzi"
  },
  {
    "label": "Come genero la determinazione?",
    "description": "Cap. 13 — esito dell’Istruttore amministrativo, generazione del documento Word e del PDF, verifica del Responsabile dell’istruttoria amministrativa, protocollazione e versione definitiva.",
    "targetChapterId": "cap-13-determinazione"
  },
  {
    "label": "Come sostituisco un PDF della determinazione?",
    "description": "Cap. 13.4 — sostituzione della copia ufficiale, finché l’operazione è consentita.",
    "targetChapterId": "cap-13-determinazione"
  },
  {
    "label": "Come preparo l’Atto di accertamento?",
    "description": "Cap. 14 — condizioni necessarie, bozza, verifica del Responsabile dell’istruttoria amministrativa, versione definitiva, firma e protocollazione.",
    "targetChapterId": "cap-14-atto-di-accertamento"
  },
  {
    "label": "Come carico gli avvisi pagoPA?",
    "description": "Cap. 15.3 — caricamento degli avvisi pagoPA e controlli automatici.",
    "targetChapterId": "cap-15-modalita-di-pagamento-e-avvisi-pagopa"
  },
  {
    "label": "Come sostituisco gli avvisi pagoPA?",
    "description": "Cap. 15.4 — sostituzione degli avvisi, controllo e salvataggio con Salva.",
    "targetChapterId": "cap-15-modalita-di-pagamento-e-avvisi-pagopa"
  },
  {
    "label": "Come registro una notifica?",
    "description": "Cap. 16.1 — indicazione dell’esito, caricamento della prova di notifica protocollata e salvataggio con Salva.",
    "targetChapterId": "cap-16-protocollo-notifica-e-pagamento"
  },
  {
    "label": "Come registro un pagamento?",
    "description": "Cap. 16.2 e 17.4 — indicazione dello stato del pagamento e successiva registrazione dell’incasso e della definizione.",
    "targetChapterId": "cap-16-protocollo-notifica-e-pagamento"
  },
  {
    "label": "Come registro un ricorso?",
    "description": "Cap. 17.1 — registrazione dei dati del ricorso o della richiesta di riesame presentati dopo la notifica.",
    "targetChapterId": "cap-17-ricorso-cda-riapertura-e-definizione"
  },
  {
    "label": "Come registro l’esito del CdA?",
    "description": "Cap. 17.2 — registrazione della decisione, dell’eventuale nuovo importo e della nuova scadenza, e delle note.",
    "targetChapterId": "cap-17-ricorso-cda-riapertura-e-definizione"
  },
  {
    "label": "Come riapro una pratica?",
    "description": "Cap. 17.3 — riapertura da parte del Responsabile dell’istruttoria amministrativa e nuova assegnazione all’Istruttore amministrativo.",
    "targetChapterId": "cap-17-ricorso-cda-riapertura-e-definizione"
  },
  {
    "label": "Come definisco una pratica?",
    "description": "Cap. 17.4 — registrazione dell’incasso e della causa di definizione.",
    "targetChapterId": "cap-17-ricorso-cda-riapertura-e-definizione"
  },
  {
    "label": "Come cerco una pratica sulla mappa?",
    "description": "Cap. 20.3 — ricerca Infrazioni della Mappa, per tipo e numero della pratica o con gli altri criteri disponibili.",
    "targetChapterId": "cap-20-mappa"
  },
  {
    "label": "Come esportare un report?",
    "description": "Cap. 21.2 — impostazione dei filtri del Report ed esportazione con il pulsante Esporta CSV.",
    "targetChapterId": "cap-21-dashboard-e-report"
  },
  {
    "label": "Come aggiungo un firmatario?",
    "description": "Cap. 22.1 — vista Rubrica, sezione Firmatari.",
    "targetChapterId": "cap-22-rubrica-e-regolamento-irriguo"
  },
  {
    "label": "Come cerco un articolo del Regolamento per numero?",
    "description": "Cap. 22.2 — consultazione dell’indice per numero oppure ricerca del numero dell’articolo, anche scritto nella forma «art 8» o «art. 8».",
    "targetChapterId": "cap-22-rubrica-e-regolamento-irriguo"
  },
  {
    "label": "Come creo o modifico un utente?",
    "description": "Cap. 23 — registrazione dell’utente, attribuzione dei ruoli e aggiornamento dei dati.",
    "targetChapterId": "cap-23-gestione-utenti"
  },
  {
    "label": "Come ricostruisco chi ha modificato una pratica?",
    "description": "Cap. 24.3 — consultazione dell’Iter: eventi, campi modificati e allegati modificati.",
    "targetChapterId": "cap-24-allegati-fascicolo-e-iter"
  }
] as GuideQuickLink[]
