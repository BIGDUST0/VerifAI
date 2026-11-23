// Work not counted by V12: rich text with many empty runs (counted length 0), hyperlinks, empty rows, header.
const { make, measure, REL } = require("./gen.cjs");
const rowsOf = (N, cols, idx) => { const r = []; for (let n = 3; n < N + 3; n++) r.push(`<row r="${n}">` + [...cols].map((c) => `<c r="${c}${n}" t="s"><v>${idx(n)}</v></c>`).join("") + "</row>"); return r.join(""); };
const which = process.argv[2];
(async () => {
  process.env.COMP = "DEFLATE";
  const emptyRuns = (k) => "<si>" + "<r><t></t></r>".repeat(k) + "</si>";
  if (which === "a") await measure("one si, 300000 empty runs, ABC x100000 rows", await make({ sis: [emptyRuns(300000)], rows: rowsOf(100000, "ABC", () => 4) }));
  if (which === "b") await measure("100 distinct si x 30000 empty runs, B x100 rows each once", await make({ sis: Array.from({ length: 100 }, () => emptyRuns(30000)), rows: rowsOf(100, "B", (n) => 4 + n - 3) }));
  if (which === "c") { const links = []; for (let n = 3; n < 3 + 50000; n++) for (const c of "ABC") links.push(`<hyperlink ref="${c}${n}" r:id="rIdH"/>`);
    await measure("one si 300000 empty runs, hyperlinked ABC x50000", await make({ sis: [emptyRuns(300000)], rows: rowsOf(50000, "ABC", () => 4), after: `<hyperlinks>${links.join("")}</hyperlinks>`, rels: REL("rIdH", "http://e/") })); }
  if (which === "d") await measure("1048575 rows, ABC = empty shared string", await make({ sis: ["<si><t></t></si>"], rows: rowsOf(1048574, "ABC", () => 4) }));
  if (which === "e") { const r = []; for (let n = 3; n <= 1048576; n++) r.push(`<row r="${n}" ht="30" customHeight="1"/>`);
    await measure("1048574 rows without cells", await make({ rows: r.join("") })); }
  if (which === "f") { process.env.COMP = "DEFLATE"; await measure("header B1 = 1000000 empty runs", await make({ sis: [emptyRuns(1000000)], rows: "", after: "" , pre: true })); }
})();
