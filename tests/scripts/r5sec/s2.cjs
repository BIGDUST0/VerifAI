// Item 2 scenarios. argv: scenario N
const { make, measure, REL } = require("./gen.cjs");
const [sc, N] = [process.argv[2], +process.argv[3]];
const L = 1000000, X = "a".repeat(L);
const si = (t) => `<si><t xml:space="preserve">${t}</t></si>`;
const rich2 = `<si><r><t>${X.slice(0, L / 2)}</t></r><r><t>${X.slice(0, L / 2)}</t></r></si>`;
const cell = (c, n, idx, t = "s") => `<c r="${c}${n}" t="${t}"><v>${idx}</v></c>`;
(async () => {
  let opts;
  const rows = [], links = [];
  const cols = ["A", "B", "C"];
  if (sc === "hl-plain") { // hyperlink whose text is a plain 1 MB shared string, A/B/C
    for (let n = 3; n < N + 3; n++) { rows.push(`<row r="${n}">` + cols.map((c) => cell(c, n, 4)).join("") + "</row>"); for (const c of cols) links.push(`<hyperlink ref="${c}${n}" r:id="rIdH"/>`); }
    opts = { sis: [si(X)], rows: rows.join(""), after: `<hyperlinks>${links.join("")}</hyperlinks>`, rels: REL("rIdH", "http://example.com/") };
  } else if (sc === "hl-rich-difflinks") { // hyperlink per row with a DIFFERENT target (distinct value object) while rich text shared
    const rels = [];
    for (let n = 3; n < N + 3; n++) { rows.push(`<row r="${n}">` + cols.map((c) => cell(c, n, 4)).join("") + "</row>"); for (const c of cols) links.push(`<hyperlink ref="${c}${n}" r:id="rId${c}${n}"/>`); }
    for (let n = 3; n < N + 3; n++) for (const c of cols) rels.push(REL(`rId${c}${n}`, `http://example.com/${c}${n}`));
    opts = { sis: [rich2], rows: rows.join(""), after: `<hyperlinks>${links.join("")}</hyperlinks>`, rels: rels.join("") };
  } else if (sc === "dup-plain") { // two equal-content 1 MB shared strings; row 3 uses #3, rows 4.. use #4
    for (let n = 3; n < N + 3; n++) rows.push(`<row r="${n}">` + cols.map((c) => cell(c, n, n === 3 ? 4 : 5)).join("") + "</row>");
    opts = { sis: [si(X), si(X)], rows: rows.join("") };
  } else if (sc === "dup-rich") { // two equal-content two-run rich shared strings
    for (let n = 3; n < N + 3; n++) rows.push(`<row r="${n}">` + cols.map((c) => cell(c, n, n === 3 ? 4 : 5)).join("") + "</row>");
    opts = { sis: [rich2, rich2], rows: rows.join("") };
  } else if (sc === "idcase") { // A: row 3 "A"x1e6, rows 4.. "a"x1e6 -> same ID key from two strings
    for (let n = 3; n < N + 3; n++) rows.push(`<row r="${n}">` + cell("A", n, n === 3 ? 4 : 5) + "</row>");
    opts = { sis: [si("A".repeat(L)), si(X)], rows: rows.join("") };
  } else if (sc === "formula-s") { // formula cells with t="s" result pointing at a 1 MB shared string
    for (let n = 3; n < N + 3; n++) rows.push(`<row r="${n}">` + cols.map((c) => `<c r="${c}${n}" t="s"><f>X</f><v>4</v></c>`).join("") + "</row>");
    opts = { sis: [si(X)], rows: rows.join("") };
  } else if (sc === "shared-formula") { // shared formula: 1 MB master formula, slaves without results
    const f = "1+".repeat(L / 2) + "1";
    for (let n = 3; n < N + 3; n++) rows.push(`<row r="${n}">` + cols.map((c) => n === 3 ? `<c r="${c}${n}" t="str"><f t="shared" ref="${c}3:${c}${N + 2}" si="${c}">${f}</f><v>x</v></c>` : `<c r="${c}${n}" t="str"><f t="shared" si="${c}"/></c>`).join("") + "</row>");
    opts = { sis: [], rows: rows.join("") };
  } else if (sc === "merge-master") { // B3:B(N+2) merged, master is a 1 MB rich shared string; A/C small
    for (let n = 3; n < N + 3; n++) rows.push(`<row r="${n}">` + (n === 3 ? cell("B", n, 4) : "") + "</row>");
    opts = { sis: [rich2], rows: rows.join(""), after: `<mergeCells count="3"><mergeCell ref="A3:A${N + 2}"/><mergeCell ref="B3:B${N + 2}"/><mergeCell ref="C3:C${N + 2}"/></mergeCells>` };
  }
  await measure(`${sc} N=${N}`, await make(opts));
})().catch((e) => console.log("SCRIPT ERROR", e));
