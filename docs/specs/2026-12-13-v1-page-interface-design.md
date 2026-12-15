# V1 — Pagina: interfaccia — design

- **Data:** 2026-12-13
- **Stato:** approvato il 2026-12-13, con tutti i testi di § 7 e § 8.2
- **Autore:** `ui-designer`, su richiesta di Claude
- **Comportamento:** `docs/specs/2026-12-13-v1-page-and-converter-design.md` (il "design della pagina"). È l'autorità su cosa la pagina fa; questo documento decide come appare, i suoi stati visibili, l'accessibilità e i testi. Dove i due sembrano divergere, vale il design della pagina.
- **Contesto:** spec V1 § 8.1, 8.3, 8.4, 8.5, 8.6, 8.8.1, 8.8.3, 8.8.4, 8.11; TS Table 7-1, FUN-003, FUN-018, FUN-019, FUN-028, FUN-060, FUN-062, OPS-002, OPS-004.

Convenzioni di questo documento:
- i testi dell'interfaccia sono in inglese, tra virgolette o in blocchi di codice; `{nome}` è un valore inserito dalla pagina;
- **[T n.m]** rimanda a un testo da decidere con te (§ 7); **[A n]** a un testo che ho scelto io (§ 8.2);
- un valore "dal file" o "dall'AI" è un dato non fidato (§ 5.4).

## 1 Panoramica

Una pagina sola, `src/app/page.tsx`, per un ingegnere che usa l'app sul proprio PC, a `127.0.0.1:3000`, da un browser desktop. La pagina lo accompagna nel percorso: prendere il template o convertire il proprio file, caricarlo, seguire la revisione, vedere l'esito. **Il lavoro sui risultati si fa nell'Excel esportato**: la tabella dei risultati è una panoramica compatta, e i dettagli di un requisito si aprono dalla sua riga.

È uno strumento da scrivania, non una pagina di presentazione: una colonna, testo sobrio, nessuna animazione, nessuna libreria. Lo stile è un solo file CSS semplice, `src/app/globals.css`, con un piccolo insieme di token (§ 6), importato da `src/app/layout.tsx`.

Fuori da questo documento, come nel design della pagina § 3: riepilogo dei conteggi per colore, filtri, ordinamento, scelta manuale delle colonne, il pulsante dell'export (§ 3.9 lascia solo il posto).

## 2 Layout

### 2.1 Struttura

```
<html lang="en">  <title>Requirements Reviewer</title>
<body>
  <main class="page">
    <h1>Requirements Reviewer</h1>
    <section aria-labelledby="s1">  <h2 id="s1">1. Template</h2>              …
    <section aria-labelledby="s2">  <h2 id="s2">2. Convert your file</h2>     …
    <section aria-labelledby="s3">  <h2 id="s3">3. Upload and review</h2>     …
                                      <h3>Verdict memory</h3>                 …
    <section aria-labelledby="s4">  <h2 id="s4">4. Results</h2>               …
  </main>
```

- Una colonna, larghezza massima `--page-max` (72rem), centrata, con margine laterale `--space-6`.
- I paragrafi hanno larghezza massima `--text-max` (70ch); le tabelle usano tutta la colonna.
- Ogni sezione è separata dalla precedente da una linea di 1px `--color-border` e da `--space-8` di spazio sopra la linea, `--space-6` sotto. Nessuna "card", nessuna ombra.
- Titoli: h1 `--font-size-h1`, h2 `--font-size-h2`, h3 `--font-size-base` in grassetto (600).

### 2.2 Breakpoint

Uno solo, perché l'uso è su desktop: **stretto** sotto 48rem (768px a zoom 100%; lo stesso layout scatta a zoom 200% su uno schermo da 1280px).

| | Largo (≥ 48rem) | Stretto (< 48rem) |
|---|---|---|
| Margine laterale | `--space-6` | `--space-4` |
| Selettore di file + pulsante (§ 3.4) | sulla stessa riga, spazio `--space-3` | uno sotto l'altro, allineati a sinistra, spazio `--space-2` |
| Pannello dei dettagli (§ 3.11) | griglia a due colonne: etichetta 14rem, valore il resto | etichetta sopra il valore |
| Tabelle (§ 3.7, § 3.9) | larghezza 100% | larghezza minima 40rem; la regione della tabella scorre in orizzontale |

### 2.3 Schizzo, largo

```
┌──────────────────────────────── max 72rem ─────────────────────────────────┐
 Requirements Reviewer                                                    (h1)
 ───────────────────────────────────────────────────────────────────────────
 1. Template                                                              (h2)
 An empty workbook with the columns ID, Requirement, ... [A 3]
 Download template                                              (link)
 ───────────────────────────────────────────────────────────────────────────
 2. Convert your file
 <testo che spiega cosa si aspetta il convertitore>               [T 7.1]
 Recognized column titles:
   ID (required):           ID, Req ID, Req. ID, Requirement ID, ...
   Requirement (required):  Requirement, Requirement Text, Text, ...
   Verification Method:     Verification Method, Verification, ...
   Traceability:            Traceability, Parent, ...
 Your file (.xlsx)
 [Choose file] requisiti.xlsx      [Convert file]
 ┌ esito: notice di successo, oppure notice di errore con l'elenco X0n ┐
 ───────────────────────────────────────────────────────────────────────────
 3. Upload and review
 ┌ ! The API key is missing: reviews cannot start.      (solo senza chiave) ┐
 │   ...istruzioni...                                                       │
 └──────────────────────────────────────────────────────────────────────────┘
 File in the template format (.xlsx)
 [Choose file] requisiti-converted.xlsx      [Review file]
 Before you start a review, close data/verdict-memory.json ...   (nota) [T 2]
 ┌ esito del caricamento: notice + tabella degli errori, o messaggio ┐
 Reviewing: 40 of 120 requirements processed.       (regione live)
 [██████████░░░░░░░░░░░░░░░░░░░░]                     (progress)

 Verdict memory                                                           (h3)
 Verdicts saved from earlier reviews, ...                         [A 4]
 [Clear memory]   The verdict memory was cleared.
 ───────────────────────────────────────────────────────────────────────────
 4. Results
 Results of the last review since the application started.
 (posto del pulsante dell'export: nessun elemento in questo task)
 ┌──┬────────────┬─────────────────┬───────────┬───────────────┬─────────┐
 │  │ ID         │ Status          │ Score (%) │ Failed checks │ Source  │
 ├──┼────────────┼─────────────────┼───────────┼───────────────┼─────────┤
 │▸ │ REQ-001    │ [GREEN]         │        92 │ A6            │ AI      │
 │▾ │ REQ-002    │ [RED]           │        50 │ C2, A2, S1    │ memory  │
 │  ┌ pannello dei dettagli di REQ-002 (colspan 6) ──────────────────────┐ │
 │  │ ID                 REQ-002                                        │ │
 │  │ Requirement        The system shall be user-friendly and ...      │ │
 │  │ Failed checks      C2: Forbidden terms: user-friendly.            │ │
 │  │                    A2: <spiegazione dell'AI>                      │ │
 │  │                    S1: recieve → receive; teh → the               │ │
 │  │ Suggested requirement  <testo>                                    │ │
 │  │ Declared verification method   T                                  │ │
 │  └───────────────────────────────────────────────────────────────────┘ │
 │▸ │ REQ-003    │ [NOT EVALUATED] │           │ C3            │         │
 └──┴────────────┴─────────────────┴───────────┴───────────────┴─────────┘
```

### 2.4 Schizzo, stretto

```
 Requirements Reviewer
 ─────────────────────
 3. Upload and review
 File in the template format (.xlsx)
 [Choose file] requisiti.xlsx
 [Review file]
 Before you start a review, ...
 ┌ Results table ◀ scorre in orizzontale ▶ ┐
 │ │ ID │ Status │ Score (%) │ ...           │
 Pannello dei dettagli:
   ID
   REQ-002
   Requirement
   The system shall ...
```

## 3 Componenti

Nomi delle classi CSS: una parola per il componente, `--` per la variante (`button--primary`, `badge--red`). Ogni componente usa solo i token di § 6.

### 3.1 Pagina (`.page`)

- **Scopo:** contenitore e ritmo verticale.
- **Anatomia:** `<main class="page">`, h1, quattro `<section>`.
- **Token:** `--page-max`, `--space-4`/`--space-6`/`--space-8`, `--font-sans`, `--font-size-base`, `--line-height`, `--color-text`, `--color-bg`.
- `html` ha `color-scheme: light` (§ 8.1, decisione 11).
- **Metadati:** `layout.tsx` dichiara il titolo del documento `Requirements Reviewer` e mantiene `lang="en"`.

### 3.2 Collegamento (`a`)

- Usato per `Download template` (testo esistente, invariato, `href="/template"`).
- **Stati:** normale `--color-accent`, sottolineato; hover `--color-accent-hover`, sottolineato; focus: anello di § 3.13.

### 3.3 Pulsante (`.button`)

- **Anatomia:** `<button type="button">` con il solo testo. Altezza minima `--control-height` (2.25rem), padding orizzontale `--space-4`, `--radius`, `--font-size-base`, peso 600.
- **Varianti e stati:**

| Variante | Uso | Normale | Hover | Disabilitato |
|----------|-----|---------|-------|--------------|
| `button--primary` | `Convert file`, `Review file` | sfondo `--color-accent`, testo `--color-on-accent`, nessun bordo visibile | sfondo `--color-accent-hover` | sfondo `--grey-bg`, testo `--color-text-muted`, bordo 1px `--color-border`, `cursor: not-allowed` |
| `button--secondary` | `Clear memory`, `Cancel`, pulsante del selettore di file | sfondo `--color-bg`, testo `--color-text`, bordo 1px `--color-border-strong` | sfondo `--color-surface-subtle` | come primario |
| `button--danger` | conferma di `Clear memory` | sfondo `--red-line`, testo `--color-on-accent` | sfondo `--red-line-hover` | come primario |

- **In corso:** mentre la sua richiesta è in volo il pulsante è disabilitato e il testo diventa quello "in corso" [A 7] (`Converting…`, `Uploading…`, `Clearing…`). Nessuno spinner.
- Disabilitato significa l'attributo `disabled`, non solo l'aspetto.

### 3.4 Selettore di file (`.picker`)

- **Scopo:** scegliere un `.xlsx` e inviarlo. Lo usano la sezione 2 e la sezione 3.
- **Anatomia:** `<label for>` visibile sopra; `<input type="file" accept=".xlsx">` nativo, con `::file-selector-button` nello stile di `button--secondary`; accanto un `button--primary` che invia.
- **Stati:**
  - **nessun file:** il pulsante d'invio è disabilitato;
  - **file scelto:** il browser mostra il nome del file; il pulsante è abilitato;
  - **invio in corso:** input e pulsante disabilitati, testo "in corso";
  - **dopo ogni risposta** (qualunque esito, anche un errore di rete): l'input si svuota e il pulsante torna disabilitato. Per un nuovo invio l'ingegnere sceglie di nuovo il file, così la pagina legge sempre la versione salvata dopo la correzione in Excel (§ 8.1, decisione 2). Il focus va all'esito (§ 4.6);
  - **bloccato** (solo sezione 3, durante una revisione o durante il controllo iniziale): input e pulsante disabilitati.
- **Token:** `--space-2`/`--space-3`, quelli di § 3.3.

### 3.5 Avviso (`.notice`)

- **Scopo:** un messaggio che l'ingegnere deve leggere: errore, avvertimento, successo.
- **Anatomia:** blocco con bordo 1px, `--radius`, padding `--space-3` `--space-4`, testo `--color-text`. La prima riga è il messaggio principale in grassetto (600); sotto, eventuali paragrafi, elenchi o una tabella.
- **Varianti:**

| Variante | Sfondo | Bordo | Uso |
|----------|--------|-------|-----|
| `notice--error` | `--red-bg` | `--red-line` | errori del file, errori di conversione, revisione fallita, 403/500, rete, svuotamento fallito |
| `notice--warning` | `--yellow-bg` | `--yellow-line` | chiave mancante, 503, 409, revisione persa, contatto perso |
| `notice--success` | `--green-bg` | `--green-line` | conversione riuscita, memoria svuotata, revisione completata |

- Il tipo di avviso è detto dal testo stesso; il colore lo accompagna (§ 5.3). Nessuna icona.
- Dentro un avviso non si usa `--color-text-muted`.
- **Spazio tra due avvisi** *(deciso dal partner umano il 2026-12-15; la misura è una scelta di Claude)*: nella sezione 3 l'avviso dell'esito del caricamento (`#outcome`) e quello sotto, dell'avanzamento, sono separati da `--space-4` (1rem), così si leggono come due riquadri distinti.

### 3.6 Nota (`.note`)

- Testo in `--font-size-small`, `--color-text-muted`, senza riquadro. Usata per l'avviso sulla memoria [T 2], l'introduzione della sezione 4 e gli stati vuoti.

### 3.7 Elenco degli errori di validazione

- **Scopo:** FUN-003 e design della pagina § 8.1.5.
- **Anatomia:** dentro un `notice--error`:
  1. riga principale [T 1.0a] con il numero totale `errorCount`;
  2. se `errorCount > 500`, la riga [T 1.0b];
  3. una tabella (§ 3.8) con le colonne `Code`, `Row`, `Column`, `Message`, una riga per errore ricevuto, **nell'ordine ricevuto**, tutti (al massimo 500, già limitati dal server).
- **Colonna `Row`:** il numero di riga come intero senza separatori (`1048576`); vuota se l'errore non ha riga.
- **Colonna `Column`:** il nome ricevuto seguito dalla lettera tra parentesi, `Requirement (B)`. La lettera si ricava dalla posizione del nome in `TEMPLATE_COLUMNS` di `src/template/definition.ts` (A = indice 0). Vuota se l'errore non ha colonna.
- **Colonna `Message`:** il testo [T 1.1]–[T 1.12]. Il messaggio non ripete riga e colonna, che stanno nelle loro colonne.
- **Codice:** il codice ricevuto (`V07`), testo semplice.

### 3.8 Tabella (`.table`) e regione scorrevole (`.table-region`)

- **Anatomia:** `<div class="table-region" role="region" aria-label="…" tabindex="0">` che contiene `<table class="table">` con `<caption>` nascosta visivamente (`.visually-hidden`), `<thead>` con `<th scope="col">`.
- **Stile:** `border-collapse: collapse`; ogni riga ha il bordo inferiore 1px `--color-border`; intestazione con sfondo `--color-surface-subtle`, peso 600, allineata a sinistra; celle con padding `--space-2` `--space-3`, `--font-size-small`, allineate in alto. Nessuna zebratura, nessuna intestazione fissa.
- **Regione:** `overflow-x: auto`. Riceve il focus da tastiera solo per poter scorrere; mostra l'anello di § 3.13.

### 3.9 Tabella dei risultati

- **Scopo:** la panoramica dell'ultima revisione (design della pagina § 8.1.3).
- **Sopra la tabella:** la nota [A 12]; poi il posto del pulsante dell'export: una riga vuota riservata, **nessun elemento renderizzato** finché il task dell'export non lo aggiunge.
- **Colonne,** in quest'ordine, una riga per requisito nell'ordine di `results`:

| # | Intestazione | Contenuto | Larghezza, allineamento |
|---|--------------|-----------|-------------------------|
| 1 | `Details` (nascosta visivamente) | il pulsante dei dettagli (§ 3.10) | 2.5rem |
| 2 | `ID` | l'ID completo dal file, in un `<th scope="row">`, mostrato su **al massimo 3 righe** (`line-clamp: 3`, con `overflow-wrap: anywhere`); il resto si legge nei dettagli | min 8rem, max 24rem |
| 3 | `Status` | il badge (§ 3.12) | 10rem, `white-space: nowrap` |
| 4 | `Score (%)` | l'intero `score`, senza `%`; **vuota** per `NOT EVALUATED` | 6rem, a destra, `font-variant-numeric: tabular-nums` |
| 5 | `Failed checks` | i codici con esito `FAIL`, nell'ordine C1, C2, C3, A1, …, A8, S1, separati da `, `; per `NOT EVALUATED` solo quelli di C1–C3, perché l'AI non ha giudicato; se nessuno, `None` [A 11] in `--color-text-muted` | resto |
| 6 | `Source` | `memory` per `source: "memory"`, `AI` per `source: "ai"`; vuota per `null` | 6rem |

- **Riga aperta:** la riga e la riga dei dettagli che la segue hanno sfondo `--color-surface-subtle`.
- **Prestazioni:** il pannello dei dettagli si crea solo quando la riga è aperta; 500 righe chiuse sono solo testo.

### 3.10 Pulsante dei dettagli

- **Anatomia:** `<button type="button" aria-expanded="false|true" aria-controls="details-{row}">`, 2rem × 2rem, sfondo trasparente, bordo 1px `--color-border-strong`, `--radius`. Contiene un triangolo testuale `▸` (chiuso) o `▾` (aperto), `aria-hidden="true"`, e il testo nascosto visivamente `Details`. `{row}` è la riga di Excel del requisito, unica nel file.
- **Stati:** chiuso, aperto, hover (sfondo `--color-surface-subtle`), focus (§ 3.13).
- Più righe possono essere aperte insieme; aprirne una non chiude le altre.

### 3.11 Pannello dei dettagli

- **Anatomia:** una `<tr>` subito dopo la riga, con una sola `<td colspan="6" id="details-{row}">`; dentro un `<dl class="details">` con padding `--space-3` `--space-4`. Etichette (`<dt>`) in peso 600; valori (`<dd>`) con larghezza massima 80ch.
- **Campi,** in quest'ordine. Un campo compare solo quando ha un contenuto, salvo dove è scritto "sempre":

| Etichetta [A 10] | Quando | Contenuto |
|------------------|--------|-----------|
| `ID` | sempre | l'ID completo |
| `Requirement` | sempre | il testo del requisito dal file (§ 8.1, decisione 5) |
| `Not evaluated` | solo `NOT EVALUATED` | il motivo [T 4.1]–[T 4.4] seguito da [T 4.5] |
| `Failed checks` | sempre | un elenco, un elemento per controllo `FAIL` nell'ordine di § 3.9, nella forma `{code}: {spiegazione}`; `None` se nessuno |
| `Suggested requirement` | solo `RED` e `YELLOW` con `suggestedRequirements` non vuoto (FUN-012) | la nota [A 16], poi: se A3 è `FAIL`, una riga per testo, ciascuna `{id}.{n} {testo}` con `n` da 1 (FUN-013); altrimenti il solo testo. In ogni testo le parole nuove o cambiate rispetto al requisito originale sono evidenziate (§ 3.11.1) |
| `Declared verification method` | sempre | le lettere di `verificationMethods` separate da `, `; `None` se vuoto |
| `Suggested verification method` | `suggestedVerificationMethods` non vuoto | le lettere separate da `, ` |
| `Method rationale` | `methodRationale` non nullo | il testo dell'AI |

- **Spiegazione di ogni controllo `FAIL`:**
  - C1: [A 11a]; C2: [A 11b] con `forbiddenTerms` separati da `, `; C3: [A 11c];
  - A1–A8: il `finding` dell'AI;
  - S1: le correzioni nella forma `{wrong} → {correct}` (spazio, U+2192, spazio), separate dal separatore [T 5].
- Tutti i valori dal file o dall'AI hanno la classe `.data` (§ 5.4).

#### 3.11.1 Differenze nella riformulazione

*Deciso dal partner umano il 2026-12-13: il testo originale resta nei dettagli, e la riformulazione evidenzia dove differisce. Le regole sono scelte di Claude.*

- **Unità:** la parola. Una parola è una sequenza massima di caratteri che non sono spazi bianchi; la punteggiatura attaccata fa parte della parola (`s.` e `s` sono parole diverse). Il confronto è esatto: maiuscole e minuscole contano.
- **Regola:** per ogni testo suggerito si calcola la sottosequenza comune più lunga di parole tra il testo originale (campo `Requirement`) e quel testo. Le parole del testo suggerito che non ne fanno parte sono evidenziate. Le parole tolte dall'originale non si mostrano: l'originale è subito sopra.
- **Più sottosequenze ugualmente lunghe** *(scelta di Claude, 2026-12-15)*: si scorrono le parole del testo suggerito dalla prima all'ultima, e una parola si tiene quando almeno una delle sottosequenze più lunghe la contiene insieme a tutte quelle già tenute. Così il risultato è uno solo. Esempio: originale `a b`, suggerito `b a` → evidenziata `a`.
- **Spazio bianco** *(scelta di Claude, 2026-12-15)*: i caratteri di `\s` in JavaScript, compreso lo spazio unificatore.
- **Requisito diviso** (A3 `FAIL`): ogni testo suggerito si confronta con l'intero originale. Il prefisso `{id}.{n} ` non è mai evidenziato.
- **Spazi:** quelli del testo suggerito restano come sono, compresi gli a capo; non sono mai evidenziati.
- **Anatomia:** ogni gruppo di parole evidenziate consecutive (con gli spazi tra loro) è un solo `<ins class="diff">`, inserito come nodo di testo di React (§ 5.4).
- **Stile:** `.diff` ha sfondo `--diff-bg`, nessuna sottolineatura di default, `border-bottom: 2px solid var(--diff-line)`. Il colore non è l'unico segno: la sottolineatura spessa e la nota [A 16] dicono cosa significa; `<ins>` lo comunica ai lettori di schermo che lo supportano.
- **Esempio:** originale `The system shall be user-friendly.`, suggerito `The system shall display every error message within 2 s.` → evidenziato `display every error message within 2 s.`

### 3.12 Badge di status (`.badge`)

- **Scopo:** lo status, **sempre come testo**, con il colore come aiuto (spec V1 § 8.5).
- **Anatomia:** `<span class="badge badge--{red|yellow|green|grey}">` con il testo esatto `RED`, `YELLOW`, `GREEN`, `NOT EVALUATED`. Inline-block, padding `0.125rem --space-2`, `--radius`, bordo 1px, `--font-size-small`, peso 600, `white-space: nowrap`.

| Status | Classe | Sfondo | Testo | Bordo |
|--------|--------|--------|-------|-------|
| `RED` | `badge--red` | `--red-bg` | `--red-text` | `--red-line` |
| `YELLOW` | `badge--yellow` | `--yellow-bg` | `--yellow-text` | `--yellow-line` |
| `GREEN` | `badge--green` | `--green-bg` | `--green-text` | `--green-line` |
| `NOT EVALUATED` | `badge--grey` | `--grey-bg` | `--grey-text` | `--grey-line` |

### 3.13 Anello di focus

- Ogni elemento che riceve il focus da tastiera (link, pulsanti, input di file, regioni scorrevoli, elementi con `tabindex="-1"` che ricevono il focus dalla pagina) mostra, su `:focus-visible`: `outline: 2px solid var(--color-focus); outline-offset: 2px`. Nessun `outline: none` senza questa sostituzione.

### 3.14 Avanzamento (sezione 3)

- **Anatomia:** un contenitore `role="status"` (regione live, `aria-live="polite"` implicito) che contiene una riga di testo, e sotto, solo durante `running` con `total > 0`, un `<progress max="{total}" value="{processed}" aria-label="Review progress">`, larghezza 100% fino a 32rem, colorato con `accent-color: var(--color-accent)`.
- **Stati del testo** (sono gli stati della revisione sul server, design della pagina § 8.1.2):

| Stato | Testo | Aspetto |
|-------|-------|---------|
| nessuna revisione (`none`) | vuoto | niente |
| `running` | [A 8a] `Reviewing: {processed} of {total} requirements processed.` | testo + barra |
| `running`, una richiesta di stato fallita | il testo di sopra + [A 8d] | `notice--warning` sotto la barra; sparisce alla prima risposta buona |
| `done` | [A 8b] | `notice--success` |
| `failed` | [T 4.6] | `notice--error` |
| persa (`running` → `none`, l'app è stata riavviata) | [A 8c] | `notice--warning` |

- Il testo cambia solo quando cambia `processed` (circa una volta per gruppo di 10), quindi la regione live non annuncia nulla ogni secondo.

### 3.15 Svuota memoria (sezione 3, sotto "Verdict memory")

- **Anatomia:** h3 `Verdict memory`, la nota [A 4], il `button--secondary` `Clear memory`, e accanto una zona d'esito.
- **Stati:**

| Stato | Cosa si vede |
|-------|--------------|
| pronto | `Clear memory` abilitato |
| bloccato (controllo iniziale, caricamento in volo, revisione in corso) | `Clear memory` disabilitato |
| conferma | al posto del pulsante: la domanda [T 8.1] e due pulsanti, `button--danger` [T 8.2] e `button--secondary` `Cancel` |
| in corso | `Clearing…`, disabilitato |
| riuscito | `Clear memory` di nuovo pronto; accanto `notice--success` [T 8.3] |
| fallito (500 `clear_failed`) | `notice--error` [T 8.4] |
| altro errore (403, 500 diverso, rete, risposta imprevista) | `notice--error` [A 9b] o [A 9a] |

- Se, mentre la conferma è aperta, la sezione 3 passa a "bloccato", la conferma si chiude come con `Cancel`.

### 3.16 Titoli riconosciuti (sezione 2)

- Un `<dl>` compatto, `--font-size-small`: per ciascuno dei quattro campi del template, l'etichetta `{campo}` (più ` (required)` per `ID` e `Requirement`) e i titoli separati da `, `.
- **La lista si legge dalla costante dei titoli in `src/template/definition.ts`** (design della pagina § 8.2.3), mai riscritta nella pagina (§ 4 di quel documento: le regole del template in un posto solo).

## 4 Interazioni

### 4.1 Apertura della pagina

| Trigger | Risultato |
|---------|-----------|
| La pagina si apre | Il server passa alla parte interattiva solo il booleano "chiave mancante". Se vero, l'avviso [T 3.1]/[T 3.2] (`notice--warning`) è il primo elemento della sezione 3. |
| Subito dopo | Una `GET /reviews` (`cache: "no-store"`). Fino alla risposta, la sezione 3 è "bloccata" (§ 3.4, § 3.15) e la sezione 4 non mostra nulla. Nessun testo "caricamento". |
| Risposta `none` | Sezione 3 pronta; sezione 4: [A 13a]. |
| Risposta `running` | Avanzamento (§ 3.14), sezione 3 bloccata, sezione 4: [A 13b]; parte l'interrogazione (§ 4.3). |
| Risposta `done` | Testo [A 8b]; sezione 4: la tabella, o [A 13d] se `results` è vuoto. |
| Risposta `failed` | [T 4.6]; sezione 4: [A 13c]. |
| La richiesta fallisce (rete o stato non 200) | `notice--error` [A 9a] nella zona d'esito della sezione 3; sezione 3 pronta; sezione 4: [A 13a]. |

### 4.2 Sezione 3: caricamento

`Review file` invia il file scelto, così com'è, a `POST /reviews`.

| Risposta | Zona d'esito (sotto la nota sulla memoria) | Avanzamento e sezione 4 |
|----------|---------------------------------------------|--------------------------|
| 202 `started` | si svuota | `running` con `processed 0`, `total` dalla risposta; sezione 4: [A 13b] (i risultati precedenti spariscono: il server li ha sostituiti); parte l'interrogazione |
| 422 `invalid` | elenco degli errori (§ 3.7) | invariati: restano i risultati dell'ultima revisione, che il server ha ancora |
| 503 `missing_api_key` | `notice--warning` [T 3.3] con `total` | invariati |
| 409 `review_running` | `notice--warning` [T 9.1] | parte l'interrogazione, che mostra la revisione in corso |
| 500 `internal_error` | `notice--error` [T 9.2] | invariati |
| 403 `forbidden_origin` | `notice--error` [A 9b] | invariati |
| altro stato o corpo illeggibile | `notice--error` [T 9.2] | invariati |
| la richiesta non parte o non torna (rete, file non più leggibile) | `notice--error` [A 9a] | invariati |

Dopo ogni risposta: input svuotato (§ 3.4) e focus all'esito (§ 4.6). Con 202 il focus va al testo dell'avanzamento.

### 4.3 Sezione 3: interrogazione e avanzamento

| Trigger | Risultato |
|---------|-----------|
| Una revisione è `running` | `GET /reviews` un secondo dopo la risposta precedente (`setTimeout` dopo ogni risposta, mai due richieste sovrapposte). |
| `running` | Aggiorna testo e barra; sezione 3 resta bloccata. |
| `done` | Si ferma; [A 8b] nella regione live; sezione 4 mostra la tabella; la sezione 3 torna pronta. **Il focus non si sposta.** |
| `failed` | Si ferma; [T 4.6] nella regione live; sezione 4: [A 13c]; sezione 3 pronta. |
| `none` (l'app è stata riavviata) | Si ferma; [A 8c]; sezione 4: [A 13a]; sezione 3 pronta. |
| Richiesta fallita | Mostra [A 8d] e riprova dopo un secondo, senza limite; la prima risposta buona lo toglie. |

### 4.4 Sezione 2: conversione

`Convert file` invia il file a `POST /convert`. Funziona anche senza chiave e durante una revisione: non è mai bloccato dalla sezione 3.

| Risposta | Esito |
|----------|-------|
| 200 | Il browser scarica il corpo con il nome `{nome senza .xlsx}-converted.xlsx` (design della pagina § 8.1.1), tramite un URL `blob:` e un `<a download>` temporaneo, poi rilasciato. `notice--success` [T 7.3]. |
| 422 `not_converted` | `notice--error`: riga principale [T 6.0], poi un elenco `<ul>`, un elemento per errore nell'ordine ricevuto, nella forma `{code}: {messaggio}` [T 6.1]–[T 6.6]. |
| 500 | `notice--error` [T 9.2] |
| 403 | `notice--error` [A 9b] |
| altro, rete | `notice--error` [T 9.2] o [A 9a], come in § 4.2 |

**Forma degli errori ricevuti** (design della pagina § 8.2.4): `{ "code": "X0n" }`; per X03 e X04 anche `field` (es. `"ID"`) e `accepted` (i titoli, nell'ordine di § 8.2.3); per X05 `field` e `found`, un elenco di `{ title, column }` (titolo come scritto nel file, lettera della colonna). Come si compongono:
- `{accepted}`: ogni titolo tra virgolette doppie, separati da `, ` → `"ID", "Req ID", "Req. ID"`;
- `{found}`: ogni elemento `"{title}" (column {column})`, separati da `, ` → `"Req ID" (column A), "ID" (column C)`;
- `{field}` tra virgolette doppie.

I titoli di `found` vengono dal file: si mostrano come ricevuti, con la classe `.data`.

Dopo ogni risposta: input svuotato e focus all'esito.

### 4.5 Svuota memoria

| Trigger | Risultato |
|---------|-----------|
| Clic o Invio/Spazio su `Clear memory` | Stato "conferma" (§ 3.15); il focus va a `Cancel`. |
| `Cancel`, oppure Esc con il focus dentro la conferma | Torna "pronto"; il focus torna a `Clear memory`. |
| Il pulsante di conferma [T 8.2] | `DELETE /memory`; stato "in corso". Alla risposta il focus va alla zona d'esito, che riceve il messaggio (§ 4.6). |
| 200 `cleared` | [T 8.3] |
| 500 `clear_failed` | [T 8.4] |
| 403, altro, rete | [A 9b], [T 9.2], [A 9a] |

### 4.6 Focus e annunci

- **Regola:** quando una richiesta avviata dall'ingegnere finisce (caricamento, conversione, svuotamento), il focus va al primo elemento dell'esito, che ha `tabindex="-1"` (la riga principale dell'avviso). Il motivo: il pulsante appena premuto diventa disabilitato, e senza questa regola il focus cadrebbe sul `<body>`.
- Le tabelle degli errori **non** sono regioni live: un lettore di schermo legge la riga principale, che riceve il focus, e poi naviga la tabella.
- Gli eventi non avviati dall'ingegnere (fine della revisione, revisione fallita, contatto perso) si annunciano solo dalla regione live di § 3.14, senza spostare il focus.

### 4.7 Dettagli

| Trigger | Risultato |
|---------|-----------|
| Clic o Invio/Spazio sul pulsante di una riga | Apre o chiude il pannello sotto la riga; `aria-expanded` cambia; il focus resta sul pulsante. |
| Nuovi risultati (una nuova revisione `done`) | Tutte le righe chiuse. |

## 5 Accessibilità

Riferimento: WCAG 2.2 livello AA. I rapporti di contrasto sono calcolati con la formula WCAG sulla luminanza relativa dei valori di § 6.

### 5.1 Contrasto del testo (minimo 4.5:1)

| Testo | Sfondo | Rapporto |
|-------|--------|----------|
| `--color-text` #1f2328 | `--color-bg` #ffffff | 16.1:1 |
| `--color-text` | `--color-surface-subtle` #f6f8fa | 15.2:1 |
| `--color-text` | `--red-bg` #ffebe9 | 14.1:1 |
| `--color-text` | `--yellow-bg` #fff8c5 | 15.0:1 |
| `--color-text` | `--green-bg` #dafbe1 | 14.5:1 |
| `--color-text-muted` #59636e | `--color-bg` | 6.1:1 |
| `--color-text-muted` | `--color-surface-subtle` | 5.7:1 |
| `--color-text-muted` (pulsante disabilitato) | `--grey-bg` #eaeef2 | 5.2:1 |
| `--color-accent` #0a58ca (link) | `--color-bg` | 6.4:1 |
| `--color-accent-hover` #084298 (link hover) | `--color-bg` | 9.4:1 |
| `--color-on-accent` #ffffff | `--color-accent` | 6.4:1 |
| `--color-on-accent` | `--color-accent-hover` | 9.4:1 |
| `--color-on-accent` | `--red-line` #cf222e | 5.4:1 |
| `--color-on-accent` | `--red-line-hover` #a40e26 | 7.9:1 |
| `--red-text` #82071e | `--red-bg` | 9.2:1 |
| `--yellow-text` #6f4a00 | `--yellow-bg` | 7.3:1 |
| `--green-text` #116329 | `--green-bg` | 6.6:1 |
| `--grey-text` #424a53 | `--grey-bg` | 7.7:1 |
| `--color-text` | `--diff-bg` #ddf4ff | 13.9:1 |

### 5.2 Contrasto dei componenti (minimo 3:1)

| Elemento | Contro | Rapporto |
|----------|--------|----------|
| Anello di focus `--color-focus` #0a58ca | `--color-bg` / `--color-surface-subtle` | 6.4:1 / 6.0:1 |
| Anello di focus | `--red-bg` / `--yellow-bg` / `--green-bg` | 5.6:1 / 6.0:1 / 5.8:1 |
| Bordo di `button--secondary` e del pulsante dei dettagli `--color-border-strong` #6e7781 | `--color-bg` / `--color-surface-subtle` | 4.5:1 / 4.3:1 |
| Riempimento di `button--primary` `--color-accent` | `--color-bg` | 6.4:1 |
| Riempimento di `button--danger` `--red-line` | `--color-bg` | 5.4:1 |
| Bordo dei badge: `--red-line` / `--yellow-line` #bf8700 / `--green-line` #1a7f37 / `--grey-line` #6e7781 | `--color-bg` | 5.4:1 / 3.1:1 / 5.1:1 / 4.5:1 |

| Sottolineatura delle differenze `--diff-line` #0a58ca | `--diff-bg` / `--color-bg` | 5.7:1 / 6.4:1 |

`--color-border` #d0d7de (separatori e righe delle tabelle) è decorativo: non serve a riconoscere nessun controllo, quindi non ha un minimo. Lo stesso vale per i bordi degli avvisi.

### 5.3 Lo status non è solo colore

- Ogni badge contiene il testo esatto dello status. Verifica: per ogni status, il badge ha come contenuto testuale `RED`, `YELLOW`, `GREEN` o `NOT EVALUATED`.
- Ogni avviso dice nel testo se è un errore, un avvertimento o un successo; nessuna informazione sta solo nel colore o nel bordo.

### 5.4 Testi dal file e dall'AI

- Si inseriscono **solo come nodi di testo di React**; nessun `dangerouslySetInnerHTML`, nessun HTML costruito da stringhe, nessun Markdown interpretato. Verifica: un ID `<b>x</b>` e un finding `<script>alert(1)</script>` compaiono come testo letterale e il DOM non contiene un elemento `b` o `script` creato da loro.
- Classe `.data` su ogni valore non fidato: `white-space: pre-wrap` (gli a capo di Alt+Invio restano), `overflow-wrap: anywhere` (un ID di 2000 caratteri senza spazi non allarga la pagina), `unicode-bidi: isolate` (un carattere come U+202E non rovescia il testo intorno, per esempio dentro il messaggio di V07). Dentro una frase il valore va in un `<bdi class="data">`.
- Nessun valore dal file o dall'AI va in un attributo (`title`, `aria-label`, `id`, `href`). Gli `id` dei pannelli usano la riga di Excel, un numero.

### 5.5 Tastiera

- Tutto si usa da tastiera con i controlli nativi (`a`, `button`, `input type=file`). Nessun `tabindex` positivo.
- Ordine di tabulazione = ordine visivo: `Download template` → input e pulsante della sezione 2 → input e pulsante della sezione 3 → `Clear memory` (o `Cancel`/conferma) → regione della tabella degli errori, se c'è → regione della tabella dei risultati → pulsanti dei dettagli, riga per riga.
- Esc chiude la conferma dello svuotamento (§ 4.5). Nessun'altra scorciatoia.
- Nessuna trappola di focus: la conferma è in linea, non una finestra modale.

### 5.6 Nomi e ruoli

| Elemento | Nome accessibile / ruolo |
|----------|--------------------------|
| Input di file, sezione 2 | etichetta visibile [A 6a] |
| Input di file, sezione 3 | etichetta visibile [A 6b] |
| Pulsante dei dettagli | `Details`, con `aria-expanded` e `aria-controls`; la riga dà il contesto con il suo `th scope="row"` (l'ID) |
| Barra di avanzamento | `aria-label="Review progress"` |
| Regione della tabella dei risultati | `role="region"`, `aria-label="Results table"` |
| Regione della tabella degli errori | `role="region"`, `aria-label="Errors table"` |
| Caption dei risultati (nascosta) | [A 14a] |
| Caption degli errori (nascosta) | [A 14b] |
| Avanzamento | `role="status"` |
| Sezioni | `<section aria-labelledby>` con il loro h2 |

### 5.7 Dimensioni e testo

- Bersagli: pulsanti alti almeno 2.25rem (36px); pulsante dei dettagli 2rem × 2rem (32px). Minimo WCAG 2.5.8: 24px.
- Tutte le misure in `rem` o `ch`. A zoom 200% e con testo al 200% nessun contenuto si perde e nessun testo si sovrappone; l'unico scorrimento orizzontale ammesso è dentro le regioni delle tabelle (eccezione di WCAG 1.4.10 per le tabelle di dati).
- Nessuna animazione né transizione; nulla lampeggia. `prefers-reduced-motion` non serve.

### 5.8 Verifica

Con Vitest, jsdom e React Testing Library (design della pagina § 8.4) si provano: ruoli e nomi di § 5.6, `aria-expanded`, `disabled`, `accept=".xlsx"`, testi esatti di § 7 e § 8.2, focus dopo ogni esito (§ 4.6), testo letterale di § 5.4, classe del badge per ogni status. Il CSS non si prova in jsdom: si verifica che `src/app/globals.css` contenga i token di § 6 con i valori esatti, e il contrasto si prova da quei valori (§ 5.1, § 5.2).

## 6 Design token

Tutti nuovi (oggi la pagina non ha CSS). Custom properties su `:root` in `src/app/globals.css`, unico file di stile, importato una volta da `src/app/layout.tsx`. Nessun valore di colore, spazio o carattere fuori da qui, salvo quelli scritti nei componenti (`0.125rem` del badge, `2rem` del pulsante dei dettagli, larghezze delle colonne).

### 6.1 Colori neutri e d'azione

| Token | Valore | Uso |
|-------|--------|-----|
| `--color-text` | `#1f2328` | testo |
| `--color-text-muted` | `#59636e` | note, `None`, testo dei pulsanti disabilitati |
| `--color-bg` | `#ffffff` | sfondo della pagina |
| `--color-surface-subtle` | `#f6f8fa` | intestazione delle tabelle, riga aperta, hover dei pulsanti secondari |
| `--color-border` | `#d0d7de` | separatori, righe delle tabelle, bordo dei pulsanti disabilitati |
| `--color-border-strong` | `#6e7781` | bordo dei controlli secondari |
| `--color-accent` | `#0a58ca` | link, pulsante primario, barra di avanzamento |
| `--color-accent-hover` | `#084298` | hover dei precedenti |
| `--color-on-accent` | `#ffffff` | testo su `--color-accent` e su `--red-line` |
| `--color-focus` | `#0a58ca` | anello di focus |

### 6.2 Colori di stato (badge e avvisi)

| Token | Valore | Token | Valore | Token | Valore |
|-------|--------|-------|--------|-------|--------|
| `--red-bg` | `#ffebe9` | `--red-text` | `#82071e` | `--red-line` | `#cf222e` |
| `--yellow-bg` | `#fff8c5` | `--yellow-text` | `#6f4a00` | `--yellow-line` | `#bf8700` |
| `--green-bg` | `#dafbe1` | `--green-text` | `#116329` | `--green-line` | `#1a7f37` |
| `--grey-bg` | `#eaeef2` | `--grey-text` | `#424a53` | `--grey-line` | `#6e7781` |

più `--red-line-hover` `#a40e26` (hover di `button--danger`).

Differenze nella riformulazione (§ 3.11.1): `--diff-bg` `#ddf4ff`, `--diff-line` `#0a58ca`. Azzurro, per non confondersi con i colori di status.

### 6.3 Tipografia

| Token | Valore |
|-------|--------|
| `--font-sans` | `system-ui, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif` |
| `--font-mono` | `ui-monospace, "Cascadia Mono", Consolas, monospace` (solo `<code>`: nomi di file, variabili, comandi) |
| `--font-size-base` | `1rem` |
| `--font-size-small` | `0.875rem` (tabelle, note, badge) |
| `--font-size-h1` | `1.5rem` |
| `--font-size-h2` | `1.25rem` |
| `--line-height` | `1.5` (titoli `1.25`) |

### 6.4 Spazi e misure

| Token | Valore |
|-------|--------|
| `--space-1` | `0.25rem` |
| `--space-2` | `0.5rem` |
| `--space-3` | `0.75rem` |
| `--space-4` | `1rem` |
| `--space-6` | `1.5rem` |
| `--space-8` | `2rem` |
| `--radius` | `0.25rem` |
| `--control-height` | `2.25rem` |
| `--page-max` | `72rem` |
| `--text-max` | `70ch` |

Il breakpoint (48rem) non è un token: le custom properties non funzionano nelle media query. Si scrive una sola volta, in una sola `@media (max-width: 47.99rem)`.

### 6.5 Classi di servizio

- `.visually-hidden`: il testo resta per i lettori di schermo ma non si vede (`position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap`).
- `.data`: § 5.4.

## 7 Testi da decidere

I testi che la spec V1 e il design della pagina (§ 8.1.4) lasciano a te. Per ciascuno propongo la formulazione esatta: approvalo o cambialo citando il numero. `{…}` è un valore inserito dalla pagina; i valori dal file sono mostrati come testo e isolati (§ 5.4).

### T1 Errori di validazione V01–V12

Mostrati in una tabella `Code | Row | Column | Message` (§ 3.7). La riga è un intero; la colonna è `{nome} ({lettera})`, es. `Requirement (B)`. Il messaggio non ripete riga e colonna.

| # | Codice | Row / Column | Message |
|---|--------|--------------|---------|
| T 1.0a | riga principale | — | `{n} errors found. Fix them in the file and upload it again.` — con un errore: `1 error found. Fix it in the file and upload it again.` |
| T 1.0b | sopra la tabella, se `errorCount > 500` | — | `Only the first 500 are listed.` |
| T 1.1 | V01 | vuote | `The file is not a readable Excel workbook (.xlsx). Save it from Excel as .xlsx and upload it again.` |
| T 1.2 | V02 | vuote | `The file is larger than 5 MB.` |
| T 1.3 | V03 | vuote | `The file has no sheet named Requirements. Use the template (section 1), or convert your own file (section 2).` |
| T 1.4 | V04 | `1` / `ID (A)` ecc. | `The header must be "{column}".` |
| T 1.5 | V05 | vuote | `The file is not in the format of template version {version}. Download the template (section 1) and copy your requirements into it.` (`{version}` = `TEMPLATE_VERSION`, oggi `1`) |
| T 1.6 | V06 | riga / `ID (A)` | `The ID is empty.` |
| T 1.7 | V07 | riga / `ID (A)` | `The ID "{id}" is the same as the ID "{duplicateOfId}" in row {duplicateOfRow}. IDs are compared ignoring letter case, hyphens (-) and full stops (.).` |
| T 1.8 | V08 | riga / `Requirement (B)` | `The requirement text is empty.` |
| T 1.9 | V09 | riga / `Requirement (B)` | `The requirement text is longer than 2000 characters.` |
| T 1.10 | V10 | riga / `Verification Method (C)` | `The verification method is not valid. Write one or more of T, A, R, I separated by commas. Also accepted: Test, Analysis, RoD, Review of Design, Review of Document, Review of Doc, Inspection.` |
| T 1.11 | V11 | vuote | `The file has more than 500 requirements. Split it into files of at most 500 requirements.` |
| T 1.12 | V12 | vuote | `Columns A to D hold more than 10,000,000 characters below row 1. Remove the content that is not a requirement and upload the file again.` |

### T2 Avviso sulla memoria (FUN-060)

Nota sempre visibile sotto il selettore della sezione 3:

> `Before you start a review, close data/verdict-memory.json if another program has it open. While it is open, the verdicts of the review cannot be saved, and the next review sends those requirements to the AI again.`

(`data/verdict-memory.json` in `<code>`.)

### T3 Chiave mancante (OPS-002)

`notice--warning` in cima alla sezione 3, visibile appena si apre la pagina:

- **T 3.1** (riga principale): `The API key is missing: reviews cannot start.`
- **T 3.2** (corpo). *Rivisto il 2026-12-13: una sola via, `.env.local`, scelta di Claude su richiesta del partner umano. La chiave si scrive una volta e resta; una variabile d'ambiente su Windows si perde a ogni nuovo terminale. `.env*` è escluso da git.*
  > `You can still upload a file to check it for errors. To enable reviews, create a file named .env.local in the application folder (the folder that holds package.json) with this line:`
  > `ANTHROPIC_API_KEY=<your key>`
  >
  > `Then stop the application (Ctrl+C in its terminal) and start it again with npm start (npm.cmd start in PowerShell).`

  (`.env.local`, `package.json`, `ANTHROPIC_API_KEY=<your key>`, `npm start`, `npm.cmd start` in `<code>`.)
- **T 3.3** (risposta 503 a un file valido, `notice--warning` nella zona d'esito): `The file is valid: {total} requirements. The review cannot start because the API key is missing (see the notice above).` — con un requisito: `1 requirement`.

### T4 NOT EVALUATED e revisione fallita

Nel pannello dei dettagli, campo `Not evaluated`: il motivo, poi T 4.5.

| # | Motivo | Testo |
|---|--------|-------|
| T 4.1 | `schema` (la risposta del gruppo non rispetta lo schema, è incompleta, o non ha una voce per requisito) | `The AI response could not be read: it was incomplete or not in the expected format.` |
| T 4.2 | `rule` (la risposta per questo requisito viola una regola di coerenza, spec V1 § 8.8.4) | `The AI response for this requirement was inconsistent (for example, a failed check without an explanation) and was discarded.` |
| T 4.3 | `error` (la chiamata è fallita dopo i tentativi dell'SDK) | `The AI service could not be reached, or it returned an error, after repeated attempts.` |
| T 4.4 | `refusal` (il modello ha rifiutato anche dopo il fallback) | `The AI model declined to review this requirement.` |
| T 4.5 | dopo ognuno | `It is not stored in the verdict memory: the next review sends it to the AI again.` |
| T 4.6 | revisione fallita (`failed`), `notice--error` nell'avanzamento | `The review stopped because of an internal error. Upload the file again to restart it: the verdicts already saved in the verdict memory are reused, not paid for again.` |

### T5 Separatore tra più correzioni di S1

Proposta: punto e virgola e spazio, `; `, sulla stessa riga:

> `S1: recieve → receive; teh → the`

Ogni correzione è `{wrong} → {correct}` (spazio, U+2192, spazio). Alternativa: una correzione per riga (a capo), più leggibile con molte correzioni ma più alta nella cella di Excel. Il separatore vale anche per l'Excel esportato (spec V1 § 8.8.4).

### T6 Errori di conversione X01–X06

Dentro un `notice--error`, un elenco di `{code}: {messaggio}` (§ 4.4). `{field}` tra virgolette; `{accepted}` e `{found}` composti come in § 4.4.

| # | Codice | Messaggio |
|---|--------|-----------|
| T 6.0 | riga principale | `The file could not be converted.` |
| T 6.1 | X01 | `The file is not a readable Excel workbook (.xlsx), or it has no visible sheet. Save it from Excel as .xlsx and try again.` |
| T 6.2 | X02 | `The file is larger than 5 MB.` |
| T 6.3 | X03 | `No column title in row 1 is recognized as {field}. Rename that column's title to one of: {accepted}.` |
| T 6.4 | X04 | come T 6.3 (stesso testo, `{field}` = `"Requirement"`) |
| T 6.5 | X05 | `More than one column is recognized as {field}: {found}. Keep one of them and rename the others to a title that is not recognized, then try again.` |
| T 6.6 | X06 | `The columns were recognized, but there are no rows to copy below row 1. The table must start in row 1 of the first visible sheet.` |

Esempi resi: `X03: No column title in row 1 is recognized as "ID". Rename that column's title to one of: "ID", "Req ID", "Req. ID", "Requirement ID", "Identifier", "ID requisito", "Identificativo".` — `X05: More than one column is recognized as "ID": "Req ID" (column A), "ID" (column C). Keep one of them …`

### T7 Spiegazione del convertitore

- **T 7.1** (prima del selettore della sezione 2):
  > `Convert your own requirements file into the template format, then upload the converted file in section 3.`
  >
  > `The file must be an .xlsx workbook, with the requirements table in its first visible sheet and the column titles in row 1. Columns are recognized by their title, in English or Italian, ignoring letter case and extra spaces; columns with other titles are left out. Verification methods written as names (for example Test, Analysis, Review, Inspection, or their Italian names) become T, A, R, I.`
- **T 7.2** (titolo dell'elenco di § 3.16): `Recognized column titles:` — righe `ID (required): …`, `Requirement (required): …`, `Verification Method: …`, `Traceability: …`
- **T 7.3** (conversione riuscita, `notice--success`): `Converted: {fileName} was downloaded. Upload it in section 3 to review it.` (`{fileName}` = il nome composto, es. `requisiti-converted.xlsx`)

### T8 Svuota memoria

| # | Dove | Testo |
|---|------|-------|
| T 8.1 | domanda di conferma | `Clear the verdict memory? The next review sends every requirement to the AI again, and pays for it again.` *(approvato dal partner umano il 2026-12-13, riferimento al costo compreso)* |
| T 8.2 | pulsante di conferma (`button--danger`) | `Clear memory` |
| T 8.3 | successo (`notice--success`) | `The verdict memory was cleared.` |
| T 8.4 | fallimento, 500 `clear_failed` (`notice--error`) | `The verdict memory could not be cleared. Close data/verdict-memory.json in any other program and try again.` |

L'etichetta del pulsante principale è `Clear memory` (spec V1 § 8.8.3: "Svuota memoria").

### T9 Risposte 409, 500, 503

| # | Risposta | Testo |
|---|----------|-------|
| T 9.1 | 409 `review_running` (`notice--warning`) | `A review is already running, started from another tab or window. Its progress is shown below.` |
| T 9.2 | 500 `internal_error`, e ogni risposta imprevista (`notice--error`); vale anche per `/convert` | `An internal error occurred. Try again; if it happens again, restart the application.` |
| T 9.3 | 503 `missing_api_key` | è T 3.3 |

## 8 Le mie scelte

### 8.1 Decisioni

Tutte prese da me, non da te: le approvi o le cambi con questo documento.

1. **Una colonna, un breakpoint (48rem), nessuna card.** È uno strumento desktop; il breakpoint serve per lo zoom e le finestre strette.
2. **Invio con un pulsante, non alla scelta del file, e input svuotato dopo ogni risposta.** Una revisione costa; un pulsante evita di avviarla scegliendo il file sbagliato. Svuotare l'input obbliga a riscegliere il file dopo averlo corretto in Excel: Chrome non rilegge un file cambiato sul disco e la richiesta fallirebbe.
3. **Due zone nella sezione 3:** l'esito del caricamento (cosa ha risposto `POST /reviews` a questa scheda) e l'avanzamento (lo stato della revisione sul server). Così un file rifiutato non nasconde una revisione finita prima.
4. **Risultati precedenti lasciati visibili dopo un 422/503:** sono quelli che il server ha ancora, e che una ricarica mostrerebbe. La nota [A 12] dice che sono dell'ultima revisione.
5. **Testo del requisito nei dettagli** (campo `Requirement`). Il design della pagina non lo elenca, ma la riformulazione si legge male senza l'originale accanto; FUN-019 nel TS di oggi lo prevede. *Approvato dal partner umano il 2026-12-13, che ha chiesto anche di evidenziare le differenze nella riformulazione (§ 3.11.1).*
6. **ID nei dettagli e ID in tabella tagliato a 3 righe:** gli ID dei risultati non sono tagliati dal server e possono essere lunghissimi.
7. **Dettagli come riga espandibile con un pulsante `▸`/`▾`,** più righe aperte insieme; niente finestre modali, niente pannello laterale.
8. **Spiegazioni fisse per C1, C2, C3** [A 11a–c]: questi controlli non hanno un finding dell'AI. Il task dell'export dovrebbe usare gli stessi testi nella colonna `Findings`.
9. **Lettere dei metodi senza nomi estesi** (`T, A`), come nel template e nell'Excel.
10. **Conferma dello svuotamento in linea,** non `window.confirm` né `<dialog>`: si prova bene in jsdom, nessuna trappola di focus, Esc annulla.
11. **Solo tema chiaro** (`color-scheme: light`): non è stato chiesto un tema scuro.
12. **Nessuna animazione, nessuno spinner:** il testo "in corso" sui pulsanti e la barra bastano.
13. **Errori di rete e app riavviata durante una revisione** gestiti con testi propri [A 8c], [A 8d], [A 9a]: il design della pagina non li elenca, ma `fetch` può fallire e l'ingegnere deve sapere cosa fare.
14. **Interrogazione con `setTimeout` dopo ogni risposta,** non `setInterval`: mai due richieste di stato sovrapposte; resta entro i 2 s di FUN-018 con un server che risponde in meno di un secondo.
15. **Colori ripresi dalla palette di GitHub Primer** (valori, non la libreria), perché i loro rapporti di contrasto sono noti e li ho ricalcolati (§ 5).
16. **Numeri senza separatore delle migliaia** nelle righe (`1048576`, come le mostra Excel); con separatore solo nel testo di V12 (`10,000,000`).

### 8.2 Altri testi dell'interfaccia (scelti da me)

| # | Dove | Testo |
|---|------|-------|
| A 1 | h1 (esistente) | `Requirements Reviewer` |
| A 2 | h2, h3 | `1. Template`, `2. Convert your file`, `3. Upload and review`, `4. Results`; h3 `Verdict memory` |
| A 3 | sezione 1, prima del link `Download template` | `An empty workbook with the columns ID, Requirement, Verification Method and Traceability. Write one requirement per row.` |
| A 4 | sotto h3 `Verdict memory` | `Verdicts from earlier reviews, reused for requirements whose text and verification method have not changed.` |
| A 5 | link (esistente) | `Download template` |
| A 6a | etichetta, sezione 2 | `Your file (.xlsx)` |
| A 6b | etichetta, sezione 3 | `File in the template format (.xlsx)` |
| A 7 | pulsanti | `Convert file` / `Converting…`; `Review file` / `Uploading…`; `Clear memory` / `Clearing…`; `Cancel` |
| A 8a | avanzamento | `Reviewing: {processed} of {total} requirements processed.` |
| A 8b | revisione finita | `Last review complete: {total} requirements. The results are in section 4.` — con uno: `1 requirement` |
| A 8c | revisione persa | `The review in progress was lost because the application stopped. Upload the file again: the verdicts already saved are not paid for again.` |
| A 8d | interrogazione fallita | `The application is not responding. Retrying…` |
| A 9a | richiesta senza risposta | `The application did not respond. Check that it is still running, then try again.` |
| A 9b | 403 | `The request was refused. Reload the page and try again.` |
| A 10 | etichette dei dettagli | `ID`, `Requirement`, `Not evaluated`, `Failed checks`, `Suggested requirement`, `Declared verification method`, `Suggested verification method`, `Method rationale` |
| A 11 | vuoto | `None` |
| A 11a | C1 | `The text does not contain "shall".` |
| A 11b | C2 | `Forbidden terms: {terms}.` |
| A 11c | C3 | `No verification method declared.` |
| A 12 | nota sopra i risultati | `Results of the last review since the application started.` |
| A 13a | sezione 4, nessuna revisione | `No results yet. Upload a file in section 3.` |
| A 13b | sezione 4, revisione in corso | `The results appear here when the review ends.` |
| A 13c | sezione 4, revisione fallita | `No results: the last review stopped (see section 3).` |
| A 13d | sezione 4, revisione senza requisiti | `The last review had no requirements.` |
| A 14a | caption dei risultati (nascosta) | `Review results, one row per requirement. Use the Details button of a row to show its details.` |
| A 14b | caption degli errori (nascosta) | `Errors in the uploaded file` |
| A 16 | nota sopra il testo suggerito | `Highlighted words are new or changed compared with the original requirement.` *(aggiunto da Claude il 2026-12-13)* |
| A 15 | intestazioni | risultati: `Details` (nascosta), `ID`, `Status`, `Score (%)`, `Failed checks`, `Source`; errori: `Code`, `Row`, `Column`, `Message`; valori di `Source`: `memory`, `AI` |

## 9 Domande aperte

Solo tu puoi rispondere:

1. **I testi di § 7** (T1–T9): approvali o cambiali uno per uno. In particolare:
   - **T5:** separatore `; ` sulla stessa riga, o una correzione per riga? Vale anche per l'Excel.
   - **T3.2:** le istruzioni nominano `.env.local` per primo e l'avvio con `npm.cmd start` da PowerShell. Va bene così, o preferisci solo una delle due vie?
   - **T 8.1:** la conferma dice che la revisione successiva "paga di nuovo" ogni requisito. Vuoi questo tono, o un testo più neutro?
2. **Testo del requisito nei dettagli** (§ 8.1, decisione 5): lo vuoi vedere nella pagina, anche se lavori nell'Excel?
