# V1 — Pagina, convertitore e svuota memoria — design

- **Data:** 2026-12-13
- **Stato:** approvato il 2026-12-13
- **Dimensione:** progetto. Design completo.
- **Fonte:** conversazione del 2026-12-13, dopo l'approvazione di T-020
- **Completa:** `docs/specs/2026-11-18-v1-requirements-reviewer-design.md` (la "spec V1"). Questo documento ne cambia § 4 e § 7.3 (vedi § 7) e decide ciò che la spec V1 rimandava "al task della pagina".
- **Aspetto della pagina:** `docs/specs/2026-12-13-v1-page-interface-design.md`, scritto da `ui-designer` su questo documento.

## 1 Intento

L'ingegnere usa l'app da una sola pagina: scarica il template oppure converte il proprio file, carica il file, segue l'avanzamento e vede l'esito della revisione. **Lavora sui risultati nell'Excel annotato** (spec V1 § 8.7), non nella pagina: la pagina dà una panoramica. *Deciso da te.*

Il convertitore nasce da un'osservazione tua: l'ingegnere ha quasi sempre un proprio file di requisiti, con una propria tabella. Oggi dovrebbe ricopiare i requisiti nel template. Con il convertitore carica il suo file e scarica lo stesso contenuto nel formato del template, pronto da caricare per la revisione.

## 2 Obiettivi

1. Una pagina unica, divisa in quattro sezioni, nell'ordine del percorso dell'ingegnere *(deciso da te)*:
   1. **Template:** il link `Download template` (esiste già).
   2. **Converti il tuo file:** carica un file proprio, scarica il file convertito. Non avvia nessuna revisione.
   3. **Carica e rivedi:** carica un file nel formato del template; mostra gli errori, oppure l'avvio e l'avanzamento della revisione.
   4. **Risultati:** la panoramica dell'ultima revisione.
2. Il convertitore riconosce le colonne **dal titolo**, in inglese o in italiano *(deciso da te)*.
3. Il pulsante "Svuota memoria" (FUN-028, OPS-004).
4. Tutto ciò che la spec V1 assegnava alla pagina: errori (FUN-003), avanzamento (FUN-018), risultati (FUN-019), avviso sulla memoria (FUN-060), ricollegamento al caricamento (FUN-062), chiave mancante (OPS-002).

## 3 Non obiettivi

- Scegliere a mano le colonne quando il titolo non è riconosciuto (opzione B della conversazione). Si può aggiungere dopo, se i file veri lo chiedono. *Deciso da te: opzione A.*
- Tradurre il testo dei requisiti: i file che conosci sono sempre in inglese. *Deciso da te.*
- Trovare la tabella fuori dalla riga 1 del primo foglio. *Deciso da te:* la pagina lo dice prima del caricamento.
- Convertire formati diversi da `.xlsx` (`.xls`, `.csv`, `.ods`). *Scelta di Claude:* l'ingegnere li salva come `.xlsx` da Excel; exceljs legge solo `.xlsx`.
- Validare nel convertitore. Gli errori di contenuto (ID vuoti o ripetuti, testi lunghi, metodi sconosciuti, più di 500 requisiti) li trova la validazione al caricamento della sezione 3, come oggi.
- Un riepilogo dei conteggi per colore, filtri o ordinamento della tabella: non richiesti.
- Il pulsante per scaricare l'Excel annotato: è il task dell'export (piano V1, ordine 8). La sezione 4 gli lascia il posto.

## 4 Anti-obiettivi

Sarebbe un fallimento anche se funzionasse:
- **Un requisito perso in silenzio dal convertitore.** Ogni riga del primo foglio con un ID, un testo, un metodo o una tracciabilità finisce nel file convertito.
- **Un file convertito che la validazione rifiuta per la struttura** (V03, V04, V05). Il file convertito ha sempre la struttura del template; può essere rifiutato solo per il contenuto.
- **Una colonna scelta a caso.** Se due colonne corrispondono allo stesso campo, il convertitore si ferma e lo dice.
- **Le regole del template scritte in due posti.** Colonne, nomi dei fogli e versione restano in `src/template/definition.ts`; il convertitore li usa da lì.

## 5 Vincoli

- Quelli della spec V1: app locale su `127.0.0.1:3000`, Next.js 16.4.6, exceljs 4.4.0, controllo dell'`Host` per ogni indirizzo (§ 8.8.2), testi dell'utente e dell'AI mostrati sempre come testo, mai come HTML (§ 8.11).
- La lingua della pagina è l'inglese, come il nome dell'app e il link `Download template` (spec V1 § 8.2, § 8.10). *Scelta di Claude:* i titoli delle sezioni e i testi si scrivono in inglese, anche quelli decisi con te.

## 6 Approcci considerati

### 6.1 Dove avviene la conversione

| | Approccio | Pro | Contro |
|---|-----------|-----|--------|
| **A** | **Sul server: la sezione 2 invia il file a `POST /convert`, il browser scarica il risultato** | **Riusa i controlli di `/reviews` (`Origin`, 5 MB, `Host`) e la lettura delle celle della validazione; la lettura dei file Excel resta in un posto solo; si testa come il resto** | **Un indirizzo in più da proteggere** |
| B | Nel browser, senza server | Nessun indirizzo nuovo | exceljs (circa 1 MB) nella pagina; test con un browser simulato; lettura dei file in due posti, che possono comportarsi diversamente |

Scartato: far accettare alla sezione 3 anche il file originale, convertendolo da sé. Mescola due passi che vuoi separati: il file convertito si scarica.

**Scelto da te: A.**

### 6.2 Titolo non riconosciuto

| | Approccio | Pro | Contro |
|---|-----------|-----|--------|
| **A** | **Il convertitore si ferma, dice quale colonna manca ed elenca i titoli accettati** | **Sezione semplice; rinominare un'intestazione costa secondi** | **Un passaggio in più per un file con titoli insoliti** |
| B | La pagina chiede quale colonna usare, con un menu | Più comodo | Un'interfaccia in più da progettare, costruire e testare, per un caso raro |

**Scelto da te: A.**

### 6.3 Quando

Dentro V1, subito dopo la pagina, invece che in una versione a sé. **Deciso da te.**

## 7 Cambi alla spec V1

- **§ 4 Non obiettivi:** "Mappare le colonne di un Excel qualsiasi" diventa "Mappare le colonne con un titolo non riconosciuto". Il convertitore riconosce le colonne dai titoli di una lista fissa (§ 8.2).
- **§ 7.3 Input:** il template resta l'unico formato che la revisione accetta. Il convertitore produce un file in quel formato.
- **FUN-019** (TS): la tabella mostra per ogni requisito ID, status, score, controlli falliti e fonte; il resto (testo, spiegazioni, riformulazione con le differenze evidenziate, metodi, motivazione, motivo del `NOT EVALUATED`) si apre dalla riga (§ 8.1.3).
- Il TS si aggiorna dopo l'approvazione di questo documento: requisiti del convertitore e dello svuota memoria, tabella degli errori di conversione, FUN-019.

## 8 Come funziona

### 8.1 La pagina

Una pagina, `src/app/page.tsx`, con le quattro sezioni di § 2 in quell'ordine. Aspetto, testi delle sezioni, stati e accessibilità: nella spec dell'interfaccia.

**Resa per richiesta** *(scelta di Claude).* La pagina sa se la chiave manca appena si apre (OPS-002), quindi legge l'ambiente a ogni richiesta con `reviewSetup(process.env) === null`, e non è prerenderizzata: `/` non deve essere nel `prerender-manifest.json`, come si è verificato per `/reviews` in T-020. Il server passa alla parte interattiva della pagina solo un booleano, mai la chiave.

#### 8.1.1 Sezione 2: converti il tuo file

- Prima del pulsante, un testo dice cosa si aspetta il convertitore: un `.xlsx`, la tabella nel primo foglio, i titoli delle colonne in riga 1 *(deciso da te)*, e quali titoli riconosce.
- L'ingegnere sceglie il file; la pagina lo invia a `POST /convert` (§ 8.2).
- Se la conversione riesce, il browser scarica il file convertito, chiamato come l'originale con il suffisso `-converted`: `requisiti.xlsx` → `requisiti-converted.xlsx` *(scelta di Claude)*. Il nome lo compone la pagina, che conosce il nome del file scelto; il server non lo riceve.
- Se non riesce, la sezione mostra il messaggio dell'errore (§ 8.2.4).
- La sezione funziona anche senza chiave e anche durante una revisione: non usa l'AI.

#### 8.1.2 Sezione 3: carica e rivedi

- **Chiave mancante** (OPS-002): un avviso con le istruzioni per impostare `ANTHROPIC_API_KEY`, visibile appena si apre la pagina. Il caricamento resta possibile: il file si valida e gli errori si mostrano. Un file valido riceve 503 `missing_api_key`, e la sezione dice che la revisione non può partire senza chiave.
- **Avviso sulla memoria** (FUN-060), sempre visibile accanto al pulsante di caricamento.
- **Svuota memoria** (FUN-028, OPS-004), nella stessa sezione *(scelta di Claude: è il posto dell'avviso sulla memoria)*. Chiede conferma prima di procedere. È disabilitato mentre una revisione è in corso. Chiama `DELETE /memory` (§ 8.3) e dice se è riuscito.
- **Caricamento:** la pagina invia il file così com'è a `POST /reviews`. Gestisce ogni risposta di spec V1 § 8.8.1:
  - 403 `forbidden_origin`: non succede dalla pagina; se succede, un messaggio generico;
  - 422 `invalid`: l'elenco degli errori (§ 8.1.5) con il numero totale;
  - 500 `internal_error`: un messaggio generico;
  - 503 `missing_api_key`: vedi sopra, con il numero di requisiti validi;
  - 409 `review_running`: la sezione dice che una revisione è già in corso e mostra quella;
  - 202 `started`: inizia l'avanzamento.
- **Avanzamento** (FUN-018): durante una revisione la pagina chiede `GET /reviews` ogni secondo e mostra "processati di totale". Il pulsante di caricamento è disabilitato finché la revisione è in corso.
- **Ricollegamento** (FUN-062): all'apertura la pagina chiede `GET /reviews` una volta. `running` → mostra l'avanzamento e riprende a chiedere; `done` → mostra i risultati; `failed` → mostra il messaggio della revisione fallita; `none` → niente.
- **Revisione fallita** (`failed`, spec V1 § 8.8.1): un messaggio che dice che la revisione si è interrotta per un errore interno e si può rilanciare; i verdetti già salvati in memoria non si pagano di nuovo.
- *Scelte di Claude, 2026-12-14, scrivendo il task dell'avanzamento (T-022). Non cambiano ciò che l'utente vede:*
  - **Un componente per le sezioni 3 e 4.** Dipendono dallo stesso stato della revisione, quindi sono un solo componente client, `ReviewSections` in `src/app/review-sections.tsx`, con la sola proprietà `missingKey`. `src/app/page.tsx` resta un componente server e le passa solo quel booleano. L'avviso di chiave mancante e l'avviso sulla memoria si spostano dentro il componente, identici.
  - **Ordine della sezione 3:** titolo, avviso di chiave mancante, selettore (task del caricamento), avviso sulla memoria, zona d'esito `<div id="outcome">`, avanzamento `<div role="status" id="progress">`.
  - **Una risposta di `GET /reviews` non buona** è una richiesta che fallisce, uno stato HTTP diverso da 200, un corpo che non è JSON, oppure un `state` diverso da `none`, `running`, `done`, `failed`. Vale come la mancanza di risposta (interfaccia § 4.1 e § 4.3).
  - **Fino al task della tabella**, una revisione `done` con risultati mostra nella sezione 4 solo la nota sopra la tabella [A 12].
  - **Chiudere la pagina** ferma le richieste: nessuna richiesta parte dopo che il componente è stato rimosso.
- *Scelte di Claude, 2026-12-14, scrivendo il task del caricamento (T-023). Non cambiano ciò che l'utente vede:*
  - **Invio:** `fetch("/reviews", { method: "POST", body: file })`, con il `File` scelto come corpo. L'`Origin` lo aggiunge il browser.
  - **Input svuotato** (interfaccia § 3.4): dopo ogni risposta l'input di file è sostituito da un elemento nuovo, che non ha file in nessun browser.
  - **Dopo un 409** la pagina chiede subito `GET /reviews` e tratta la risposta come la prima all'apertura (interfaccia § 4.1): `running` avvia l'interrogazione; una risposta non buona mette [A 9a] nella zona d'esito al posto di [T 9.1]. Fino alla risposta il selettore è bloccato, come al controllo iniziale.
  - **Zona d'esito:** contiene un solo avviso, quello dell'ultimo evento: un caricamento sostituisce l'errore della prima richiesta, e viceversa.
  - **Focus** (interfaccia § 4.6): riceve il focus il primo `<p>` dell'avviso nella zona d'esito, con `tabindex="-1"`; con 202 lo riceve il `<p>` dell'avanzamento, anch'esso con `tabindex="-1"`.
  - **Risposta illeggibile:** per 202, 422 e 503 la pagina legge il corpo JSON; se non è JSON mostra [T 9.2] e lo stato della revisione non cambia. Per 403, 409 e 500 decide lo stato HTTP. I campi di un corpo JSON si usano come li definisce spec V1 § 8.8.1, senza altri controlli.
  - **Stili:** il task aggiunge le regole di `.button`, `.button--primary`, `.picker`, `.table` e `.table-region`. `button--secondary` e `button--danger` arrivano con lo svuota memoria.

#### 8.1.3 Sezione 4: risultati

Una tabella compatta, una riga per requisito, nell'ordine del file *(scelta di Claude, dalla tua risposta: si lavora nell'Excel)*:
- **Colonne:** ID, status (`RED` / `YELLOW` / `GREEN` / `NOT EVALUATED`, con il colore e anche come testo), score (vuoto per `NOT EVALUATED`), codici dei controlli falliti, fonte (`memory` / `AI`).
- **Dettagli** (FUN-019), aperti dalla riga: il testo originale del requisito; spiegazioni dei controlli falliti, correzioni di S1 come `errata → corretta`, termini vietati trovati da C2, riformulazione (solo per RED e YELLOW, FUN-012; con il prefisso `<ID>.<n>` per un requisito diviso, FUN-013), metodo dichiarato, metodo suggerito con motivazione, e per un `NOT EVALUATED` il motivo (`schema`, `rule`, `error`, `refusal`, con il testo deciso con te).
- **Differenze evidenziate** *(deciso da te il 2026-12-13)*: nella riformulazione le parole nuove o cambiate rispetto al testo originale sono evidenziate, con un colore diverso da quelli dello status. Regola, a livello di parola: interfaccia § 3.11.1. Solo nella pagina, non nell'Excel.
- Il posto del pulsante dell'export, aggiunto dal suo task.
- *Scelte di Claude, 2026-12-14, scrivendo il task della tabella (T-025). Non cambiano ciò che l'utente vede:*
  - **Tre task invece di uno** (§ 8.5, punto 2): la tabella; poi la colonna `Details` con il pannello dei dettagli; poi le differenze evidenziate. Un solo task avrebbe superato le 400 righe. La tabella arriva quindi prima con cinque colonne; il task dei dettagli aggiunge la prima colonna (interfaccia § 3.9) e aggiorna il test delle intestazioni. La caption [A 14a] cita già il pulsante `Details`: la pagina resta a metà solo tra due task consecutivi.
  - **Dati:** `ReviewSections` tiene l'array `results` della risposta `done` di `GET /reviews` e lo mostra così com'è, senza altri controlli, come per le altre risposte. Il tipo è `RequirementResult` di `src/review/job.ts`, importato con `import type`, così il codice del server non entra nella pagina.
  - **Classi CSS** per ciò che l'interfaccia descrive senza nominare una classe: `.result-id` (l'ID tagliato a 3 righe, larghezza 8–24rem), `.col-status`, `.col-score`, `.col-source` (larghezze e allineamento delle colonne, sulle celle di intestazione e del corpo), `.muted` (`None` in `--color-text-muted`). I selettori delle colonne sono `.table .col-…`, perché `.table th, .table td` allinea a sinistra e va superato.
  - **Fixture dei test esistenti:** `DONE` nei test delle sezioni 3 e 4 restituiva risultati vuoti (`{}`), che una tabella non può mostrare. Il task della tabella la cambia in risultati completi; nessuna asserzione cambia.
- *Scelte di Claude, 2026-12-15, scrivendo il task dei dettagli (T-028). Non aggiungono nulla a ciò che l'interfaccia già descrive:*
  - **Un file per il pannello:** `src/app/result-details.tsx`. La lista dei controlli falliti si calcola in un solo posto, usato dalla cella e dal pannello, così non possono divergere.
  - **Righe aperte:** ogni risposta `done` di `GET /reviews` chiude tutte le righe, anche quando si era già in `done` (succede dopo un 409). Un caricamento rifiutato le lascia come sono, perché i risultati non cambiano.
  - **Nota [A 16]** (`Highlighted words are new or changed…`): arriva con il task delle differenze evidenziate. Prima non ci sarebbero parole evidenziate e la nota direbbe il falso.
  - **Classe `.data`:** su ogni testo libero del file o dell'AI; dentro una riga che contiene anche testo dell'app, in un `<bdi class="data">` tutto suo. I termini vietati e le lettere dei metodi vengono da elenchi fissi dell'app e non ne hanno bisogno.
  - **Marcatura:** `Failed checks` è un `<ul>`; `Suggested requirement` ha un `<div>` per testo.
  - **Classi CSS** per ciò che l'interfaccia descrive senza nominare una classe: `.col-details`, `.details-button`, `.details-cell` (senza padding: quello del pannello è di `.details`), `.row--open`.
  - **Larghezza delle tabelle** (interfaccia § 2.2: 100%, minimo 40rem sotto 48rem): Claude l'aveva omessa nei task T-023 e T-025, che quindi sono stati approvati senza. La aggiunge questo task, perché senza di essa aprire un pannello allarga la tabella. Vale anche per la tabella degli errori.
- *Scelte di Claude, 2026-12-15, scrivendo il task delle parole evidenziate (T-030):*
  - **Un modulo a parte per il confronto:** `src/app/word-diff.ts`, una funzione che divide il testo suggerito in parti uguali e cambiate. Si prova da sola, senza la pagina. Nessuna libreria: la regola è di poche righe.
  - **La nota [A 16]** è un `<p class="note">` in testa al campo `Suggested requirement`. C'è sempre quando c'è il campo, anche se nessuna parola è evidenziata (per esempio quando il suggerimento toglie soltanto parole).
  - **Tempo:** un requisito di 2000 caratteri ha al massimo 1000 parole. Confrontarle con un suggerimento di 1000 parole richiede circa 25 ms su questo PC, con uno di 10 000 circa 210 ms; non serve altro.

#### 8.1.4 Testi decisi con te

La spec V1 rimandava a questo momento cinque testi. `ui-designer` ne propone la formulazione nella spec dell'interfaccia; tu scegli:
1. i messaggi degli errori di validazione V01–V12 (spec V1 § 8.3; TS Table 7-1), con riga e colonna dove ci sono;
2. l'avviso sulla memoria (FUN-060);
3. l'avviso di chiave mancante, con le istruzioni (OPS-002);
4. il testo dei quattro motivi di `NOT EVALUATED` e della revisione fallita;
5. il separatore tra più correzioni di S1 (spec V1 § 8.8.4).

A questi si aggiungono i messaggi degli errori di conversione (§ 8.2.4) e il testo che spiega cosa si aspetta il convertitore (§ 8.1.1).

*Decisi il 2026-12-13:*
- **Chiave mancante:** le istruzioni indicano una sola via, il file `.env.local`. *Scelta di Claude, su tua richiesta:* la chiave si scrive una volta e resta, mentre una variabile d'ambiente su Windows va reimpostata in ogni terminale.
- **Conferma dello svuotamento:** con il riferimento al costo. *Deciso da te.*
- Gli altri testi (interfaccia § 7) e il separatore `; ` tra le correzioni di S1 si approvano con l'interfaccia.

#### 8.1.5 Elenco degli errori

Gli errori arrivano già limitati a 500, con gli ID tagliati a 100 caratteri (T-019). La pagina li mostra tutti, nell'ordine ricevuto, ciascuno con il messaggio, la riga e la colonna; sopra l'elenco il numero totale, e se è più di 500 una riga che dice che si vedono i primi 500.

### 8.2 Il convertitore

#### 8.2.1 Indirizzo e controlli

`POST /convert`, con il corpo che è il file `.xlsx` così com'è, come `POST /reviews`. Nell'ordine, il primo controllo che fallisce dà la risposta:
1. `Origin` come in `/reviews` → 403 `{ "result": "forbidden_origin" }`;
2. più di 5 242 880 byte, con le stesse regole di lettura di `/reviews` → 422 con l'errore X02;
3. la conversione; un'eccezione imprevista → 500 `{ "result": "internal_error" }`, senza messaggio;
4. un errore di conversione → 422 `{ "result": "not_converted", "errors": [...] }`;
5. altrimenti 200, con il file convertito, `Content-Type` del formato `.xlsx`.

*Scelta di Claude:* i controlli di `Origin` e di dimensione, oggi interni a `src/server/reviews.ts`, si spostano in un modulo condiviso usato da entrambi gli indirizzi. I test di `tests/server/reviews.test.ts` restano identici e devono passare prima e dopo.

#### 8.2.2 Lettura del file

- **Foglio:** il primo foglio visibile, nell'ordine delle schede del file *(scelta di Claude: un foglio nascosto non è quello che l'ingegnere vede per primo)*.
- **Titoli:** riga 1 *(deciso da te)*. Ogni cella della riga 1 si confronta con le liste di § 8.2.3 senza contare maiuscole e minuscole e spazi ai bordi; più spazi di fila valgono uno solo. Il confronto è esatto: `ID requisito` non corrisponde a `Requisito`.
- **Celle:** lette come le legge la validazione (spec V1 § 8.3 e § 8.11): il testo che la cella mostra, il risultato di una formula, il testo di un collegamento o di un testo formattato; in un intervallo unito solo la cella in alto a sinistra ha il valore. *Scelta di Claude:* si riusa `cellText` di `src/template/validate.ts` (già esportata), così le due letture non possono divergere.
- **Righe:** tutte dalla riga 2 all'ultima, nell'ordine. Una riga le cui celle dei quattro campi sono tutte vuote si salta; le altre si copiano, anche se hanno un ID o un testo vuoto, che la validazione segnalerà.
- **Colonne non riconosciute** (es. `Priority`, `Note`): non si copiano.
- **Limiti:** gli stessi rischi accettati per la validazione (spec V1 § 8.11, zip bomb e celle unite). Un foglio con una riga oltre 1 048 576 dà X01, come V01.

#### 8.2.3 Titoli riconosciuti

*Proposta di Claude, da confermare con te.* Una sola lista, in `src/template/definition.ts` accanto alle colonne del template.

| Campo del template | Titoli riconosciuti | Obbligatorio nel file dell'ingegnere |
|--------------------|---------------------|--------------------------------------|
| `ID` | `ID`, `Req ID`, `Req. ID`, `Requirement ID`, `Identifier`, `ID requisito`, `Identificativo` | sì |
| `Requirement` | `Requirement`, `Requirement Text`, `Text`, `Description`, `Requisito`, `Testo`, `Testo requisito`, `Testo del requisito`, `Descrizione` | sì |
| `Verification Method` | `Verification Method`, `Verification`, `Method`, `VM`, `Metodo di verifica`, `Metodo`, `Verifica` | no: se manca, la colonna resta vuota |
| `Traceability` | `Traceability`, `Parent`, `Parent Requirement`, `Parent ID`, `Source`, `Tracciabilità`, `Requisito padre`, `Origine` | no: se manca, la colonna resta vuota |

#### 8.2.4 Errori di conversione

*Scelta di Claude.* Codici propri, con prefisso `X` per non confonderli con quelli della validazione. Il testo dei messaggi si decide con te (§ 8.1.4).

| Codice | Quando | Dati |
|--------|--------|------|
| X01 | Non è un `.xlsx` leggibile, non ha fogli visibili, o ha una riga oltre 1 048 576 | — |
| X02 | Supera 5 MB | — |
| X03 | Nessun titolo della riga 1 corrisponde a `ID` | il campo, l'elenco dei titoli accettati |
| X04 | Nessun titolo della riga 1 corrisponde a `Requirement` | il campo, l'elenco dei titoli accettati |
| X05 | Due o più colonne corrispondono allo stesso campo | il campo, i titoli e le lettere delle colonne |
| X06 | Le colonne sono riconosciute, ma sotto la riga 1 non c'è nessuna riga da copiare | — |

X01 e X02 sono l'unico errore riportato. Altrimenti si riportano tutti gli errori tra X03 e X05, nell'ordine dei campi del template; X06 si controlla solo quando non ce n'è nessuno.

*Scelte di Claude, dal builder check del 2026-12-13:*
- **X06.** La validazione accetta un file senza requisiti, che avvierebbe una revisione vuota. Un file convertito vuoto sarebbe quasi sempre il segno di una tabella non in riga 1, quindi il convertitore lo dice invece di restituirlo (§ 4: niente perso in silenzio).
- **Forma di un errore** nella risposta `not_converted`: `{ "code": "X0n" }`, più per X03 e X04 `"field"` (il nome della colonna del template, es. `"ID"`) e `"accepted"` (l'elenco dei titoli di § 8.2.3, nell'ordine della tabella); per X05 `"field"` e `"found"`, un elenco di `{ "title", "column" }` con il titolo come scritto nel file e la lettera della colonna (`"A"`, `"B"`, …), nell'ordine delle colonne. Il server taglia un titolo a 100 caratteri seguiti da `…`, come gli ID (T-019); la pagina lo mostra come lo riceve.

#### 8.2.5 Metodi di verifica

L'unica traduzione dei valori *(deciso da te: anche i nomi italiani; `RoD` per review of documentation o di design)*. La cella si divide su virgola, punto e virgola, barra e a capo. Ogni elemento si confronta senza maiuscole e minuscole, senza spazi ai bordi, con più spazi di fila come uno solo:

| Lettera | Nomi riconosciuti |
|---------|-------------------|
| `T` | `T`, `Test`, `Testing`, `Prova`, `Collaudo` |
| `A` | `A`, `Analysis`, `Analisi` |
| `R` | `R`, `RoD`, `Review`, `Review of Design`, `Review of Document`, `Review of Doc`, `Review of Documentation`, `Revisione`, `Riesame`, `Revisione del progetto`, `Revisione della documentazione` |
| `I` | `I`, `Inspection`, `Ispezione` |

*Proposta di Claude per i nomi oltre a quelli che hai citato, da confermare.* *Scelte di Claude:*
- un elemento riconosciuto diventa la lettera; uno non riconosciuto resta com'è scritto, e la validazione lo segnalerà (V10) con riga e colonna;
- gli elementi vuoti si tolgono e una lettera ripetuta si scrive una volta;
- gli elementi si scrivono nell'ordine originale, separati da `, `.

#### 8.2.6 File prodotto

- La struttura del template versione 1, presa da `src/template/definition.ts`: foglio `Requirements` con l'intestazione in riga 1, foglio `_meta` con `template_version` e `1`.
- Le righe copiate dalla riga 2, nell'ordine del file originale.
- Ogni valore scritto come testo, mai come formula (spec V1 § 8.7): un requisito che inizia con `=` resta testo.
- Niente formattazione, niente righe di esempio, come il template scaricabile.

### 8.3 Svuota memoria

- `DELETE /memory`. *Scelta di Claude.*
- Controlla `Origin` come `POST /reviews` → 403. Un browser non manda comunque una `DELETE` a un altro sito senza un permesso CORS che l'app non dà.
- Cancella `data/verdict-memory.json`. Un file che non c'è è già "svuotato": successo.
- Successo → 200 `{ "result": "cleared" }`. Il file non si può cancellare (per esempio è aperto in Excel su Windows) → 500 `{ "result": "clear_failed" }`, e la pagina dice di chiudere il file e riprovare.
- Non consulta lo stato delle revisioni: è la pagina a disabilitare il pulsante durante una revisione. Se arrivasse comunque durante una revisione, la revisione continua, perché ha letto la memoria all'inizio; i gruppi finiti dopo vengono salvati in un file nuovo.

### 8.4 Test

*Scelte di Claude.*
- **Convertitore:** test unitari sul modulo, con file costruiti con exceljs, come per la validazione; e test con l'app avviata in `tests/server/startup.test.ts`, come per `/reviews`. Un test prova il giro completo: il file convertito passa `validateUpload` senza errori.
- **Svuota memoria:** test unitari sull'handler con una cartella temporanea in `tests/tmp/`; con l'app avviata solo il 403 per un `Origin` estraneo e per un `Host` estraneo, perché un test non deve toccare la memoria vera dell'utente.
- **Pagina:** test dei componenti con Vitest, `jsdom` e React Testing Library (nuove dipendenze di sviluppo), con `fetch` simulato: ogni risposta di § 8.1.2, l'avanzamento, il ricollegamento, la tabella e i dettagli, la conversione. Il test end-to-end con un browser vero resta quello del piano V1 (ordine 9), che si estende al convertitore.
- **Versioni** *(scelta di Claude, 2026-12-13, scrivendo il primo task)*, fissate come le altre: `jsdom` 29.1.1, `@testing-library/react` 16.3.3, `@testing-library/dom` 10.4.2 (dipendenza richiesta dalla precedente). `jsdom` 30 e 31 richiedono Node.js 24.15, e questo PC ha la 24.14.1 (EN-1): la 29.1.1 è l'ultima che la accetta. Le altre due sono le ultime pubblicate da almeno due settimane. Claude ha provato la combinazione con Vitest 5.1.1, React 19.3.1 e TypeScript 6.0.3 in una cartella di prova: un componente con stato, `fetch` simulato e un clic passa, e `tsc` non dà errori.
- **Resa per richiesta** *(scelta di Claude, stesso giorno)*: `src/app/page.tsx` esporta `dynamic = "force-dynamic"`. In Next.js 16.4.6, senza `cacheComponents` (disattivato, e nessun `next.config` lo attiva), è l'impostazione che impedisce di prerenderizzare la pagina, e non chiama funzioni di Next.js che un test in jsdom non avrebbe.
- **Stili** *(scelta di Claude)*: ogni task aggiunge a `src/app/globals.css` le regole dei componenti che costruisce; il primo task scrive tutti i token (interfaccia § 6) e le regole di base.

### 8.5 Task

*Proposta di Claude, rivista il 2026-12-13 scrivendo il primo task:* il primo task della proposta iniziale aveva troppi obiettivi, ed è diviso in tre (1a–1c). Nell'ordine:
1. pagina:
   a. strumenti di test, token e regole di base, le quattro sezioni, la sezione 1, l'avviso di chiave mancante resa per richiesta, l'avviso sulla memoria;
   b. avanzamento e ricollegamento: `GET /reviews` all'apertura e ogni secondo durante una revisione, i testi degli stati, gli stati vuoti della sezione 4;
   c. caricamento: il selettore della sezione 3, `POST /reviews` con ogni risposta, l'elenco degli errori;
2. pagina: sezione 4, tabella e dettagli; *diviso da Claude il 2026-12-14 in tre (§ 8.1.3):*
   a. la tabella dei risultati, senza la colonna `Details`;
   b. la colonna `Details` e il pannello dei dettagli;
   c. le differenze evidenziate nella riformulazione;
3. svuota memoria: indirizzo e pulsante;
4. convertitore: modulo, indirizzo `/convert`, modulo condiviso dei controlli;
5. pagina: sezione 2.

Poi il piano V1 continua: export, end-to-end, test con l'API vera.

## 9 Lasciato al builder

Nomi dei moduli e dei componenti, struttura dei file della pagina, dentro i confini dei task.
