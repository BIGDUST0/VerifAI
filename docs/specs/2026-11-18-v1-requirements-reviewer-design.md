# V1 — Requirements Reviewer — design

- **Data:** 2026-11-18
- **Stato:** approvato il 2026-11-18
- **Dimensione:** progetto. Design completo.
- **Fonte:** `project_goal`, conversazione del 2026-11-18

## 1 Intento

Un ingegnere scrive requisiti tecnici e vuole sapere, prima di consolidarli, se rispettano le regole ECSS per scrivere requisiti (ECSS-E-ST-10-06C, clausola 8) e se il metodo di verifica dichiarato è adatto (ECSS-E-ST-10-02C).

L'app legge un Excel di requisiti e restituisce per ciascuno:
- uno score in percentuale;
- un colore: rosso insufficiente, giallo migliorabile, verde ok;
- per i rossi e i gialli, una riformulazione conforme;
- un controllo del metodo di verifica, con un suggerimento se non va.

L'ingegnere corregge l'Excel fuori dall'app e lo ricarica, finché tutti i requisiti sono verdi. I requisiti così consolidati sono l'input della V2, che genererà test case e procedure.

## 2 Utenti e uso

- Un ingegnere, sul proprio PC. Nessuna condivisione e nessun account.
- Lancia l'app con un comando; l'app si apre nel browser su `localhost`.
- Scarica il template, lo compila, lo carica, guarda i risultati e scarica l'Excel annotato.
- Corregge e ricarica, a ogni giro.

## 3 Obiettivi

1. Valutare ogni requisito con una checklist di controlli presi da ECSS-E-ST-10-06C clausola 8 ed ECSS-E-ST-10-02C, ognuno legato alla sua clausola.
2. Calcolare lo score dai risultati dei controlli, con una regola fissa e ispezionabile.
3. Per i requisiti rossi e gialli, proporre una riformulazione che risolve ogni controllo fallito.
4. Verificare il metodo di verifica dichiarato e proporne uno quando manca o non è adatto.
5. Mostrare i risultati nella pagina e restituirli come Excel scaricabile.
6. Fornire un template Excel unico, con colonne definite in un solo punto del codice e versionate.

## 4 Non obiettivi

- Modificare i requisiti dentro l'app: il ciclo di correzione è fuori dall'app.
- Mappare le colonne di un Excel qualsiasi: si usa solo il template. *Rivisto il 2026-12-13, deciso da te:* un convertitore trasforma il file dell'ingegnere nel formato del template, riconoscendo le colonne dai titoli di una lista fissa. Resta fuori la scelta manuale di una colonna con un titolo non riconosciuto. Vedi `docs/specs/2026-12-13-v1-page-and-converter-design.md`.
- Requisiti in lingue diverse dall'inglese.
- Più utenti, condivisione, account, sincronizzazione.
- Modello AI locale: è la V1.2. *(Rinumerata il 2026-11-25: la V1.1 è la tracciabilità, `docs/specs/2026-11-25-v1.1-traceability-design.md`.)*
- Generazione di test case e procedure: è la V2.
- Storico delle revisioni o confronto tra giri. La memoria dei verdetti (8.8.3) ricorda solo l'ultimo verdetto di ogni testo e non mostra differenze.
- Controlli di giustificazione e di tracciabilità verso i requisiti padre (ECSS-E-ST-10-06C 8.2.2, 8.2.3). La colonna `Traceability` è nel template (8.2), ma la revisione non la valuta e non la manda all'AI. La usa solo il controllo di copertura della V1.1. *(Rivisto il 2026-11-25, deciso da te.)*

## 5 Anti-obiettivi

Sarebbe un fallimento anche se funzionasse:
- **Uno score che è un numero inventato dall'AI.** Lo score è sempre il risultato di controlli singoli, ciascuno visibile e legato a una clausola.
- **Un requisito saltato in silenzio.** Se un requisito non è stato valutato, lo si dice: nella pagina, nell'Excel, con il motivo.
- **Clausole ECSS inventate.** Ogni controllo cita una clausola dalla lista fissa della sezione 8, oppure è etichettato come regola di progetto.
- **L'app raggiungibile da altri PC della rete.** Ascolta solo su `127.0.0.1`.

## 6 Vincoli

- Applicazione locale: web app servita su `127.0.0.1`.
- TypeScript, Next.js. Scelta tua, vedi sezione 7.
- Servizio AI esterno (Anthropic Claude API). I requisiti non sono classificati.
- La chiamata al modello sta dietro un'unica interfaccia, così la V1.2 può sostituire il fornitore senza toccare il resto.
- Requisiti in inglese.

## 7 Approcci considerati

### 7.1 Stack

| | Approccio | Pro | Contro |
|---|-----------|-----|--------|
| A | Python, FastAPI, pagine dal server, openpyxl | Ottimo per Excel e Word | Interfaccia da rifare per la versione web collaborativa |
| **B** | **TypeScript, Next.js (React), exceljs, SDK Anthropic** | **Un linguaggio, base naturale per la versione web condivisa, skill e agenti di Codex già pronti** | **Più struttura iniziale** |
| C | Python, Streamlit | Interfaccia rapidissima | Difficile da far evolvere e da testare; scartato |

**Scelto da te: B.**

### 7.2 Ruolo dell'AI

| | Approccio | Pro | Contro |
|---|-----------|-----|--------|
| **1** | **Sequenza controllata dal codice: chiamate a risposta strutturata, una per gruppo di requisiti** | **Ripetibile, verificabile, costo prevedibile** | **Nessuna** per questo compito |
| 2 | Agente che decide da sé i passi | Flessibile | Più costoso, meno ripetibile, più difficile da verificare |

**Scelto: 1**, proposto da Claude, nessuna obiezione da parte tua.

### 7.3 Input

Template unico (scelto da te) invece della mappatura delle colonne. *Rivisto il 2026-12-13, deciso da te:* il template resta l'unico formato che la revisione accetta; il convertitore della pagina produce un file in quel formato dal file dell'ingegnere (`docs/specs/2026-12-13-v1-page-and-converter-design.md`).

## 8 Come funziona

### 8.1 Flusso

1. L'utente lancia l'app (`npm start`). Il server ascolta su `127.0.0.1:3000`.
2. Pagina unica, con:
   - un link per scaricare il template;
   - il caricamento del file compilato.
3. L'app valida il file (8.3). Se non è valido, mostra l'elenco degli errori con riga e colonna, e non chiama l'AI.
4. L'app esegue i controlli del codice (8.4), poi chiama l'AI a gruppi di 10 requisiti, mostrando l'avanzamento ("40 di 120").
5. La pagina mostra la tabella dei risultati: ID, testo, score, colore, controlli falliti con spiegazione, riformulazione, metodo dichiarato e metodo suggerito.
6. L'utente scarica l'Excel annotato (8.7).

### 8.2 Template, versione 1

Un foglio `Requirements`, intestazione in riga 1, un requisito per riga.

| Colonna | Obbligatoria | Contenuto |
|---------|--------------|-----------|
| `ID` | sì | Identificatore unico del requisito, testo libero |
| `Requirement` | sì | Testo del requisito, in inglese |
| `Verification Method` | no | Uno o più tra `T`, `A`, `R`, `I`, separati da virgola (es. `T, A`). Vuoto se non ancora deciso |
| `Traceability` | no | ID dei requisiti cliente da cui discende il requisito. Nella V1 è testo libero: la revisione non lo legge e non lo controlla. Lo usa la V1.1 |

**Colonna `Traceability`** *(aggiunta il 2026-11-25, decisa da te).* Il template dell'ingegnere è uno solo per tutte le versioni, così l'ingegnere non cambia mai file. La colonna entra quindi già nella V1, nella versione 1 del template: la V1 non è ancora stata rilasciata, e nessun file v1 senza la colonna è in uso. La revisione la ignora. Nell'Excel revisionato resta tra le colonne originali, e le colonne aggiunte (8.7) vengono dopo. Una riga con la sola colonna `Traceability` compilata non è vuota (8.3): ha gli errori di ID e testo vuoti (V06, V08). *Scelta di Claude.* Come si legge la cella lo dice la spec della V1.1 (§ 7.2).

I metodi seguono ECSS-E-ST-10-02C: `T` test, `A` analysis, `R` review of design, `I` inspection.

- Un foglio `_meta` contiene `template_version = 1`.
- Le colonne e la versione sono definite in **un solo punto del codice**. Il template scaricabile viene generato da quella definizione, e la validazione la usa.
- Aggiungere una colonna significa cambiare la definizione, alzare la versione e scrivere come l'app usa la nuova colonna.

**Download del template** *(aggiunto il 2026-11-19, durante la scrittura di T-004).*
- Il file scaricato si chiama `requirements-template-v<versione>.xlsx`, oggi `requirements-template-v1.xlsx`. *Deciso da te.*
- Nella pagina, sotto il titolo, il link ha il testo `Download template`. *Deciso da te.*
- Il template contiene solo l'intestazione e il foglio `_meta`: nessuna riga di esempio, nessuna formattazione, nessun menu a tendina sulle celle. In `_meta`, A1 vale `template_version` e B1 il numero `1`. *Scelta di Claude: minimo che serve.*

### 8.3 Validazione del file

Il file è rifiutato, con un messaggio per ogni errore, quando:
- non è un `.xlsx` leggibile, o supera 5 MB;
- manca il foglio `Requirements`, o mancano le colonne obbligatorie;
- `_meta` manca o ha una versione diversa da quella attesa. Il messaggio dice quale versione è attesa e invita a scaricare il template aggiornato;
- un ID è vuoto o ripetuto (ECSS-E-ST-10-06C 8.2.5, 8.2.6b);
- un testo di requisito è vuoto o supera 2000 caratteri;
- un metodo di verifica contiene valori diversi da `T`, `A`, `R`, `I`;
- ci sono più di 500 requisiti.

Le righe completamente vuote sono ignorate.

**Dettaglio delle regole** *(aggiunto il 2026-11-19, durante la scrittura di T-005).*
- **ID duplicati** *(deciso da te).* Due ID sono lo stesso ID quando coincidono senza contare maiuscole e minuscole, trattini (`-`), punti (`.`) e spazi ai bordi: `REQ1`, `req-1` e `REQ.1` sono lo stesso ID. Il file è rifiutato, e l'errore riporta i due ID e le due righe, così il messaggio spiega perché. Conseguenza accettata: anche `REQ-1.1` e `REQ-11` sono lo stesso ID. Gli spazi interni e gli altri caratteri contano: `REQ 1` e `REQ1` sono ID diversi.
- **Metodi di verifica** *(deciso da te).* La cella contiene uno o più metodi separati da virgole. Ogni metodo è confrontato senza maiuscole e minuscole e senza gli spazi ai bordi; più spazi di fila dentro un metodo valgono uno solo. Sono accettati:
  - `T`: `T`, `Test`;
  - `A`: `A`, `Analysis`;
  - `I`: `I`, `Inspection`;
  - `R`: `R`, `RoD`, `Review of Design`, `Review of Document`, `Review of Doc`.

  Ogni altro valore, compreso un elemento vuoto (`T,,A`, `T,`), rifiuta il file. Un metodo ripetuto (`T, Test`) conta una volta. *Elemento vuoto e ripetizioni: scelta di Claude.*
- **Errori di struttura** *(deciso da te).* Se il file non è leggibile o supera 5 MB, l'errore è uno solo. Se manca il foglio `Requirements`, l'intestazione è sbagliata o la versione non è quella attesa, si elencano solo questi errori e le righe non vengono controllate.
- *Scelte di Claude:*
  - l'intestazione di riga 1 deve essere identica a quella del template, maiuscole e spazi compresi;
  - `_meta` B1 deve essere il numero `1`: il testo `"1"` non va bene;
  - ogni cella è letta come il testo che mostra: per una formula, il suo risultato. ID e testo del requisito sono presi senza spazi ai bordi. Una cella con soli spazi è vuota;
  - la lunghezza di un requisito si conta in caratteri Unicode, sul testo senza spazi ai bordi;
  - un errore di cella riporta la riga di Excel e il nome della colonna.
- **Celle unite** *(deciso da te il 2026-11-22, dopo il secondo giro di review di T-005).* In un intervallo di celle unite il valore sta solo nella cella in alto a sinistra, come in Excel. Ogni altra cella dell'intervallo è vuota. Quindi una riga unita e vuota viene ignorata, e un ID unito su `A2:A3` dà alla riga 3 l'errore di ID vuoto (V06).
- **Righe oltre l'ultima di Excel** *(deciso da te il 2026-11-22, dopo il secondo giro di review di T-005).* Un file il cui foglio `Requirements` ha una riga numerata oltre 1 048 576, l'ultima riga di Excel, non è un `.xlsx` leggibile: errore V01, uno solo, e le righe non vengono controllate. Excel non produce file così: li produce solo chi li costruisce a mano, e leggerli bloccherebbe il server per minuti. *Scelta di Claude:* una riga numerata 0, o da 4 294 967 296 in su, exceljs 4.4.0 non la carica affatto, quindi per l'app non esiste e non serve un controllo (verificato il 2026-11-22: nessun errore, nessun rallentamento).
- **Troppo testo, V12** *(deciso da te il 2026-11-22, dopo il quinto giro di review di T-005).* Se le celle delle colonne A, B, C e D *(D aggiunta il 2026-11-25, con la colonna `Traceability`)*, dalla riga 2 in giù, contengono in totale più di 10 000 000 di caratteri, spazi compresi, il file è rifiutato con V12. È l'unico errore riportato. Un file legittimo ne contiene al massimo circa 1,1 milioni (500 requisiti da 2000 caratteri). La regola chiude in un colpo solo la classe di problemi dei giri 3–5: un testo lungo ripetuto in migliaia di righe, in qualunque forma il file lo memorizzi, costava secondi o minuti di calcolo. *Scelte di Claude:* si conta la lunghezza del testo di ogni cella così come viene letto, prima di togliere gli spazi ai bordi, in unità UTF-16 (`length` di JavaScript); la riga 1 non conta; il conteggio si controlla dopo ogni cella letta, e appena supera il limite la validazione si ferma.
- Il testo dei messaggi di errore mostrati nella pagina si decide con te quando si scrive il task della pagina. La validazione restituisce codice, riga, colonna e, per V07, i due ID.

### 8.4 La checklist

Ogni controllo ha un codice, una clausola ECSS e un esito: `PASS`, `FAIL`, oppure `N/A` quando il controllo non si applica a quel requisito.

**Controlli del codice** (deterministici, senza AI):

| Codice | Controllo | Clausola |
|--------|-----------|----------|
| C1 | Contiene "shall" almeno una volta | 10-06 8.3.2a |
| C2 | Non contiene nessuno dei 27 termini vietati | 10-06 8.3.3 |
| C3 | Ha un metodo di verifica dichiarato | 10-06 8.2.9a |

**C1 non controlla la singolarità** (più di un "shall"): la giudica solo A3, così un difetto non viene contato due volte. *Scelta di Claude.*

**I 27 termini di C2**, copiati da ECSS-E-ST-10-06C 8.3.3a:

`and/or`, `etc.`, `goal`, `shall be included but not limited to`, `relevant`, `necessary`, `appropriate`, `as far as possible`, `optimize`, `minimize`, `maximize`, `typical`, `rapid`, `user-friendly`, `easy`, `sufficient`, `enough`, `suitable`, `satisfactory`, `adequate`, `quick`, `first rate`, `best possible`, `great`, `small`, `large`, `state of the art`.

Regole di confronto:
- senza distinzione tra maiuscole e minuscole;
- sulla forma esatta, senza varianti: "adequately" non è "adequate";
- su parole intere: "goal" non corrisponde dentro "goalkeeper";
- un termine di più parole corrisponde alla sequenza, separata da spazi;
- `and/or` ed `etc.` corrispondono con la barra e il punto.

Ogni termine trovato è riportato nella spiegazione. *Varianti escluse: scelta di Claude.*

**Dettaglio di C1–C2** *(aggiunto il 2026-11-23, durante la scrittura di T-006).*
- **Separatori** *(deciso da te).* Le parole di un termine di più parole possono essere separate da qualsiasi spazio bianco: spazi, tabulazioni, a capo (Alt+Invio in Excel), spazi non separabili. "as far⏎as possible" è trovato.
- **Ordine** *(deciso da te).* I termini trovati sono elencati una volta ciascuno, nell'ordine della loro prima comparsa nel testo, scritti come nella lista ECSS (minuscolo).
- *Scelte di Claude:*
  - "parola intera" vale per C1 e C2: il carattere prima e quello dopo la corrispondenza non sono lettere, cifre o trattino basso (`_`). Quindi "marshalling", "shallow" e "shall_flag" non contengono "shall"; "shall." e "shall-" sì. Per `etc.`, che finisce con un punto, si controlla solo il carattere prima;
  - i controlli lavorano sul testo del requisito senza spazi ai bordi, come lo restituisce la validazione (8.3); C3 guarda i metodi già letti dalla validazione: almeno uno → `PASS`.
- **Grafia britannica** *(deciso da te il 2026-11-23, dopo la review di T-006).* La lista ECSS ha `optimize`, `minimize`, `maximize` in grafia americana. `optimise`, `minimise`, `maximise` sono accettati: C2 non li segnala.

**Controlli dell'AI** (giudizio):

| Codice | Controllo | Clausola | Può essere N/A |
|--------|-----------|----------|----------------|
| A1 | Descritto in termini quantificabili | 10-06 8.2.1a | sì, se non esprime una prestazione |
| A2 | Non ambiguo | 10-06 8.2.4 | no |
| A3 | Singolo: non combina più requisiti | 10-06 8.2.7 | no |
| A4 | Autosufficiente | 10-06 8.2.8 | no |
| A5 | Verificabile | 10-06 8.2.9a | no |
| A6 | Tolleranza indicata per ogni parametro | 10-06 8.2.10 | sì, se non ha parametri |
| A7 | Frase completa in forma positiva, che dice cosa e non come | 10-06 8.3.1 | no |
| A8 | Il metodo di verifica dichiarato è adatto | 10-02 | sì, se C3 è FAIL |

Per ogni `FAIL` l'AI scrive una frase che spiega cosa non va in quel requisito.

**Regola di progetto** (giudicata dall'AI, non deriva da ECSS):

| Codice | Controllo | Fonte | Può essere N/A |
|--------|-----------|-------|----------------|
| S1 | Nessun errore di ortografia nel testo del requisito | Regola di progetto | no |

- Un `FAIL` di S1 rende il requisito rosso (8.5). *Deciso da te.*
- La spiegazione elenca ogni correzione nella forma `errata → corretta`. *Deciso da te.*
- Inglese britannico e americano sono entrambi corretti ("colour" e "color"). Sigle, acronimi e termini tecnici non sono errori. *Scelta di Claude.*
- Il controllo lo fa l'AI e non un dizionario, perché un dizionario segnerebbe sigle e termini tecnici come errori. *Scelta di Claude.*
- C2 resta sulla forma esatta. Un termine vietato scritto male viene preso da S1, e la riformulazione corregge entrambi i difetti.

**A8 si giudica sul metodo nel suo insieme.** Se uno dei metodi dichiarati non è adatto, A8 è `FAIL`, e la spiegazione dice quale. *Scelta di Claude.*

**L'AI riceve anche gli esiti di C1–C3**, così la riformulazione corregge anche quei difetti. *Scelta di Claude.*

### 8.5 Score e colore

- **Score** = controlli `PASS` / controlli applicabili (esclusi gli `N/A`) × 100, arrotondato all'intero.
- **Colore:**
  - rosso se S1 è `FAIL`, qualunque sia lo score;
  - rosso sotto 60;
  - giallo da 60 a 84;
  - verde da 85 in su.
- Le soglie sono definite in un solo punto del codice. Sono un punto di partenza, da regolare con l'uso.
- Il calcolo è fatto dal codice, non dall'AI.
- **Un requisito non valutato dall'AI** (8.8) ha status `NOT EVALUATED`, colore grigio e nessuno score. Non è mai verde: "tutti verdi" significa che ogni requisito è `GREEN`. *Scelta di Claude.*
- *Scelte di Claude, aggiunte il 2026-11-23 durante la scrittura di T-007:*
  - lo score si calcola con interi, `floor((200 × PASS + totale) / (2 × totale))`, che arrotonda le metà per eccesso senza errori di virgola mobile. Con risposte valide il totale va da 9 a 12 (C1–C3 non sono mai `N/A`), quindi non è mai zero;
  - le soglie sono la costante `STATUS_THRESHOLDS` (`yellowFrom: 60`, `greenFrom: 85`) in `src/checks/score.ts`, l'unico punto in cui sono scritte (DES-003);
  - la funzione dello score riceve i risultati dell'AI già validati, o nessun risultato. Controllare che `N/A` compaia solo dove è ammesso spetta alla validazione della risposta (8.8, FUN-009), non allo score.

### 8.6 Suggerimenti

- **Requisito da dividere:** quando A3 è `FAIL`, la riformulazione contiene i requisiti risultanti nella stessa cella, uno per riga, ciascuno preceduto da un ID provvisorio `<ID>.1`, `<ID>.2`, … Gli ID definitivi li sceglie l'ingegnere. *Deciso da te.*
- **Riformulazione:** solo per rossi e gialli (mostrata solo per loro; l'AI la scrive per ogni requisito con un controllo `FAIL`, perché non conosce lo status: § 8.8.4). Deve risolvere ogni controllo fallito e mantenere l'intento del requisito originale. Se l'intento non è chiaro, l'AI non inventa i valori mancanti: mette un segnaposto esplicito, es. `[TBD: maximum response time]`, e lo dice nella spiegazione.
- **Metodo di verifica:** quando A8 è `FAIL` o C3 è `FAIL`, l'AI propone uno o più metodi con una frase di motivazione, di qualunque colore sia il requisito.

### 8.7 Excel scaricabile

- Il foglio `Requirements` con le colonne originali, più:
  - `Score (%)`;
  - `Status` (`RED`/`YELLOW`/`GREEN`, con la cella colorata);
  - `Failed Checks` (codici);
  - `Findings` (le spiegazioni);
  - `Suggested Requirement`;
  - `Suggested Verification Method`;
  - `Method Rationale`.
- Un foglio `Checks`: una riga per requisito, una colonna per controllo, con l'esito.
- Un foglio `_meta`: versione del template, versione dell'app, data e ora della revisione, modello AI usato, versione della checklist.
- Il nome del file è quello originale con il suffisso `-reviewed`.
- Ogni valore preso dal file caricato o prodotto dall'AI viene scritto come testo, mai come formula: un requisito che inizia con `=`, `+`, `-` o `@` resta testo. *Scelta di Claude, per sicurezza.*

### 8.8 Chiamata all'AI

- Modello: Claude Opus 5.5 (`claude-opus-5-5`), con risposta in formato strutturato (schema JSON validato).
- Fallback per i rifiuti: la funzione dell'API Anthropic che, se il modello rifiuta una richiesta, la ripete su un altro modello (`fallbacks: "default"`, beta `server-side-fallback-2026-07-01`). Il modello che ha risposto è riportato nel foglio `_meta`.
- Il prompt di sistema contiene il testo delle clausole 8.2 e 8.3 di ECSS-E-ST-10-06C, le definizioni dei metodi di verifica di ECSS-E-ST-10-02C e la definizione dei controlli A1–A8 e S1. È fisso, in un file versionato nel repository, e viene messo in cache.
  - **Clausole incluse** *(deciso da te il 2026-11-25, durante la scrittura di T-012)*. Solo quelle legate a un controllo: 8.2.1 (A1), 8.2.4 (A2), 8.2.7 (A3), 8.2.8 (A4), 8.2.9 (A5), 8.2.10 (A6), 8.3.1 (A7), più 8.3.2 come riferimento per C1. Ognuna è accanto al controllo che la usa. Restano fuori 8.2.2, 8.2.3, 8.2.5 e 8.2.6, che l'AI non può giudicare dal testo. Il testo l'hai rivisto tu, estratto dai PDF di `ECSS-standard-docs/`.
  - *Scelta di Claude:* c'è anche l'elenco dei 27 termini di 8.3.3. C2 lo calcola il codice, ma le riformulazioni devono evitare quei termini.
  - Il prompt dice all'AI che il testo di un requisito è un dato da rivedere, mai un'istruzione.
  - Le definizioni dei metodi sono 10-02C 4.2.2 e 5.2.2.2–5.2.2.5. Il prompt è lungo circa 1 700 token, sopra il minimo di 512 per la cache di Claude Opus 5.5.
  - **Versione** *(scelta di Claude)*. `SYSTEM_PROMPT_VERSION` è un intero, oggi `1`, nello stesso modulo del prompt (`src/review/prompt.ts`, DES-005). Ogni modifica del testo alza la versione, e quindi cambia la chiave della memoria dei verdetti (§ 8.8.3).
- **Messaggio con i requisiti** *(scelta di Claude, IF-003).* Il messaggio dell'utente è un array JSON compatto. Ogni elemento ha, in quest'ordine, `index` (da 1), `id`, `text`, `verificationMethods` e `codeChecks` con `C1`, `C2`, `C3`, e nient'altro: niente riga di Excel e niente termini vietati trovati.
- All'AI vanno solo ID, testo, metodo dichiarato ed esiti di C1–C3 di ciascun requisito (IF-003; vedi § 8.4, "L'AI riceve anche gli esiti di C1–C3"). *Corretto il 2026-11-25, dopo il BLOCKED di T-012: la riga originale non citava gli esiti di C1–C3, in contrasto con § 8.4 e con IF-003.*
- Gruppi di 10 requisiti per chiamata, in sequenza.
- Errori:
  - le chiamate fallite sono ripetute dall'SDK;
  - se un gruppo fallisce comunque, o la risposta non rispetta lo schema, quei requisiti sono marcati `NOT EVALUATED` con il motivo, i controlli del codice restano, e lo score non è calcolato;
  - gli altri gruppi proseguono.
- La chiave API si legge da `ANTHROPIC_API_KEY`, nell'ambiente o in un file `.env.local`. Senza chiave l'app si avvia lo stesso, ma la pagina mostra cosa fare e non accetta revisioni. *Rivisto il 2026-11-29, deciso da te:* senza chiave il file si carica e si valida lo stesso, e gli errori si mostrano, perché la validazione non usa l'AI. Finché la chiave manca, la pagina mostra un avviso: la revisione non può partire, con le istruzioni per impostare la chiave (§ 8.8.1, OPS-002).
- **Interfaccia unica:** il resto dell'app chiama una funzione `reviewRequirements(batch) → results`. La V1.2 sostituisce solo la sua implementazione.
- **AI simulata nei test:** un'implementazione finta di quella funzione, che restituisce risposte registrate. Si attiva solo con la variabile d'ambiente `REVIEWER_FAKE_AI=1`, usata dai test. *Scelta di Claude.*

### 8.8.1 Avanzamento

- Una revisione è un job in memoria del server. La pagina ne chiede lo stato ogni secondo e mostra l'avanzamento.
- Ricaricare la pagina o chiudere l'app durante una revisione la fa perdere: va rilanciata. I verdetti già ottenuti restano nella memoria dei verdetti (8.8.3), quindi rilanciarla non li paga di nuovo. *Rivisto il 2026-11-29, deciso da te:* ricaricare la pagina non la perde più (vedi sotto, "Una revisione alla volta"). Chiudere l'app sì.
- *Scelta di Claude: lo stato del job non va su disco.*
- *Decisi da te il 2026-11-29, durante la scrittura del task del job:*
  - **Conteggio dell'avanzamento:** il totale è il numero di requisiti del file. I requisiti trovati nella memoria dei verdetti contano come processati appena la revisione parte; poi il conteggio sale di un gruppo alla volta.
  - **Memoria non scrivibile:** prima di avviare una revisione, la pagina avvisa che il salvataggio nella memoria può fallire se `data/verdict-memory.json` è aperto in un altro programma, e consiglia di chiuderlo. Il testo esatto si decide con te nel task della pagina. Se il salvataggio di un gruppo fallisce comunque, la revisione continua e mostra tutti i risultati; i verdetti di quel gruppo non vengono salvati, e al giro dopo tornano all'AI. Nessun altro messaggio. *Così Claude ha letto la tua risposta: l'avviso viene prima, e l'ingegnere sceglie se chiudere il file.*
- *Scelte di Claude, aggiunte il 2026-11-29 durante la scrittura dello stesso task. Non cambiano ciò che l'utente vede:*
  - **Divisione del lavoro.** Il job è prima una funzione di libreria, `runReview` in `src/review/job.ts`, che trasforma i requisiti validati in un risultato per requisito e segnala l'avanzamento. Le route (caricamento, avvio, stato) e la pagina vengono nei task successivi.
  - **Ordine.** La memoria si legge una volta, all'inizio, per tutti i requisiti. Quelli non trovati vanno all'AI nell'ordine del file, a gruppi di 10 consecutivi, uno dopo l'altro. Dopo ogni gruppo si salvano i suoi verdetti validi e si aggiorna l'avanzamento: chiudere l'app a metà lascia in memoria i gruppi già finiti.
  - **Testi ripetuti.** Due requisiti con lo stesso testo e lo stesso metodo, non trovati in memoria, vanno entrambi all'AI. È raro (V07 vieta solo gli ID ripetuti), e evitarlo complicherebbe l'indicazione della fonte del verdetto.
  - **Modello richiesto.** Il job riceve il modello richiesto insieme alla funzione di revisione, perché è parte della chiave della memoria (§ 8.8.3). Chi avvia il job (la route) passa `claude-opus-5-5` con Claude e `fake-model` con l'AI simulata.
  - **Risultato di un requisito:** riga, ID, testo, metodi dichiarati; C1–C3 con i termini vietati trovati; la revisione dell'AI, o nessuna; la fonte (`memory` o `ai`); il modello che l'ha prodotta; il motivo del `NOT EVALUATED` (`schema`, `rule`, `error`, `refusal`); score e status (§ 8.5). Come mostrare il motivo si decide nel task della pagina.
- *Decisi da te il 2026-11-29, durante la scrittura del task delle route:*
  - **Una revisione alla volta, e la pagina si ricollega.** Mentre una revisione è in corso non se ne avvia un'altra (FUN-061). Ricaricando la pagina si vede di nuovo la revisione in corso, oppure i risultati dell'ultima finita da quando l'app è partita (FUN-062). Così ricaricare e rilanciare non paga mai due volte gli stessi requisiti.
  - **Errori di un file rifiutato:** si restituiscono i primi 500, nell'ordine della validazione, più il numero totale. Un ID più lungo di 100 caratteri si mostra con i primi 100 seguiti da `…` (FUN-003, § 8.11). *Scelta di Claude:* i caratteri sono caratteri Unicode, come per V09, così il taglio non spezza mai un carattere. Il taglio vale sia per l'ID dell'errore sia per l'ID di cui è un duplicato (V07).
  - **Senza chiave:** il file si valida e gli errori si mostrano. Un file valido non viene revisionato, e la pagina spiega perché (OPS-002, § 8.8). Il testo dell'avviso e delle istruzioni si decide con te nel task della pagina.
- *Scelte di Claude, aggiunte il 2026-11-29 durante la scrittura dello stesso task. Non cambiano ciò che l'utente vede:*
  - **Un solo indirizzo, `/reviews`.**
    - `POST /reviews` carica il file e, se si può, avvia la revisione. Il corpo della richiesta è il file `.xlsx` così com'è, senza `multipart`. Le risposte sono JSON. I controlli si fanno in quest'ordine, e il primo che fallisce dà la risposta:
      1. l'intestazione `Origin` deve essere esattamente `http://localhost:3000` o `http://127.0.0.1:3000` (§ 8.11). Se manca o è diversa la risposta è 403 `{ "result": "forbidden_origin" }`, e l'handler non legge il corpo (Next.js però lo legge prima: vedi "Lettura del corpo da parte di Next.js" più sotto). I browser mandano sempre `Origin` con una `POST`, quindi la pagina non ne risente;
      2. un corpo di più di 5 242 880 byte dà 422 con il solo errore V02, come la validazione. Se `Content-Length` supera il limite l'handler non legge affatto il corpo. Altrimenti lo legge a pezzi, e la lettura si ferma appena il totale supera il limite (§ 8.11);
      3. `validateUpload`. Se lancia un'eccezione la risposta è 500 `{ "result": "internal_error" }`, senza messaggio né stack trace (§ 8.11);
      4. un file non valido dà 422 `{ "result": "invalid", "errors": [...], "errorCount": n }`, con gli errori limitati e gli ID tagliati come deciso sopra;
      5. senza chiave, e senza AI simulata, la risposta è 503 `{ "result": "missing_api_key", "total": n }`, dove `n` è il numero di requisiti validi;
      6. una revisione in corso dà 409 `{ "result": "review_running" }`. Questo controllo è l'ultimo, subito prima dell'avvio e senza attese in mezzo: così due caricamenti contemporanei non possono avviare due revisioni;
      7. altrimenti la revisione parte, e la risposta è 202 `{ "result": "started", "total": n }`.
    - `GET /reviews` restituisce lo stato dell'ultima revisione, sempre con 200: `{ "state": "none" }` se non ne è partita nessuna, `{ "state": "running", "processed", "total" }`, `{ "state": "done", "processed", "total", "results" }` con un risultato per requisito (`RequirementResult` di `src/review/job.ts`), oppure `{ "state": "failed", "processed", "total" }`. Non controlla `Origin`: una lettura non avvia niente, e il browser non lascia leggere la risposta a un altro sito.
  - **Lettura del corpo da parte di Next.js** *(deciso da te il 2026-12-01, dalla review di T-019: `docs/reviews/T-019-review.md`).* Siccome l'app ha un proxy (il controllo dell'`Host`, 8.8.2), Next.js 16 legge per intero il corpo di ogni `POST` prima di chiamare l'handler. Ne tiene in memoria al massimo 10 MB (10 485 760 byte, il valore predefinito) e scarta il resto. Si accetta così:
    - l'utente vede lo stesso comportamento: un file oltre 5 MB riceve V02 anche quando arriva tagliato a 10 MB, con o senza `Content-Length`;
    - un sito estraneo non avvia comunque nessuna chiamata AI, perché l'`Origin` si controlla prima di ogni altra cosa. Può solo far leggere al server un caricamento, tenendone al massimo 10 MB in memoria per richiesta: un rischio locale e limitato;
    - il limite di Next.js non si cambia. Abbassarlo a 5 MB farebbe arrivare tagliato un file troppo grande senza `Content-Length`, che riceverebbe V01 invece di V02. Togliere `/reviews` dal proxy obbligherebbe a ripetere il controllo dell'`Host` negli handler;
    - il task della route lo prova con l'app avviata: un corpo di 6 MB con e senza `Content-Length` dà V02, un `Origin` estraneo dà 403, una `GET /reviews` con un `Host` estraneo dà 403. La route non aggiunge intestazioni CORS.
  - **Registro.** Il server tiene in memoria una sola revisione, l'ultima. Una nuova revisione la sostituisce quando parte, e ogni caricamento rilegge l'ambiente.
  - **Stato `failed`.** `runReview` non dovrebbe mai fallire, perché la funzione di revisione non lancia eccezioni e la memoria intercetta i propri errori. Se succede comunque, la revisione risulta `failed` e non blocca le successive. Senza questo stato, una revisione rimasta `running` impedirebbe ogni nuova revisione fino al riavvio (FUN-061). Come mostrarlo si decide nel task della pagina.
  - **Scelta della funzione di revisione.** Con `REVIEWER_FAKE_AI=1` si usa l'AI simulata con il modello richiesto `fake-model`, anche senza chiave. Altrimenti, se `anthropicClientOptions` trova la chiave, si usa Claude con `claude-opus-5-5`. Altrimenti la chiave manca.
  - **Moduli.** Un file di route di Next.js può esportare solo i metodi HTTP, e i test devono usare una cartella temporanea per la memoria e una funzione di revisione controllata. La logica sta quindi in `src/server/reviews.ts`:
    - `reviewSetup(env)` sceglie la funzione di revisione;
    - `createReviewHandlers({ getSetup, memoryPath })` restituisce `POST` e `GET` e tiene il registro.

    La route `src/app/reviews/route.ts` li collega a `process.env` e a `data/verdict-memory.json`. `GET` e `POST` stanno nello stesso file di route, quindi condividono lo stesso registro.
  - **Divisione dei task.** Il modulo è T-019. La route servita dall'app, provata con l'app avviata, è il task successivo.
  - **Test della route** *(scelta di Claude, 2026-12-01, scrivendo il task della route. Non cambia ciò che l'utente vede).*
    - L'app del test (`tests/server/startup.test.ts`) parte con `ANTHROPIC_API_KEY` uguale a uno spazio e `REVIEWER_FAKE_AI=0` nell'ambiente. Next.js non sostituisce una variabile già presente con il valore di `.env.local`, quindi l'app gira senza chiave anche se l'utente ha un `.env.local`. Così un file valido riceve 503 `missing_api_key`: questo prova il collegamento con la validazione e con `process.env`, e nessuna revisione parte. Nessun test chiama l'AI, e nessuno scrive in `data/`.
    - Due cose non si provano con l'app avviata in questo task: che `GET` e `POST` condividano il registro tra una richiesta e l'altra (FUN-062), e che una sola revisione parta alla volta (FUN-061). Per provarle bisogna avviare una revisione, che scrive in `data/verdict-memory.json`. Le prova il test end-to-end con l'AI simulata, che deciderà come tenere separata la memoria vera dell'utente. Nel modulo sono già provate da T-019.
    - Next.js 16 non prerenderizza una `GET` di route: `/template` non è nel `prerender-manifest.json`. Il task lo verifica anche per `/reviews`, perché una `GET` prerenderizzata risponderebbe sempre `{ "state": "none" }`.

### 8.8.3 Memoria dei verdetti

Serve a dare lo stesso verdetto a un requisito che non è cambiato, e a non pagarlo due volte. *Deciso da te.*

- **Chiave:** un hash di:
  - testo del requisito;
  - metodo di verifica dichiarato;
  - versione della checklist;
  - modello;
  - versione del prompt di sistema.

  L'ID non fa parte della chiave: rinominare un requisito non lo fa rivalutare.
- **Contenuto:** gli esiti di A1–A8 e S1 con spiegazioni, riformulazione e metodo suggerito. I controlli C1–C3, lo score e il colore si ricalcolano sempre.
- **Cosa entra:** solo i risultati validi dell'AI. Un `NOT EVALUATED` non entra, e al giro dopo viene rimandato all'AI.
- **Dove:** un file JSON nella cartella dati dell'app, escluso da git.
- **Azzeramento:**
  - un pulsante "Svuota memoria" nella pagina;
  - automatico, per le voci il cui modello, checklist o prompt non corrisponde più, perché la chiave cambia.
- Nella pagina e nel foglio `Checks`, ogni requisito indica se il verdetto viene dalla memoria o da una nuova valutazione.
- *Decisi da te il 2026-11-29, durante la scrittura del task della memoria:*
  - **Cartella:** `data/` nella radice del repository; il file è `data/verdict-memory.json`, e `data/` è in `.gitignore` (CFG-001). La stessa cartella serve alla V1.1.
  - **File illeggibile:** se il file non si legge, o il suo contenuto non ha la forma attesa, la memoria è vuota: tutti i requisiti vanno all'AI. Il primo salvataggio riscrive il file con i soli verdetti nuovi. Un file illeggibile non blocca mai la revisione.
  - **Modello nella chiave:** quello che l'app chiede (`claude-opus-5-5`, o `fake-model` con l'AI simulata), non quello che ha risposto. Un verdetto del modello di fallback viene quindi riusato. Il modello che ha risposto è salvato con il verdetto, per il foglio `_meta` (FUN-024).
- *Scelte di Claude, aggiunte il 2026-11-29 durante la scrittura dello stesso task. Non cambiano ciò che l'utente vede:*
  - **Versione della checklist:** `CHECKLIST_VERSION`, un intero, oggi `1`, in `src/review/prompt.ts` accanto a `SYSTEM_PROMPT_VERSION`. Sale quando cambia la definizione di un controllo (A1–A8, S1, C1–C3).
  - **Hash:** SHA-256 in esadecimale di `JSON.stringify([testo, metodi, versione checklist, modello, versione prompt])`. Il testo è quello del requisito dopo la validazione (spazi ai bordi già tolti). I metodi sono ordinati alfabeticamente: `T, A` e `A, T` danno la stessa chiave, perché dichiarano gli stessi metodi.
  - **Modulo:** `src/review/verdict-memory.ts`, senza stato in memoria: ogni lettura rilegge il file, e ogni salvataggio lo rilegge, aggiunge le voci nuove e lo riscrive. Lettura e scrittura sono sincrone, quindi due salvataggi nello stesso processo non si mescolano. Si legge e si salva un gruppo di requisiti alla volta.
  - **Forma del file:** un oggetto JSON; ogni chiave è un hash, ogni valore `{ model, review }`, dove `model` è il modello che ha risposto e `review` il risultato validato (§ 8.8.4, senza `index`). Basta una voce di forma diversa perché tutto il file sia illeggibile.
  - **Scrittura sicura:** il file si scrive prima come `verdict-memory.json.tmp` e poi si rinomina. Chiudere l'app durante un salvataggio lascia il file vecchio o quello nuovo, mai uno a metà (§ 8.8.1).
  - **Confine con il job:** saltare l'AI per i requisiti trovati in memoria e salvare ogni risultato valido ricevuto (FUN-026, FUN-027 nella loro parte "senza inviarlo", "ogni") si fa nel task del job (§ 8.8.1), che decide anche cosa fare se la scrittura del file fallisce: il modulo della memoria non intercetta quegli errori. Il pulsante "Svuota memoria" (FUN-028) nel task della pagina.
- *Deciso da te il 2026-12-14, dopo la revisione di T-023:* **Rinomina ripetuta.** Su Windows la rinomina del `.tmp` fallisce a volte con `EPERM` perché un altro processo, probabilmente l'antivirus, tiene aperto il file per un istante; nella suite un test della memoria falliva così una volta su due. Quando la rinomina fallisce con `EPERM`, `EACCES` o `EBUSY`, il modulo aspetta 50 ms e riprova, fino a 10 volte (11 tentativi in tutto, al massimo circa 0.5 s per gruppo); dopo l'ultimo tentativo lancia l'errore come prima, e il job lo tratta come oggi (§ 8.8.1, "Memoria non scrivibile"). Ogni altro errore si lancia subito. Con il file tenuto aperto davvero (per esempio in Excel), ogni gruppo aspetta quei 0.5 s e poi i suoi verdetti non si salvano, come deciso il 2026-11-29.
  - *Scelte di Claude, stesso giorno:* l'attesa è sincrona, con `Atomics.wait` su un `Int32Array` di un `SharedArrayBuffer` di 4 byte, perché il salvataggio è sincrono (vedi "Modulo" sopra). Blocca il server al massimo 0.5 s per gruppo, sotto i 2 s di FUN-018. I test simulano gli errori della rinomina con un mock di `node:fs`, in un file di test proprio, perché un mock di `node:fs` cambierebbe tutti gli altri test della memoria.

### 8.8.2 Isolamento

- Il server ascolta solo su `127.0.0.1`.
- Rifiuta le richieste con un'intestazione `Host` diversa da `localhost:<porta>` o `127.0.0.1:<porta>`. È una protezione contro i siti web che provano a raggiungere un server locale attraverso il browser.
- *Scelta di Claude, per sicurezza.*

### 8.8.4 Risposta dell'AI e sua validazione

*Aggiunto il 2026-11-24, durante la scrittura di T-010.* Non cambia ciò che l'utente vede, tranne la regola sul rifiuto, decisa da te.

- **Numerazione** *(scelta di Claude).* Nella richiesta ogni requisito del gruppo ha un numero `index`, da 1 a n nell'ordine del gruppo, e l'AI risponde per numero, non per ID. Un ID può essere lungo, e l'AI potrebbe trascriverlo male.
- **Forma della risposta** *(scelta di Claude).* È lo schema JSON delle structured outputs, definito con zod 4.6.7 (versione fissata; l'SDK Anthropic lo accetta). Un oggetto `{ reviews: [...] }`, con una voce per requisito che contiene:
  - `index`;
  - per A1–A8 `{ result, finding }`, dove `finding` è testo oppure `null`;
  - per S1 `{ result, corrections }`, dove `corrections` è un elenco di coppie `{ wrong, correct }`;
  - `suggestedRequirements`, un elenco di testi;
  - `suggestedVerificationMethods`, un elenco di metodi tra `T`, `A`, `R`, `I`;
  - `methodRationale`, testo oppure `null`.

  `result` vale `PASS`, `FAIL` o `N/A` per A1, A6 e A8, e solo `PASS` o `FAIL` per gli altri controlli. Nessun oggetto ammette chiavi in più.
- **Correzioni di S1 come coppie** *(scelta di Claude).* Il testo `errata → corretta` (FUN-011) lo compone l'app quando mostra o esporta il risultato. Il separatore tra più correzioni si decide con te nel task della pagina.
- **Riformulazione come elenco** *(scelta di Claude).* Il prefisso `<ID>.<n> ` di un requisito diviso (FUN-013) lo aggiunge l'app, non l'AI.
- **Riformulazione per ogni requisito con un FAIL** *(scelta di Claude).* L'AI non conosce lo status, che calcola il codice. Scrive quindi una riformulazione per ogni requisito con almeno un controllo `FAIL` (C1–C3, A1–A8, S1), e l'app la mostra solo per RED e YELLOW (FUN-012). Costa un po' di output in più per i verdi con un controllo fallito.
- **Regole per requisito** *(scelte di Claude)*. "Non vuoto" significa non vuoto dopo aver tolto gli spazi ai bordi.
  1. Per A1–A8, `finding` è un testo non vuoto se `result` è `FAIL`, ed è `null` altrimenti. Che sia una sola frase non si controlla.
  2. Per S1, `corrections` ha almeno una coppia se `result` è `FAIL`, ed è vuoto altrimenti. In ogni coppia `wrong` e `correct` sono non vuoti e diversi.
  3. A8 è `N/A` se e solo se C3 è `FAIL`.
  4. `suggestedRequirements` è vuoto se nessun controllo è `FAIL`. Altrimenti ha un testo se A3 è `PASS` e almeno due se A3 è `FAIL`. Ogni testo è non vuoto.
  5. Se A8 o C3 è `FAIL`, `suggestedVerificationMethods` ha almeno un metodo, senza ripetizioni, e `methodRationale` è non vuoto. Altrimenti sono `[]` e `null`.
- **Rifiuto** *(deciso da te).* Un requisito che viola una regola è `NOT EVALUATED`; gli altri del gruppo tengono il loro risultato. Tutto il gruppo è `NOT EVALUATED` se la risposta non rispetta lo schema, oppure se `reviews` non ha esattamente una voce per ogni `index` da 1 a n. Con più regole violate si riporta quella col numero più basso.
- **Moduli** *(scelta di Claude).* La validazione è la funzione `validateReviewResponse` in `src/review/response.ts` (T-010). L'interfaccia `reviewRequirements` e l'implementazione finta vengono nel task successivo (T-011).

### 8.8.5 Interfaccia e AI simulata

*Aggiunto il 2026-11-24, durante la scrittura di T-011. Scelte di Claude: non cambiano ciò che l'utente vede.*

- **Tipi dell'interfaccia** (`src/review/reviewer.ts`).
  - Una funzione di revisione riceve il gruppo: per ogni requisito l'ID, il testo, i metodi dichiarati e gli esiti di C1–C3 (IF-003).
  - Restituisce, senza mai lanciare eccezioni, il modello che ha risposto e un esito per requisito, nello stesso ordine del gruppo.
  - Un esito è uno di quelli di § 8.8.4 (risultato valido, `schema`, `rule`), oppure:
    - `error`, se la chiamata è fallita dopo i tentativi dell'SDK;
    - `refusal`, se il modello ha rifiutato anche dopo il fallback.

    Con `error` il modello è `null`.
- **AI simulata** (`src/review/fake.ts`, DES-006).
  - Restituisce risposte registrate, scelte in base al testo esatto del requisito.
  - Una registrazione è:
    - una revisione;
    - oppure uno dei tre casi `error`, `refusal`, `malformed` (una risposta che non rispetta lo schema).
  - Le revisioni registrate passano per la stessa `validateReviewResponse` delle risposte vere. Una registrazione che non si adatta ai controlli del codice di quel requisito dà quindi `rule`, come farebbe una risposta vera.
  - Se nel gruppo c'è un testo senza registrazione, o un caso `error`, tutto il gruppo è `error`. Altrimenti, se c'è un `refusal`, tutto il gruppo è `refusal`. Altrimenti, se c'è un `malformed`, tutto il gruppo è `schema`.
  - Il modello dichiarato è `fake-model`.
- **Selezione** *(task dell'implementazione con Claude).* `reviewRequirements` usa l'AI simulata solo con `REVIEWER_FAKE_AI=1` (DES-006), e nessun altro modulo importa l'SDK (DES-004). Si verificano lì, quando esistono entrambe le implementazioni.

### 8.8.6 Implementazione con Claude

*Aggiunto il 2026-11-25, durante la scrittura di T-014. Scelte di Claude: non cambiano ciò che l'utente vede.*

- **SDK:** `@anthropic-ai/sdk` 1.8.0, versione fissata. È la più recente pubblicata da almeno due settimane (2026-11-10), e ha già il fallback `"default"`, l'effort e la conversione dello schema zod.
- **Modulo:** `src/review/review-requirements.ts` è l'unico modulo che importa l'SDK (DES-004). Contiene:
  - `createClaudeReviewer(createMessage)`: costruisce la funzione di revisione intorno a una funzione che invia la richiesta. I test le passano un client simulato, quindi non chiamano mai l'API vera (§ 9);
  - `claudeReviewRequirements`: la stessa funzione costruita con un client `Anthropic` vero, creato alla prima chiamata, con 2 tentativi ripetuti dall'SDK;
  - **credenziale e host espliciti** *(rivisto il 2026-11-25, dopo la review di sicurezza di T-014)*. Il client riceve sempre `apiKey`, cioè `ANTHROPIC_API_KEY` senza spazi ai bordi, e `baseURL` `https://api.anthropic.com`. Senza opzioni, l'SDK 1.8.0 cercherebbe altre credenziali quando la chiave manca: `ANTHROPIC_AUTH_TOKEN`, token di identità, profili locali lasciati da altri strumenti. Un profilo può anche cambiare l'host. I requisiti partirebbero quindi con un'altra identità, o verso un altro server. Se `ANTHROPIC_API_KEY` è assente o vuota, la chiamata fallisce prima di creare il client e senza traffico di rete: tutti i requisiti del gruppo sono `error` (§ 8.8: senza chiave l'app non accetta revisioni). Anche `ANTHROPIC_BASE_URL` viene ignorata. Le opzioni le calcola la funzione `anthropicClientOptions(env)`, che restituisce `{ apiKey, baseURL }` oppure `null`;
  - **intestazioni dall'ambiente** *(rivisto il 2026-11-25 dopo il secondo giro di review di T-014, e il 2026-11-26 dopo il BLOCKED della revisione 3)*. L'SDK legge sempre `ANTHROPIC_CUSTOM_HEADERS`, la variabile che Claude Code usa per le intestazioni dei gateway, e le aggiunge dopo quelle di autenticazione. Così può sostituire la chiave con un'altra credenziale.
    - **Soluzione:** ogni richiesta passa all'SDK, nelle opzioni della singola chiamata, le intestazioni `{ Authorization: "Bearer <chiave>", "X-Api-Key": null }`. L'SDK applica le intestazioni della chiamata per ultime: per ogni nome toglie prima ogni valore precedente, senza distinguere maiuscole e minuscole, e `null` toglie l'intestazione.
    - **Perché non `defaultHeaders`**, come diceva la revisione 3: l'SDK unisce le intestazioni dell'ambiente e `defaultHeaders` in un unico oggetto. Se l'ambiente scrive lo stesso nome due volte con maiuscole diverse, una delle due resta dopo la nostra e vince. Codex l'ha mostrato con l'SDK installato.
    - **Rischio residuo accettato:** le altre intestazioni di quella variabile restano. Vanno comunque solo a `https://api.anthropic.com` e non cambiano l'identità;
  - `selectReviewer(env)`: restituisce l'AI simulata se e solo se `env.REVIEWER_FAKE_AI` è esattamente `"1"`, altrimenti `claudeReviewRequirements`;
  - `reviewRequirements`: chiama `selectReviewer(process.env)` a ogni chiamata.
- **Richiesta:** una sola, non in streaming, con:
  - modello `claude-opus-5-5`;
  - `max_tokens` 16 000, che resta sotto il limite oltre il quale l'SDK pretende lo streaming;
  - beta `server-side-fallback-2026-07-01` e `fallbacks: "default"`;
  - prompt di sistema in un blocco con `cache_control` effimero;
  - un messaggio utente con il testo di `buildReviewRequest` (IF-003);
  - `output_config` con effort `high` e il formato `json_schema` ricavato da `reviewResponseSchema` con l'helper zod dell'SDK.

  Non si imposta `thinking`: su questo modello il ragionamento adattivo è attivo comunque. Effort `high` perché il giudizio sui requisiti è un compito di ragionamento. Effort e `max_tokens` si verificano nel test con l'API vera (§ 9): se 10 requisiti con effort `high` superano i 16 000 token, quel gruppo risulta `NOT EVALUATED`.
- **Risposta:**
  - se la chiamata lancia un'eccezione, o fallisce dopo i tentativi dell'SDK, tutti i requisiti del gruppo sono `error` e il modello è `null`;
  - con `stop_reason` `refusal` tutti sono `refusal`;
  - con un `stop_reason` diverso da `end_turn`, per esempio `max_tokens`, tutti sono `schema`: una risposta incompleta non si legge (§ 8.11);
  - con `end_turn`, il testo dei blocchi `text`, uniti nell'ordine, si legge come JSON e passa a `validateReviewResponse`. Un JSON illeggibile dà `schema` a tutti;
  - il modello riportato è `model` della risposta, cioè quello che ha risposto davvero, anche dopo un fallback. Senza streaming l'API toglie la parte parziale del modello che ha rifiutato, quindi i blocchi `text` vengono tutti dal modello finale;
  - un gruppo vuoto non fa chiamate e restituisce modello `null` e nessun esito;
  - la funzione non lancia mai eccezioni (§ 8.8.5).

### 8.9 Costo e tempi

Stima, da misurare: pochi dollari e alcuni minuti per 200 requisiti. Nessun requisito di prestazione nella V1.

### 8.10 Scelte tecniche di base

*Scelte di Claude, aggiunte il 2026-11-18 durante la scrittura dei task.* Non cambiano nulla di ciò che l'utente vede.

- **Struttura:** l'app vive nella radice del repository, con il codice in `src/` e i test in `tests/`.
- **Versioni:**
  - Next.js 16.4.6;
  - React 19.3.1;
  - Vitest 5.1.1 per i test.
- **TypeScript 6.0.3, non la 7.0.2.** La 7 è il nuovo compilatore nativo, e non risulta che Next.js 16 la supporti.
- **`npm start`** compila l'app (`next build`) e poi la serve su `127.0.0.1:3000`. Ogni avvio richiede quindi la compilazione.
- **Nessuno script per la modalità sviluppo** *(rivisto il 2026-11-18, dopo la review di sicurezza di T-002).*
  - Il design prevedeva `npm run dev`.
  - In modalità sviluppo Next.js risponde ad alcuni indirizzi interni (`/__nextjs_source-map`, `/__nextjs_launch-editor`) prima del controllo dell'intestazione `Host` (8.8.2). L'isolamento lì non vale: verificato dal vivo, risposta 204 a `Host: evil.example:3000`.
  - Lo script viene quindi tolto: `npm start` resta l'unico modo previsto di avviare l'app, e i test lo usano già.
  - Il server di sviluppo (`next dev`), avviato a mano, scrive anche da solo un blocco di istruzioni in `AGENTS.md`. È un'altra ragione per non usarlo in questo progetto.
- **Nome mostrato nella pagina:** "Requirements Reviewer", come nel titolo di questo design.
- **Template** *(aggiunto il 2026-11-19, durante la scrittura di T-004).*
  - La definizione del template (8.2) sta in `src/template/definition.ts`; il file `.xlsx` lo genera `src/template/generate.ts`.
  - Il template si scarica da `GET /template`, con `Content-Type` del formato `.xlsx` e `Content-Disposition: attachment`.
  - Libreria Excel: exceljs 4.4.0, l'ultima pubblicata, versione fissata in `package.json` come le altre.
  - La validazione del file caricato (8.3) è la funzione `validateUpload` in `src/template/validate.ts`: riceve i byte del file e restituisce i requisiti oppure l'elenco degli errori. Non dipende dalla pagina né dalla chiamata all'AI. *(Aggiunto il 2026-11-19, durante la scrittura di T-005.)*
- **Controlli del codice** *(aggiunto il 2026-11-23, durante la scrittura di T-006).* C1–C3 (8.4) sono la funzione `runCodeChecks` in `src/checks/code-checks.ts`: riceve testo e metodi di un requisito validato e restituisce i tre esiti e i termini vietati trovati. Non dipende dalla pagina né dall'AI.
- **Score e status** *(aggiunto il 2026-11-23, durante la scrittura di T-007).* La funzione `scoreRequirement` in `src/checks/score.ts` riceve gli esiti di C1–C3 e quelli di A1–A8 e S1 (o nessun risultato dell'AI) e restituisce status e score (8.5). Lo stesso modulo definisce il tipo dei risultati dell'AI, che la chiamata all'AI (8.8) userà.
- **PowerShell su Windows** *(aggiunta il 2026-11-18, dopo il BLOCKED di T-001).*
  - La policy di esecuzione predefinita di PowerShell (`Restricted`) blocca `npm.ps1`.
  - Task e test usano sempre `npm.cmd` e `npx.cmd`, che funzionano con qualunque policy.
  - Da PowerShell l'utente avvia l'app con `npm.cmd start`. Da cmd o da Git Bash basta `npm start`.
  - Il SUM lo riporterà nella sezione di installazione.
- **Limiti di tempo dei test** *(scelta di Claude, aggiunta il 2026-11-24 dopo l'anomalia PB-5 del TR).*
  - Il limite di tempo di un test (il terzo argomento di `it`) copre anche la costruzione del suo file di prova, che con exceljs costa molto e cresce con il carico del PC. Misurato il 2026-11-24 (`tests/scripts/t009/measure.cjs`): per i test AC27 e AC28 di T-005 da 9–10 s a PC scarico a 27–38 s con tutti i core occupati; per AC21 da 6 s a 11 s. Con il limite di 15 000 ms questi test falliscono quando il PC è carico, anche se la chiamata misurata dura 0,1–0,5 s.
  - AC27 e AC28 hanno un limite di 120 000 ms, AC21 di 60 000 ms. Nella suite completa, che esegue `next build` in parallelo, AC27 e AC28 durano 13–17 s e AC21 circa 7,5 s: il margine è almeno di sette volte.
  - I limiti sulla sola chiamata a `validateUpload` (500 e 1000 ms) restano: sono quelli che rilevano il ritorno dei costi trovati nella review di T-005, che costavano da 1,3 s a minuti.
  - **La suite deve passare su questo PC quando non esegue altri lavori pesanti** *(rivisto il 2026-11-24, dopo il BLOCKED di T-009)*. Con tutti i core occupati da altri processi non è garantito. Nel caso misurato da Codex, con 8 processi occupati e Codex attivo:
    - AC27 e AC28 hanno impiegato 53 e 68 s;
    - le chiamate di AC23 e AC25 sono durate circa 3 s, contro un limite di 1000 ms;
    - AC14 ha superato i suoi 2000 ms e AC29 i 5000 ms predefiniti.

    Alzare anche questi limiti toglierebbe ai test la capacità di rilevare le regressioni, quindi non si alzano. Questo spiega anche il fallimento di AC23 nella review di T-008, avvenuto con il disco e la CPU occupati da un comando di Claude.
  - **Misura dei limiti sulla chiamata** *(scelta di Claude, aggiunta il 2026-12-15 dopo il BLOCKED di T-025; non cambia ciò che l'utente vede)*. Gli otto test che limitano la durata di `validateUpload` (T-005 AC21 e da AC23 ad AC28, e quello di T-013 sulla colonna `Traceability`) chiamano la funzione tre volte sullo stesso file. Tutti e tre i risultati devono essere quelli attesi, e il limite vale per la chiamata più veloce. I limiti restano 500 e 1000 ms.
    - Perché: una sola misura dipende da ciò che il PC fa in quell'istante. È il quarto falso allarme dopo PB-8 e quelli di T-008 e T-026: Codex ha misurato 596 e 512 ms per AC28 contro 500. Lo stesso giorno, con lo stesso codice, Claude ha visto passare il file tre volte su tre e la suite completa.
    - Misurato il 2026-12-15 (`tests/scripts/t025claude/measure-calls.cjs`), AC28 con 8 processi occupati: chiamate singole da 352 a 1428 ms, 3 su 9 oltre il limite; la più veloce di ogni gruppo di tre da 352 a 430 ms.
    - La capacità di rilevare le regressioni resta: con un validatore senza cache e senza uscita anticipata (`tests/scripts/t025claude/dry-run.cjs`) la più veloce di tre dura da 4,2 a 6,4 s nei test da AC23 ad AC26, che falliscono.

### 8.11 Da coprire nei task successivi

*Aggiunto il 2026-11-19, dalla review di sicurezza di T-005 (`docs/reviews/T-005-review.md`). Sono vincoli tecnici, scelte di Claude: non cambiano ciò che l'utente vede.*

- **Lettura del file:** `validateUpload` legge solo le righe presenti nel file. Per una cella, usa un testo che è sempre una stringa, anche quando la cella ha un collegamento.
  - *Aggiunto il 2026-11-22, dal terzo giro di review di T-005.* Legge solo le celle presenti, senza crearne di nuove: una riga senza celle, o creata da un intervallo unito fuori dalle colonne A–D (A–C fino a T-013), non costa memoria.
  - Nella stessa chiamata, ogni valore ricavato da un testo (testo senza spazi ai bordi, chiave dell'ID, lunghezza, metodi) si calcola una volta sola per ogni testo distinto. Un testo lungo ripetuto in migliaia di righe, come permettono le stringhe condivise del formato `.xlsx`, costa quindi come una riga sola.
  - *Aggiunto dopo il quarto giro di review di T-005.* Lo stesso vale per un testo formattato (rich text), anche dentro un collegamento: il suo testo si ricava una volta sola per ogni testo formattato distinto, senza ricostruirlo a ogni riga.
- **Elenco degli errori (route):** la route limita il numero di errori e la lunghezza di ogni ID prima di serializzare il risultato. Un ID può essere lungo quanto il file, e l'elenco può contenere migliaia di errori.
- **Caricamento (route):**
  - il limite di 5 MB vale prima che l'handler legga tutto il corpo della richiesta. *Corretto il 2026-12-01:* Next.js legge comunque il corpo prima dell'handler, tenendone al massimo 10 MB (§ 8.8.1, "Lettura del corpo da parte di Next.js");
  - un errore imprevisto della validazione dà un messaggio generico, mai uno stack trace;
  - la route rifiuta le richieste il cui `Origin` non è `http://localhost:3000` o `http://127.0.0.1:3000`. Il controllo dell'`Host` (8.8.2) non ferma un sito web che invia un modulo al server locale, e quel modulo farebbe partire chiamate AI a pagamento.
- **Export:** si costruisce una cartella di lavoro nuova, con soli valori di testo. Formule, collegamenti e nomi definiti del file caricato non vengono mai copiati.
- **Nome del file scaricato:** il nome originale viene ripulito da a capo, virgolette e separatori di percorso, e inviato con `filename*=UTF-8''…`. Non viene mai usato come percorso su disco.
- **Pagina:**
  - ID, testi e risposte dell'AI sono mostrati come testo, mai come HTML;
  - l'elenco degli errori mostrato ha un limite.
- **Risposte dell'AI:** sono dati non fidati. Il testo di un requisito può contenere istruzioni rivolte al modello: lo schema JSON valida la forma della risposta, e i valori vengono scritti solo come testo.
  - *Aggiunto il 2026-11-24, dalla review di sicurezza di T-010.* Dopo la validazione (§ 8.8.4) i testi dell'AI restano non fidati. Possono contenere formule (`=HYPERLINK(…)`), markup (`<script>`), caratteri che invertono la direzione del testo (U+202E) e caratteri che XML non ammette (NUL), e non hanno un limite di lunghezza.
  - **Chiamata all'AI:** `max_tokens` ha un valore fisso, e la risposta si legge solo da un messaggio completo.
  - **Export:** i caratteri che XML non ammette si tolgono, altrimenti il file è corrotto. Una cella di Excel contiene al massimo 32 767 caratteri. Un testo più lungo si tronca *(deciso da te il 2026-11-24)*. Come segnalare il troncamento si decide con te nel task dell'export.
- **Aperto:** un file `.xlsx` molto compresso (zip bomb) può ancora occupare molta memoria in fase di lettura. Per la V1 è accettato, perché l'app è locale e il file lo sceglie l'ingegnere. Un limite sulla dimensione decompressa resta una possibile aggiunta.
- **Aperto** *(deciso da te il 2026-11-22, dopo il secondo giro di review di T-005).* Un intervallo unito che copre un'intera colonna (`A1:A1048576`, file da 7 KB) costa circa 600 MB di memoria dentro exceljs già in fase di lettura, prima della validazione; tre colonne circa 1 GB. Per la V1 è accettato, per la stessa ragione della zip bomb. Grazie alla regola sulle celle unite (8.3), la validazione non trasforma le righe coperte in requisiti.
- **Aperto** *(deciso da te il 2026-11-23, dopo il sesto giro di review di T-005).* Restano due costi di calcolo, limitati dalla regola V12 (8.3) e quindi accettati per la V1, per la stessa ragione della zip bomb:
  - un file costruito a mano con centinaia di ID distinti lunghi più di 16 383 caratteri: V8 calcola l'hash di stringhe così lunghe solo dalla lunghezza, e le ricerche nelle tabelle interne diventano lente. Caso peggiore misurato: circa 2,3 s per un file da 25 KB;
  - una sola cella vicina al limite di V12: il conteggio dei caratteri Unicode per V09 costa circa 1,6 s e 324 MB di memoria temporanea per un file da 36 KB.

  Correzioni possibili, se un giorno servissero: togliere le cache per testo, ridondanti con V12; indicizzare gli ID con un'impronta a lunghezza fissa; contare V09 senza costruire un array.
- **Aperto: vulnerabilità di `uuid`** *(rischio accettato, deciso da te il 2026-11-26)*. `npm audit` segnala GHSA-w5hq-g745-h8pq (moderata) su `uuid` 8.3.2, usato da `exceljs` 4.4.0, e quindi anche su `exceljs`.
  - **Il difetto:** nelle versioni di `uuid` prima della 11.1.1, `v3`, `v5` e `v6` non controllano i limiti del buffer quando il chiamante ne passa uno.
  - **Perché non ci riguarda:** `exceljs` chiama solo `uuidv4()`, senza buffer, in `lib/xlsx/xform/sheet/cf-ext/cf-rule-ext-xform.js` (formattazione condizionale, in scrittura). Le funzioni vulnerabili non sono mai chiamate. Verificato da Claude il 2026-11-25.
  - **Perché non si corregge:** la correzione proposta da `npm` è tornare a `exceljs` 3.4.0, una versione maggiore indietro, mentre 4.4.0 è l'ultima pubblicata. Forzare `uuid` 11 con `overrides` richiederebbe un task e test sulla scrittura dei file Excel, per un rischio oggi nullo.
  - **Da rivedere:** quando esce una nuova versione di `exceljs`, o se il progetto inizia a chiamare `uuid` direttamente.
- **Aperto: vulnerabilità di `unzipper`, `archiver` e `glob`** *(rischio accettato, deciso da te il 2026-12-14, dalla review di T-021)*. `npm audit` segnala, oltre a `uuid`, 7 voci nelle dipendenze di `exceljs` 4.4.0, nessuna introdotta dal progetto:
  - **alta:** `unzipper` 0.10.14, GHSA-2756-j7rr-9464 (Zip Slip: scrittura di file fuori dalla cartella di destinazione quando si estrae un archivio su disco); `exceljs`, perché dipende da `unzipper` e `archiver`;
  - **moderata:** `glob` 7.2.3, GHSA-c6wh-w8c3-cv3g (un pattern `ignore` assoluto viene ignorato se il percorso contiene parentesi graffe), e chi lo usa: `archiver` 5.3.2, `archiver-utils`, `zip-stream`, `rimraf` 2.7.1.
  - **Perché non ci riguarda** (verificato da Claude il 2026-12-14):
    - `exceljs` usa `unzipper` solo nella classe di lettura in streaming `WorkbookReader` (`lib/stream/xlsx/workbook-reader.js`), e anche lì solo `unzip.Parse`, che legge le voci dell'archivio in memoria senza scrivere file. La scrittura su disco vulnerabile è `Extract`, che `exceljs` non chiama;
    - `archiver` (e con esso `glob`, `archiver-utils`, `zip-stream`) serve solo alla classe di scrittura in streaming `WorkbookWriter`, che aggiunge al file dati in memoria e non cerca file con `glob`. `rimraf` arriva da `fstream`, usato solo da `Extract`;
    - il codice dell'app (`src/`) non usa né `WorkbookReader` né `WorkbookWriter`: legge e scrive con `workbook.xlsx.load` e `workbook.xlsx.writeBuffer`, che non passano da quelle librerie.
  - **Perché non si corregge:** l'unica correzione proposta da `npm` è tornare a `exceljs` 1.7.0, tre versioni maggiori indietro. `exceljs` 4.4.0 è l'ultima pubblicata (nessuna nuova versione dal 2024-12-20).
  - **Da rivedere:** quando esce una nuova versione di `exceljs`, o se il progetto inizia a usare `WorkbookReader`, `WorkbookWriter` o una di queste librerie direttamente.

## 9 Test attesi

- Validazione del file, controlli C1–C3, calcolo dello score, colori, generazione del template ed export: test unitari con risultati esatti.
- La parte AI si testa dietro l'interfaccia, con risposte registrate: schema valido, schema non valido, errore, rifiuto.
- Un test end-to-end: carica un file, ottiene la tabella, scarica l'Excel e ne controlla il contenuto, con l'AI simulata.
- Un test con la vera API, eseguito solo su richiesta, su un piccolo insieme di requisiti di riferimento.
  - *Deciso da te il 2026-11-25.* I test automatici non chiamano mai l'API vera: usano un client simulato. Il test con l'API vera si fa solo alla fine di V1, e solo con la tua approvazione esplicita.

## 10 Domande aperte

Nessuna. Il builder check del 2026-11-18 ha posto 11 domande:
- 9 sono risolte nel documento, le scelte di Claude sono segnate come tali;
- 2 le hai decise tu: memoria dei verdetti e requisiti da dividere.

Si aggiunge la tua scelta sulla stabilità tra un caricamento e l'altro.

## 11 Lasciato al builder

Struttura delle cartelle, nomi dei moduli, aspetto grafico della pagina oltre a quanto descritto, formulazione del prompt di sistema.
