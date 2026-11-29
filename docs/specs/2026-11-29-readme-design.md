# README del repository — design

- **Data:** 2026-11-29
- **Stato:** approvato il 2026-11-29
- **Dimensione:** piccola modifica. Design breve.
- **Fonte:** conversazione del 2026-11-29

## 1 Intento

Il repository diventa pubblico e va nel CV del partner umano. Chi lo apre, tipicamente un selezionatore o un ingegnere che valuta una candidatura, deve capire in pochi secondi cos'è il prodotto, a chi serve e a che punto è, e poi come è stato costruito. Oggi la pagina principale su GitHub non ha un README.

## 2 Obiettivi

1. Un `README.md` nella radice, in inglese, dal tono professionale e curato nell'aspetto.
2. **Prima il prodotto, poi il metodo.** *Deciso da te.*
3. Una panoramica di **tutto** il prodotto, non solo della V1: revisione dei requisiti (V1), tracciabilità verso i requisiti cliente (V1.1), generazione di test case e procedure di test per i requisiti consolidati (V2), modello AI locale (V1.2). *Deciso da te.*
4. Schemi leggibili sia con il tema chiaro sia con quello scuro di GitHub, e contenuti di dettaglio in sezioni espandibili.
5. Dire apertamente che il codice è scritto da agenti AI, mettendo in evidenza il processo controllato. *Proposta di Claude, accettata da te.* Formula: *"Built entirely by AI agents, under a spec-driven, reviewed, ECSS-documented workflow"*.

## 3 Non obiettivi

- Nessuna licenza e nessuna sezione sulla licenza. *Deciso da te.*
- Niente nome o contatti dell'autore: non richiesti.
- Nessuna demo interattiva (GitHub Pages): sarebbe una funzionalità nuova del prodotto. Si può valutare dopo la V1.
- Nessuna modifica ad altri file del repository.

## 4 Anti-obiettivi

Sarebbe un fallimento anche se il README fosse bello:
- **Citare qualunque progetto, cliente o datore di lavoro diverso da questo progetto.** *Deciso da te.* Il README parla solo di ciò che è nel repository.
- **Far credere che una funzione esista già quando è solo progettata o pianificata.** Ogni funzione porta il suo stato reale.
- **Numeri o affermazioni non verificabili nel repository**, compresi conteggi che invecchiano (numero di test, di task, di requisiti).
- **Un esempio che contraddice le regole reali del prodotto**: codici dei controlli, clausole, formula dello score, soglie.

## 5 Vincoli

- GitHub non esegue JavaScript nei README. L'interattività possibile: diagrammi Mermaid (GitHub li disegna, con zoom e adattamento al tema), sezioni `<details>`, tabelle, badge, riquadri `> [!NOTE]`.
- I fatti vengono dalle spec (`docs/specs/`), dalla TS (`docs/ecss/TS.md`), da `project_goal` per la V2, da `package.json` e dal codice in `src/`.
- Stato delle versioni oggi: V1 in sviluppo (la pagina offre solo il download del template); V1.1 progettata; V1.2 e V2 pianificate, non ancora progettate.

## 6 Approcci

| | Approccio | Pro | Contro |
|---|-----------|-----|--------|
| **A** | **Un solo README, con diagrammi Mermaid e sezioni espandibili** | **Si adatta al tema scuro, si aggiorna come testo, nessun file in più** | **Aspetto limitato a ciò che GitHub sa disegnare** |
| B | README con schemi SVG disegnati a mano in una cartella di immagini | Aspetto grafico libero | Si vedono male con il tema scuro, si aggiornano a mano |
| C | README più una demo interattiva su GitHub Pages | Il più d'impatto | È una funzione nuova del prodotto, da progettare; la V1 non è finita |

**Scelto: A.** Proposto da Claude, accettato da te.

## 7 Contenuto

| # | Sezione | Contenuto |
|---|---------|-----------|
| — | Intestazione | Nome "Requirements Reviewer", sottotitolo *AI-assisted review of technical requirements against ECSS-E-ST-10-06C*, badge statici: stato (V1 in development), TypeScript, Next.js, Claude API, Vitest. Un paragrafo di presentazione |
| 1 | The problem | Perché requisiti scritti male costano caro più avanti nel progetto, e perché controllarli a mano contro le regole ECSS è lento |
| 2 | What it does | Panoramica dell'intero ciclo, con un diagramma Mermaid: revisione (V1) → tracciabilità (V1.1) → test case e procedure (V2). Per ogni fase cosa riceve, cosa restituisce e il suo stato. La V2 genera test case e procedure di test (ECSS-E-ST-10-03C) dai requisiti consolidati, cioè quelli già migliorati con il feedback dell'AI nelle fasi precedenti; accetta opzionalmente un'immagine dell'architettura funzionale come contesto |
| 3 | Example | Un requisito seguito lungo tutto il ciclo (§ 8), dichiarato illustrativo |
| 4 | How the review works | Diagramma Mermaid della V1: template → validazione → controlli del codice C1–C3 → controlli dell'AI A1–A8 e S1 a gruppi di 10 → score e colore → tabella e Excel annotato. Memoria dei verdetti |
| 5 | The checklist | In `<details>`: ogni controllo con la sua clausola ECSS (spec V1 § 8.4), la formula dello score e le soglie (§ 8.5) |
| 6 | Design principles | Lo score non lo inventa l'AI; nessun requisito saltato in silenzio; nessuna clausola inventata; solo `127.0.0.1`; le risposte dell'AI sono dati non fidati; il fornitore del modello sta dietro un'unica interfaccia |
| 7 | Architecture | Diagramma Mermaid dei moduli in `src/` (template, checks, review) e dell'interfaccia `reviewRequirements`, con l'AI simulata per i test |
| 8 | Roadmap | Tabella V1, V1.1, V1.2, V2 con lo stato di ciascuna |
| 9 | How it was built | La formula dell'obiettivo 5. Diagramma Mermaid del flusso: partner umano ↔ Claude (design, task, review) ↔ Codex (codice, test, report). In `<details>`: spec, task, report, review e i cinque documenti ECSS (TS, DDF, DJF, TR, SUM), con i link alle cartelle di `docs/` |
| 10 | Getting started | Prerequisiti, chiave `ANTHROPIC_API_KEY` in `.env.local`, `npm install`, `npm start` (da PowerShell `npm.cmd start`), `npm test`. Un riquadro `> [!NOTE]` che dice cosa fa oggi l'app |
| 11 | Repository layout | In `<details>`: albero delle cartelle principali con una riga di descrizione ciascuna |
| 12 | Acknowledgements | Link a `THIRD_PARTY_NOTICES.md` e agli standard ECSS usati |

## 8 L'esempio della sezione 3

Inventato e dichiarato come illustrativo. Coerente con le regole della spec V1 (§ 8.4–8.6). *Scelta di Claude.*

**Requisito cliente** `CUS-012`: *The instrument shall provide housekeeping telemetry to the ground segment.*

**Requisito dell'ingegnere** `SW-042`, metodo dichiarato `I`, `Traceability` `CUS-012`:
*The software should send the housekeeping data in a quick way and store it as far as possible.*

**Revisione (V1):**

| Controllo | Esito | Motivo |
|-----------|-------|--------|
| C1 | FAIL | Nessun "shall" |
| C2 | FAIL | Termini vietati: `quick`, `as far as possible` |
| C3 | PASS | Metodo dichiarato |
| A1 | FAIL | Nessun valore misurabile per la tempestività |
| A2 | FAIL | "quick way" e "as far as possible" sono ambigui |
| A3 | FAIL | Combina due requisiti: inviare e memorizzare |
| A4 | PASS | |
| A5 | FAIL | Non verificabile così com'è scritto |
| A6 | N/A | Nessun parametro indicato |
| A7 | PASS | |
| A8 | FAIL | L'ispezione non può verificare un comportamento nel tempo |
| S1 | PASS | |

Score: 4 PASS su 11 applicabili = 36 % → **RED**.

**Riformulazione** (A3 FAIL, quindi diviso):
- `SW-042.1` *The software shall transmit each housekeeping telemetry packet to the ground segment within [TBD: maximum latency] of its generation.*
- `SW-042.2` *The software shall store each housekeeping telemetry packet in the on-board mass memory.*

Il segnaposto `[TBD: …]` mostra la regola per cui l'AI non inventa valori mancanti.

**Metodo suggerito:** `T`, perché latenza e memorizzazione sono comportamenti osservabili e misurabili con un test.

**Tracciabilità (V1.1):** matrice a due colonne con `CUS-012` → `SW-042.1`, `SW-042.2`, e un secondo requisito cliente `CUS-013` senza figli, segnalato come scoperto.

**Test (V2, pianificata):** lo schema di un test case per `SW-042.1` (obiettivo, condizioni iniziali, passi, criterio di superamento), dichiarato come anteprima di una funzione non ancora progettata.

## 9 Lasciato al builder

- Testo delle sezioni, nei limiti delle sezioni 2–8 e 10.
- Forma esatta dei diagrammi Mermaid e degli URL dei badge.

## 10 Dettagli fissati nel task

*Scelte di Claude, aggiunte il 2026-11-29 durante la scrittura del task. Non cambiano ciò che il design descrive: lo rendono controllabile da un comando.*

- **Titoli:** un titolo `#` "Requirements Reviewer" e i dodici titoli `##` della § 7, in inglese e in quell'ordine.
- **Stati delle versioni:** sempre con queste parole: V1 `In development`, V1.1 `Designed`, V1.2 `Planned`, V2 `Planned`.
- **Standard dei test (V2):** ECSS-E-ST-10-03C Rev.1, come lo chiamano gli altri documenti del progetto.
- **Ambiente in Getting started:** Node.js 24 e npm 11. È l'ambiente su cui l'app è verificata, lo stesso del SUM; la versione minima non è stata misurata. *(Sostituisce la voce "versione minima di Node.js" che era lasciata al builder.)*
- **Cosa fa oggi l'app:** il riquadro di Getting started contiene la frase *V1 is under development: today the application serves the requirements template; uploading and reviewing requirements are not available yet.*
- **Esempio:** la tabella dei controlli ha le colonne `Check | Result | Finding`, con gli esiti della § 8. Nella matrice di tracciabilità `CUS-013` ha come figli `*not covered*`. L'anteprima del test case ha quattro parti: `Objective`, `Preconditions`, `Steps`, `Pass criteria`.
- **Diagrammi:** quattro blocchi Mermaid, nelle sezioni 2, 4, 7 e 9. Ognuno deve essere valido per il parser di Mermaid 11.4.1. Un controllo lo verifica con `mermaid.parse` (`tests/scripts/t017/check-readme.mjs`).
- **Sezioni espandibili:** nelle sezioni 5, 9 e 11, ognuna con un `<summary>` seguito da una riga vuota, senza la quale GitHub non interpreta il Markdown all'interno.
- **Collegamenti:** ogni collegamento relativo punta a un file o a una cartella esistente, e ogni ancora `#…` a un titolo del README.
- **Testo vietato:** "vibe", indirizzi email, "linkedin", "Lorem", "TODO".
