# Documentazione ECSS di progetto — design

- **Data:** 2026-11-18
- **Stato:** approvato il 2026-11-18
- **Dimensione:** piccola. Design breve, senza builder check.

## Intento

Il progetto produce, in parallelo allo sviluppo, cinque documenti strutturati secondo gli standard ECSS. Servono a:

- te, per seguire le attività e verificare che procedano in modo standardizzato;
- chiunque voglia capire come funziona l'app e il percorso che ha portato a realizzarla;
- Claude e Codex, come contesto, ma solo quando sono aggiornati.

Non c'è un revisore esterno né una consegna formale.

## Obiettivi

- Cinque documenti, ognuno conforme al proprio DRD ECSS.
- Aggiornamento a lotti, ogni 7 task approvati, ognuno curato dal proprio proprietario.
- Regole scritte in `.claude/CLAUDE.md` e `AGENTS.md`, così Claude e Codex sanno quando e come aggiornarli e quando usarli come contesto.

## Non obiettivi

- Aggiornamento a ogni task.
- Esportazione in Word o PDF.
- Documenti ECSS oltre ai cinque: AIT plan, verification plan, VCD separato e simili.

## Anti-obiettivi

- Documenti che sembrano aggiornati e non lo sono. Ogni documento dichiara fin dove arriva.
- Sezioni ECSS sparite senza spiegazione.

## I cinque documenti

| Documento | DRD | File | Proprietario |
|-----------|-----|------|--------------|
| Technical Requirements Specification (TS) | ECSS-E-ST-10-06C, Annex A | `docs/ecss/TS.md` | Claude |
| Design Definition File (DDF) | ECSS-E-ST-10C Rev.1, Annex G | `docs/ecss/DDF.md` | Claude |
| Design Justification File (DJF) | ECSS-E-ST-10C Rev.1, Annex K | `docs/ecss/DJF.md` | Claude |
| Test Report (TR) | ECSS-E-ST-10-02C Rev.1, Annex C | `docs/ecss/TR.md` | Claude |
| Software User Manual (SUM) | ECSS-E-ST-40C Rev.1, Annex H | `docs/ecss/SUM.md` | Codex |

## Approcci considerati

| | Approccio | Pro | Contro |
|---|-----------|-----|--------|
| A | Aggiornamento a ogni task approvato | Documenti sempre allineati | Troppo costoso a ogni review |
| B | Aggiornamento a fine versione | Nessun costo durante lo sviluppo | Documenti ricostruiti a posteriori, nessun contesto durante lo sviluppo |
| C | A ogni task, ma scritti tutti da Codex | Review più leggera | Test Report autocertificato; Codex descrive decisioni di design non sue |

**Scelto da te:** una via di mezzo tra A e B. I documenti si aggiornano ogni 7 task approvati, con la divisione dei proprietari di A.

## Come funziona

### Struttura comune
- Markdown in `docs/ecss/`, un file per documento.
- Ogni documento si apre con:
  - **Issue/Revision** e data;
  - **Baseline**, l'ultimo task approvato che il documento copre (es. `T-014`);
  - **Change log**, una riga per aggiornamento.
- Capitoli e numerazione seguono il DRD. Una sezione che per un software non ha senso resta come titolo con la riga `Not applicable: <motivo>`.

### Il lotto di aggiornamento
1. Il trigger è il 7°, 14°, 21°… task di sviluppo con stato `APPROVED` in `docs/tasks/INDEX.md`.
2. Claude aggiorna DDF, DJF e TR fino a quel task e porta la Baseline al suo numero.
3. Claude scrive un task per Codex che aggiorna il SUM fino alla stessa Baseline. Codex lo esegue con il subagent `documentation_engineer`; Claude lo rivede come ogni altro task.
4. Il task di sviluppo successivo parte solo quando il lotto è chiuso: i quattro documenti di Claude aggiornati e il task del SUM `APPROVED`.
5. I task di documentazione non contano nei 7.

### Contenuto per lotto
- **TR:** una sezione per lotto, con i capitoli `<4>`–`<6>` del DRD.
  - I risultati sono quelli che Claude ha ottenuto in review, rieseguendo i comandi, più una nuova esecuzione dell'intera suite al momento del lotto.
  - Le anomalie sono i giri `CHANGES REQUIRED` e i `BLOCKED`.
  - La conclusione è lo stato di ogni requisito verificato.
  - Ogni task funge da specifica e procedura di test nel senso di ECSS-E-ST-10-03: criteri di accettazione e comandi di verifica.
- **DJF:**
  - i trade-off del lotto, presi dalla sezione Approcci di ogni spec;
  - la matrice di tracciabilità requisito → task → voce del TR;
  - il log di stato di ogni requisito.
- **DDF:** architettura funzionale e fisica dell'app così com'è alla Baseline, con un riferimento al SUM, che per ECSS-E-ST-40 è parte del DDF.
- **SUM:** solo ciò che l'utente vede alla Baseline.

### Uso come contesto
Claude e Codex usano un documento come contesto solo quando la sua Baseline coincide con l'ultimo task `APPROVED`. Altrimenti le fonti sono specs, task, review e report.

## Scelte mie da verificare

1. **La TS segue la versione, non il lotto.** La TS di una versione si scrive con il suo design, prima dei task, così ogni task cita gli ID dei requisiti che implementa. Si aggiorna quando un requisito cambia. Ai lotti si aggiornano solo DDF, DJF, TR e SUM.
2. **Lotto anche a fine versione.** Quando una versione (V1, V2) si chiude, si fa un lotto anche se i task dall'ultimo lotto sono meno di 7, così ogni versione rilasciata ha documenti allineati.
3. **Lingua inglese** per i cinque documenti, come task, codice e standard. La spec resta in italiano.
4. **Scheletri creati da Claude ora.** Tutti e cinque, SUM compreso, con i capitoli dei DRD e le sezioni non applicabili già marcate. Da lì in poi il contenuto del SUM è di Codex.
5. **Requisiti nei task.** La skill `writing-tasks` aggiunge all'intestazione di ogni task un campo `Requirements` con gli ID della TS.

## Cosa cambia nei file di istruzioni

- `.claude/CLAUDE.md`:
  - pipeline e tabella "Who Writes Where" con `docs/ecss/`;
  - regola del lotto;
  - regola sull'uso come contesto.
- `AGENTS.md`:
  - il task del SUM;
  - regola sull'uso come contesto;
  - `docs/ecss/` tra i file da non toccare, tranne `SUM.md` nel suo task.
- `.claude/skills/writing-tasks/`: campo `Requirements` e template aggiornato.

## Lasciato al builder

La formulazione delle righe `Not applicable` e la forma delle tabelle di tracciabilità.
