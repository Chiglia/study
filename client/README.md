# QuizFlow

Applicazione Angular solo frontend con aree separate per il ripasso e per i test a scelta multipla. Non richiede account o backend.

## Avvio

```bash
npm ci
npm start
```

Aprire `http://localhost:4200`. Per generare il sito statico: `npm run build`.

## Funzionamento

- Il codice delle aree e organizzato in `src/app/areas/review` e `src/app/areas/test`: ciascuna contiene il proprio layout e le proprie pagine. La pagina di errore rimane condivisa in `src/app/pages/errors`.
- I servizi e i modelli specifici dei quiz si trovano in `src/app/areas/test/services`; i servizi generici restano in `src/app/services`.
- L'indirizzo `/` apre `/review`, una pagina introduttiva per il ripasso. La creazione e il salvataggio di testi e mappe concettuali non sono ancora disponibili.
- Le due aree hanno sidebar indipendenti: Vai ai test apre `/test`; Torna al ripasso apre `/review`.
- La dashboard dei test su `/test` mostra i test e le azioni Crea test e Importa, senza azioni per inserire domande o avviare sessioni.
- Importa apre una finestra con due tab: Da file a sinistra (selezionato inizialmente) e Dal catalogo a destra, navigabili con le frecce e i tasti Home/End.
- Dal catalogo permette di cercare per nome o categoria e aggiungere copie indipendenti dei test preimpostati alla raccolta locale. I nomi gia presenti ricevono un suffisso numerico.
- Da file aggiunge alla raccolta un test personale da un file JSON o PDF, elaborato localmente nel browser.
- Crea test richiede un nome e apre la pagina dedicata `/test/:id`, dove aggiungere, cercare, filtrare e modificare le domande, rinominare o eliminare il test.
- Il pulsante Play (o Riprendi test) si trova nella pagina di modifica e apre `/test/:id/play`.
- Il menu Opzioni permette di rinominare o eliminare il test e di scegliere ordine e numero di domande per schermata (1, 3, 5, 10 oppure tutte). La scelta viene salvata nella sessione e non cambia durante una ripresa.
- La sidebar mostra I miei test come elenco sempre aperto, seguito dagli ultimi due test modificati. Creazione, rinomina e modifiche alle domande aggiornano l'ordine; navigazione e risposte no.
- Ogni URL identifica il test: ricaricamento, link diretti e navigazione indietro ripristinano il contesto corretto. I vecchi percorsi `/domande` e `/test/:id/svolgi` non sono piu supportati; `/test` ora apre la dashboard.
- Domande, avanzamento, risultati e statistiche sono indipendenti per ogni test. Passare da un test a un altro conserva il punto di entrambi e anche la selezione viene salvata.
- Puoi eliminare un test con conferma (domande, sessione e risultati inclusi). Anche l'ultimo test puo essere eliminato; una nuova installazione parte senza test predefiniti.
- Creazione, modifica ed eliminazione di domande con 2–6 opzioni distinte e una sola risposta corretta.
- Ogni nuova sessione mescola solo le domande del test selezionato con Fisher–Yates.
- Selezionare una risposta la conferma immediatamente e mostra il feedback corretto/errato.
- Avanti rimuove le domande risposte nella schermata; quelle saltate vanno in fondo alla coda.
- Le domande risposte non ricompaiono nello stesso test, anche dopo un errore.
- Test, risposte, domande e risultati sono salvati in `localStorage` nella chiave `quizflow.data.v1`.
- La chiave resta invariata per compatibilita; il contenuto ora usa lo schema `version: 2` con raccolte e selezione attiva. I dati dello schema precedente vengono migrati automaticamente in "Il mio primo test", conservando domande, test in corso e risultati. Se la migrazione non puo essere salvata, i dati originali restano intatti e viene mostrato un errore.
- I test dello schema v2 precedente senza `modifiedAt` vengono conservati e ricevono il valore 0: compaiono fra i recenti solo dopo una modifica reale.
- Un test usa una copia della raccolta iniziale: modificare la raccolta non cambia un test in corso.
- La pagina del test mostra il risultato finale e permette di avviare un nuovo test.

## Catalogo preimpostato

Il catalogo si trova in [public/test-catalog.json](public/test-catalog.json) ed e caricato all'apertura del modale. Per aggiungere un argomento, inserire un elemento nell'array `tests` con `id` univoco, `name` (massimo 100 caratteri) e `questions` non vuoto.

Ogni domanda contiene `id` univoco nel test, `text`, `category`, da 2 a 6 stringhe in `options` e `correct`, indice della risposta corretta a partire da zero. Sessioni e risultati non appartengono al catalogo: ogni importazione parte senza avanzamento. Il catalogo viene validato prima dell'importazione e una scrittura locale fallita non modifica la raccolta.

La `category` usa il `subjectId` della materia nel catalogo di ripasso, oppure `Generale` per i test senza materia associata. Le categorie precedenti vengono aggiornate usando un collegamento univoco alla lezione; quelle non riconoscibili diventano `Generale`.

## Materie di ripasso

Le lezioni in [public/review-catalog.json](public/review-catalog.json) condividono un `subjectId` stabile per ogni materia, indipendente dal nome tradotto. Usare lettere minuscole, numeri e trattini; l'identificativo determina l'URL `/review/subject/:subjectId`. I cataloghi precedenti senza `subjectId` ricavano un identificativo dal nome originale della materia.

I blocchi `fill-blank` propongono una parola mancante: `question` contiene la consegna, `before` e `after` il testo ai lati del campo, `answers` le risposte accettate e `explanation` il feedback corretto. Il confronto ignora maiuscole e spazi iniziali o finali. Le risposte corrette sbloccano il passo successivo e restano disponibili durante la navigazione nella lezione corrente.

I blocchi `html-examples` mostrano codice e risultato affiancati usando una lista validata di esempi (`tag`, `text`, `note` e, per liste e altri esempi composti, `detail`). Il codice viene generato dagli stessi dati dell'anteprima, senza eseguire HTML arbitrario.

## Importare un test personale

Dalla dashboard (**Importa > Da file**), seleziona un JSON basato sul modello `public/test-template.json`. Ogni domanda richiede `text`, `category`, da 2 a 6 `options` e `correct` (indice da zero). Gli identificativi vengono generati automaticamente; i nomi già presenti ricevono un suffisso numerico.

Per `category` usa `Generale`, un `subjectId` del catalogo di ripasso o il nome italiano della materia. Le categorie non riconosciute vengono importate come `Generale`.

Puoi anche scaricare il modello [PDF di esempio](public/test-template.pdf) dalla finestra di importazione e usarlo come riferimento. Il PDF deve avere domande numerate e risposte contrassegnate `a.`, `b.`, `c.`, `d.`: la risposta corretta deve essere in grassetto. Il nome del file diventa il nome del test e le domande sono importate nell'ordine del documento, senza numeri o lettere iniziali, nella categoria Generale. Sono escluse le domande con meno di due risposte o senza una sola risposta in grassetto; prima di confermare viene mostrato il conteggio. Il PDF deve contenere testo selezionabile: i documenti composti solo da immagini non sono supportati.

## Dati locali

I dati sono disponibili solo sul browser e sull'origine utilizzati. Non sono sincronizzati fra dispositivi. Cancellare i dati del sito elimina anche la raccolta. La navigazione privata potrebbe non conservarli.

Gli errori di lettura/scrittura vengono mostrati esplicitamente. Una scrittura fallita non modifica lo stato corrente; dati corrotti non vengono sovrascritti automaticamente. Il ripristino richiede conferma ed elimina tutti i dati QuizFlow.

## Verifiche

```bash
npm test
npm run build
```

I test usano il runner integrato di Node (Node 24 o successivo) e verificano coda casuale, domande saltate, feedback, snapshot, migrazione, isolamento fra test, validazione dei dati persistenti e importazione del catalogo JSON. `rewriteRelativeImportExtensions` consente di condividere i moduli TypeScript puri fra build Angular e test Node senza un runner aggiuntivo.
