// One-off edit of docs/ecss/TS.md for revision 2/4 (page and converter design). Each anchor must occur exactly once.
const fs = require("fs");
const path = "docs/ecss/TS.md";
let s = fs.readFileSync(path, "utf8");
function rep(oldText, newText) {
  const n = s.split(oldText).length - 1;
  if (n !== 1) throw new Error(`anchor found ${n} times: ${oldText.slice(0, 80)}`);
  s = s.replace(oldText, () => newText);
}
rep("| Issue / Revision | 2 / 3 |\n| Date | 2026-11-29 |", "| Issue / Revision | 2 / 4 |\n| Date | 2026-12-13 |");
rep("(decided by the human partner while writing the review routes task) |\n",
  "(decided by the human partner while writing the review routes task) |\n" +
  "| 2 / 4 | 2026-12-13 | V1, V1.1 | Page and converter, from AD-5 (decided by the human partner): FUN-063 to FUN-068 added (conversion of the engineer's own file, Tables 7-6 to 7-8), FUN-069 added (differences highlighted in the suggested requirement), FUN-070 added (clear memory failure); FUN-019: a compact table, details opened from a row; OPS-004: confirmation, and the control disabled during a review; DES-002: the conversion reads the template definition too; AD-5, § 1, § 4, LP-2 updated |\n");
rep("| AD-4 | `docs/specs/2026-11-25-v1.1-traceability-design.md`, V1.1 design, approved 2026-11-25 |\n",
  "| AD-4 | `docs/specs/2026-11-25-v1.1-traceability-design.md`, V1.1 design, approved 2026-11-25 |\n" +
  "| AD-5 | `docs/specs/2026-12-13-v1-page-and-converter-design.md`, V1 page and converter design, approved 2026-12-13, with its interface specification `docs/specs/2026-12-13-v1-page-interface-design.md` |\n");
rep("and returns a score, a status, an improved formulation, and a verification method suggestion.\n",
  "and returns a score, a status, an improved formulation, and a verification method suggestion. It also converts the engineer's own requirements file into the format of its template.\n");
rep("A requirement whose Source starts with `AD-4` belongs to V1.1; every other requirement belongs to V1.",
  "A requirement whose Source starts with `AD-4` belongs to V1.1; every other requirement belongs to V1. A Source starting with `AD-5` is a section of the V1 page and converter design.");
rep("- The engineer downloads an Excel template, fills it in, and uploads it.\n",
  "- The engineer downloads an Excel template and fills it in, or converts their own requirements file into the template format, recognising its columns by their titles; then uploads it.\n");
rep("- The results are shown in the page and exported as an annotated Excel file.\n",
  "- The results are shown in the page as a compact overview and exported as an annotated Excel file, where the engineer works on them.\n");
rep("| LP-2 | Review session | The engineer starts the application, downloads the template, uploads requirements,",
  "| LP-2 | Review session | The engineer starts the application, downloads the template or converts their own file, uploads requirements,");
rep("| FUN-004 | The application shall ignore every row of sheet `Requirements` below row 1 whose cells in columns A, B, C, and D are all empty. | T | LP-2 | none | Empty rows at the end of a sheet are common | 8.3 |\n",
  "| FUN-004 | The application shall ignore every row of sheet `Requirements` below row 1 whose cells in columns A, B, C, and D are all empty. | T | LP-2 | none | Empty rows at the end of a sheet are common | 8.3 |\n" +
  "\n**Conversion of the engineer's own file**\n\n" +
  "| ID | Requirement | Verif. | Situation | Tolerance | Justification | Source |\n" +
  "|----|-------------|--------|-----------|-----------|---------------|--------|\n" +
  "| FUN-063 | The application shall convert an uploaded `.xlsx` file into a file with the sheets, the row 1 and the `_meta` content of FUN-001, taking each column of the template from the column of the first visible sheet whose title in row 1 matches a title of Table 7-6 for it, compared without regard to letter case and to leading and trailing spaces, with consecutive spaces counted as one; a template column with no matching column stays empty. | T | LP-2 | none | The engineer does not copy their requirements into the template by hand; decided by the human partner | AD-5 8.2.2, 8.2.3 |\n" +
  "| FUN-064 | The application shall copy into the converted file, in their order, every row below row 1 of the first visible sheet in which at least one of the matched columns holds a value, and no other column, each value written as a text value. | T | LP-2 | none | No requirement is lost; a value never runs as a formula | AD-5 8.2.2, 8.2.6 |\n" +
  "| FUN-065 | The application shall write in each `Verification Method` cell of the converted file the elements of the source cell, split at commas, semicolons, slashes and line breaks, each as the letter Table 7-7 gives for it or, when Table 7-7 does not list it, as written, in their order, without empty elements or repeated letters, separated by `, `. | T | LP-2 | none | Method names in English or Italian are accepted by the validation; decided by the human partner | AD-5 8.2.5 |\n" +
  "| FUN-066 | The application shall refuse to convert a file that meets a condition of Table 7-8, and report each such condition with the data Table 7-8 lists for it. | T | LP-2 | none | A column is never chosen by guess, and nothing is lost silently; decided by the human partner | AD-5 8.2.4 |\n" +
  "| FUN-067 | The application shall show in its page, before a file is converted, that the file is expected as `.xlsx` with the table in its first visible sheet and the column titles in row 1, and the titles of Table 7-6. | T | LP-2 | none | The engineer prepares the file before converting it; decided by the human partner | AD-5 8.1.1 |\n" +
  "| FUN-068 | The application shall provide the converted file for download named after the uploaded file with `-converted` inserted before the extension. | T | LP-2 | none | The engineer recognises the converted file | AD-5 8.1.1 |\n");
rep("| FUN-019 | The application shall show, when a review ends, a table with one row per requirement holding: ID, requirement text, score, status, failed check codes, findings, suggested requirement, declared verification method, suggested verification method, method rationale, verdict source. | T | LP-2 | none | The engineer reads the results in the page | 8.1 |\n",
  "| FUN-019 | The application shall show, when a review ends, a table with one row per requirement holding its ID, status, score, failed check codes and verdict source, from which each row opens the requirement text, the findings, the suggested requirement, the declared verification method, the suggested verification method, the method rationale and, for a NOT EVALUATED requirement, its reason. | T | LP-2 | none | The page is an overview: the engineer works on the results in the reviewed file; decided by the human partner | 8.1, AD-5 8.1.3 |\n" +
  "| FUN-069 | The application shall highlight, in each suggested requirement text shown in its page, the words that are not part of the longest common subsequence of words between that text and the requirement text. | T | LP-2 | none | The engineer sees at once what the suggestion changes; decided by the human partner | AD-5 8.1.3 |\n");
rep("| FUN-028 | The application shall delete every entry of the verdict memory when the engineer uses the clear memory control of the page. | T | LP-2 | none | The engineer can force a full re-evaluation | 8.8.3 |\n",
  "| FUN-028 | The application shall delete every entry of the verdict memory when the engineer uses the clear memory control of the page. | T | LP-2 | none | The engineer can force a full re-evaluation | 8.8.3 |\n" +
  "| FUN-070 | The application shall show, when the verdict memory file cannot be deleted, a message advising to close `data/verdict-memory.json` in any other program and try again. | T | LP-2 | none | On Windows a file open in Excel cannot be deleted | AD-5 8.3 |\n");
rep("| OPS-004 | The application shall provide a clear memory control in its page. | T | LP-2 | none | Decided by the human partner | 8.8.3 |",
  "| OPS-004 | The application shall provide a clear memory control in its page, which asks for confirmation before clearing and is disabled while a review runs. | T | LP-2 | none | Decided by the human partner; clearing costs a full re-evaluation | 8.8.3, AD-5 8.1.2 |");
rep("from which the template generation, the file validation, and the export read them. | R | LP-3 | none | A new column is a small change; decided by the human partner | 8.2 |",
  "from which the template generation, the file validation, the conversion, and the export read them; the titles of Table 7-6 shall be defined in the same module. | R | LP-3 | none | A new column is a small change; decided by the human partner | 8.2, AD-5 8.2.3 |");
s = s.trimEnd() + "\n\n" +
  "#### Table 7-6: Column titles recognised by the conversion\n\n" +
  "| Template column | Titles recognised | Required in the source file |\n" +
  "|-----------------|-------------------|-----------------------------|\n" +
  "| `ID` | `ID`, `Req ID`, `Req. ID`, `Requirement ID`, `Identifier`, `ID requisito`, `Identificativo` | yes |\n" +
  "| `Requirement` | `Requirement`, `Requirement Text`, `Text`, `Description`, `Requisito`, `Testo`, `Testo requisito`, `Testo del requisito`, `Descrizione` | yes |\n" +
  "| `Verification Method` | `Verification Method`, `Verification`, `Method`, `VM`, `Metodo di verifica`, `Metodo`, `Verifica` | no |\n" +
  "| `Traceability` | `Traceability`, `Parent`, `Parent Requirement`, `Parent ID`, `Source`, `Tracciabilità`, `Requisito padre`, `Origine` | no |\n\n" +
  "#### Table 7-7: Verification method names recognised by the conversion\n\n" +
  "Compared without regard to letter case and to leading and trailing spaces, with consecutive spaces counted as one.\n\n" +
  "| Letter | Names recognised |\n" +
  "|--------|------------------|\n" +
  "| `T` | `T`, `Test`, `Testing`, `Prova`, `Collaudo` |\n" +
  "| `A` | `A`, `Analysis`, `Analisi` |\n" +
  "| `R` | `R`, `RoD`, `Review`, `Review of Design`, `Review of Document`, `Review of Doc`, `Review of Documentation`, `Revisione`, `Riesame`, `Revisione del progetto`, `Revisione della documentazione` |\n" +
  "| `I` | `I`, `Inspection`, `Ispezione` |\n\n" +
  "#### Table 7-8: Conditions that stop a conversion\n\n" +
  "| Code | The file is not converted when | Data reported |\n" +
  "|------|--------------------------------|---------------|\n" +
  "| X01 | It is not a readable `.xlsx` file, it has no visible sheet, or its first visible sheet has a row numbered above 1 048 576. Only violation reported. | none |\n" +
  "| X02 | It is larger than 5 MB (5 242 880 bytes). Only violation reported. | none |\n" +
  "| X03 | No title in row 1 matches a title of Table 7-6 for `ID` | the template column, the titles of Table 7-6 for it |\n" +
  "| X04 | No title in row 1 matches a title of Table 7-6 for `Requirement` | the template column, the titles of Table 7-6 for it |\n" +
  "| X05 | Two or more titles in row 1 match the titles of Table 7-6 for the same template column | the template column, each matching title (first 100 characters followed by `…` when longer) and its column letter |\n" +
  "| X06 | None of X03 to X05 applies, and no row below row 1 has a value in a matched column | none |\n";
fs.writeFileSync(path, s);
console.log("ok");
