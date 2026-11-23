// Item 3: edge inputs that might make validateUpload throw/reject. Each case prints the result or THREW.
const { make, REL, run } = require("./gen.cjs");
const { std, patchFiles } = require("./lib.cjs");
const hl = (refs) => ({ after: `<hyperlinks>${refs.map((r) => `<hyperlink ref="${r}" r:id="rIdH"/>`).join("")}</hyperlinks>`, rels: REL("rIdH", "http://example.com/") });
const dateStyles = (x) => x.replace(/<cellXfs count="(\d+)">/, (m, c) => `<cellXfs count="${+c + 1}"><xf numFmtId="14" fontId="0" fillId="0" borderId="0" applyNumberFormat="1"/>`).replace(/<cellXfs count="\d+"><xf numFmtId="14"[^>]*\/>([\s\S]*?)<\/cellXfs>/, (m, rest) => m.replace(/<\/cellXfs>$/, "</cellXfs>"));
const cases = {
  emptySi: { sis: ["<si></si>"], rows: `<row r="3"><c r="A3" t="s"><v>4</v></c><c r="B3" t="s"><v>4</v></c><c r="C3" t="s"><v>4</v></c></row>` },
  emptySiHl: { sis: ["<si></si>"], rows: `<row r="3"><c r="A3" t="s"><v>4</v></c></row>`, ...hl(["A3"]) },
  phoneticOnly: { sis: ["<si><rPh sb=\"0\" eb=\"1\"><t>x</t></rPh></si>"], rows: `<row r="3"><c r="B3" t="s"><v>4</v></c></row>` },
  runNoT: { sis: ["<si><r></r></si>"], rows: `<row r="3"><c r="B3" t="s"><v>4</v></c></row>`, ...hl(["B3"]) },
  richThenT: { sis: ["<si><r><t>a</t></r><t>b</t></si>"], rows: `<row r="3"><c r="B3" t="s"><v>4</v></c></row>` },
  errInlineRich: { rows: `<row r="3"><c r="A3" t="e"><is><r><t>x</t></r></is></c><c r="B3" t="e"><v>#N/A</v></c></row>`, ...hl(["A3", "B3"]) },
  boolHl: { rows: `<row r="3"><c r="A3" t="b"><v>1</v></c><c r="B3" t="b"><v>0</v></c></row>`, ...hl(["A3", "B3"]) },
  numHl: { rows: `<row r="3"><c r="A3"><v>abc</v></c><c r="B3"><v>1e400</v></c></row>`, ...hl(["A3", "B3"]) },
  emptyHl: { rows: `<row r="3"><c r="A3"/><c r="B3" s="0"/></row>`, ...hl(["A3", "B3", "C3"]) },
  protoAddr: { rows: `<row r="3"><c r="__proto__" t="inlineStr"><is><t>x</t></is></c></row>`, ...hl(["__proto__"]) },
  ctorAddr: { rows: `<row r="3"><c r="constructor" t="inlineStr"><is><t>x</t></is></c><c r="toString" t="inlineStr"><is><t>y</t></is></c></row>` },
  ctorAddrA1: { rows: `<row r="3"><c r="A3" t="inlineStr"><is><t>x</t></is></c></row>`, after: `<hyperlinks><hyperlink ref="constructor" r:id="rIdH"/><hyperlink ref="hasOwnProperty" r:id="rIdH"/></hyperlinks>`, rels: REL("rIdH", "http://e/") },
  formulaErrHl: { rows: `<row r="3"><c r="A3" t="e"><f>X</f><v>#REF!</v></c><c r="B3" t="str"><f>X</f><v>text</v></c><c r="C3" t="b"><f>X</f><v>0</v></c></row>`, ...hl(["A3", "B3", "C3"]) },
  formulaNoV: { rows: `<row r="3"><c r="A3"><f>X</f></c><c r="B3" t="str"><f t="shared" si="9"/></c></row>` },
  inlineRichArrTextProp: { rows: `<row r="3"><c r="B3" t="inlineStr"><is><r><t>a</t></r><t>b</t></is></c></row>`, ...hl(["B3"]) },
  cellOtherRow: { rows: `<row r="3"><c r="B9" t="inlineStr"><is><t>x</t></is></c></row>` },
  hugeCol: { rows: `<row r="3"><c r="XFD3" t="inlineStr"><is><t>x</t></is></c><c r="A3" t="inlineStr"><is><t>REQ</t></is></c></row>` },
  negRow: { rows: `<row r="-5"><c r="A3" t="inlineStr"><is><t>x</t></is></c></row>` },
  noSst: "noSst",
  dateStr: "dateStr",
  mergeOverMeta: "mergeOverMeta",
  headerMerge: { rows: "", after: `<mergeCells count="1"><mergeCell ref="A1:C1"/></mergeCells>` },
  headerHl: { rows: "", ...hl(["A1", "B1", "C1"]) },
};
(async () => {
  for (const [name, c] of Object.entries(cases)) {
    let ab;
    try {
      if (c === "noSst") { // cells with t="s" but no sharedStrings part
        const { wb } = std(); const base = await wb.xlsx.writeBuffer();
        const JSZip = require("D:/VSCode/Projects/AI Agents/node_modules/jszip"); const z = await JSZip.loadAsync(base);
        const s = await z.file("xl/worksheets/sheet1.xml").async("string");
        z.file("xl/worksheets/sheet1.xml", s.replace("</sheetData>", `<row r="3"><c r="A3" t="s"><v>7</v></c></row></sheetData>`));
        z.remove("xl/sharedStrings.xml");
        ab = await z.generateAsync({ type: "arraybuffer" });
      } else if (c === "dateStr") { // date-formatted cells with string/bool/error formula results and odd numbers
        ab = await make({ rows: `<row r="3"><c r="A3" s="9" t="str"><f>X</f><v>abc</v></c><c r="B3" s="9"><v>1e300</v></c><c r="C3" s="9" t="e"><f>X</f><v>#N/A</v></c></row>`,
          styles: (x) => x.replace(/<cellXfs count="(\d+)">([\s\S]*?)<\/cellXfs>/, (m, n, inner) => { const xs = inner.match(/<xf [^>]*?(\/>|>[\s\S]*?<\/xf>)/g); while (xs.length < 10) xs.push('<xf numFmtId="14" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>'); return `<cellXfs count="${xs.length}">${xs.join("")}</cellXfs>`; }) });
      } else if (c === "mergeOverMeta") { // _meta B1 is a merge slave
        const { wb } = std(); const base = await wb.xlsx.writeBuffer();
        ab = await patchFiles(base, { "xl/worksheets/sheet2.xml": (x) => x.replace("</sheetData>", "</sheetData><mergeCells count=\"1\"><mergeCell ref=\"A1:B1\"/></mergeCells>") });
      } else ab = await make(c);
    } catch (e) { console.log(name, "BUILD ERROR", e.message); continue; }
    await run(name, ab);
  }
})();
