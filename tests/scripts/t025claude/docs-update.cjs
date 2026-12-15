// One-off update of the spec, T-025 and the index after the BLOCKED report of T-025 (2026-12-15).
const fs = require("fs");
function edit(file, pairs) {
  const raw = fs.readFileSync(file, "utf8"), crlf = raw.includes("\r\n");
  let t = raw.replace(/\r\n/g, "\n");
  for (const [from, to] of pairs) {
    const n = t.split(from).length - 1;
    if (n !== 1) throw new Error(`${file}: ${n} matches: ${from.slice(0, 80)}`);
    t = t.replace(from, () => to);
  }
  fs.writeFileSync(file, crlf ? t.replace(/\n/g, "\r\n") : t);
}
const anchor = "Questo spiega anche il fallimento di AC23 nella review di T-008, avvenuto con il disco e la CPU occupati da un comando di Claude.\n";
edit("docs/specs/2026-11-18-v1-requirements-reviewer-design.md", [[anchor, anchor +
`  - **Misura dei limiti sulla chiamata** *(scelta di Claude, aggiunta il 2026-12-15 dopo il BLOCKED di T-025; non cambia ciò che l'utente vede)*. Gli otto test che limitano la durata di \`validateUpload\` (T-005 AC21 e da AC23 ad AC28, e quello di T-013 sulla colonna \`Traceability\`) chiamano la funzione tre volte sullo stesso file. Tutti e tre i risultati devono essere quelli attesi, e il limite vale per la chiamata più veloce. I limiti restano 500 e 1000 ms.
    - Perché: una sola misura dipende da ciò che il PC fa in quell'istante. È il quarto falso allarme dopo PB-8 e quelli di T-008 e T-026: Codex ha misurato 596 e 512 ms per AC28 contro 500. Lo stesso giorno, con lo stesso codice, Claude ha visto passare il file tre volte su tre e la suite completa.
    - Misurato il 2026-12-15 (\`tests/scripts/t025claude/measure-calls.cjs\`), AC28 con 8 processi occupati: chiamate singole da 352 a 1428 ms, 3 su 9 oltre il limite; la più veloce di ogni gruppo di tre da 352 a 430 ms.
    - La capacità di rilevare le regressioni resta: con un validatore senza cache e senza uscita anticipata (\`tests/scripts/t025claude/dry-run.cjs\`) la più veloce di tre dura da 4,2 a 6,4 s nei test da AC23 ad AC26, che falliscono.
`]]);
edit("docs/tasks/T-025-results-table.md", [
  ["- **Depends on:** T-024\n", `- **Depends on:** T-027
- **Revision:** 2. Revision 1 was BLOCKED at P2 before any change: one timing test of \`tests/template/validate.test.ts\` measured 596 ms and, alone, 512 ms against 500 ms. The cause is the way that test measures, not this task: T-027 fixes it first. Only the dependency, P1 and the report line in Files changed.
`],
  ["| P1 | T-024 is approved |", "| P1 | T-027 is approved |"],
  ["x.includes('(T-024-')", "x.includes('(T-027-')"],
  ["  - `tests/app/review-results.test.tsx`\n  - `docs/reports/T-025-report.md`\n- **May change:**\n", "  - `tests/app/review-results.test.tsx`\n- **May change:**\n  - `docs/reports/T-025-report.md`, raising its revision to 2\n"],
]);
const idx = fs.readFileSync("docs/tasks/INDEX.md", "utf8").replace(/\r\n/g, "\n").split("\n");
const l25 = idx.find((l) => l.startsWith("| T-025 |")), l26 = idx.find((l) => l.startsWith("| T-026 |"));
const p = idx.find((l) => l.startsWith("| 7a5 |"));
edit("docs/tasks/INDEX.md", [
  [l25, l25.replace("| T-024 | IN PROGRESS |", "| T-027 | BLOCKED |")],
  [l26, l26 + "\n| T-027 | [Measure the call limits of the validation tests on the fastest of three calls](T-027-fastest-of-three.md) | DEV | 2026-11-18-v1-requirements-reviewer-design.md | FUN-002 | T-026 | IN PROGRESS |"],
  [p, p + "\n| 7a6 | T-027: the eight call limits of `tests/template/validate.test.ts` apply to the fastest of three calls (T-025 BLOCKED on 2026-12-15 by a timing test, spec V1 § 8.10). It comes before T-025, which stays `BLOCKED` until T-027 is approved | DEV | FUN-002 |"],
]);
