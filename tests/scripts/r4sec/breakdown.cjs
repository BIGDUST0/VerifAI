// Where does the time go for a 2-run rich-text shared string? exceljs cell.text (join) vs Map lookups in validate.ts.
const { std, patchFiles, ExcelJS } = require("./lib.cjs");
const { cellText } = require("./build/validate.cjs");
const L = 1000000, N = 3000;
(async () => {
  const { wb, r } = std(); r.getCell("A2").value = "REQ-1"; r.getCell("B2").value = "text"; r.getCell("C2").value = "T";
  const base = await wb.xlsx.writeBuffer();
  const part = "a".repeat(L / 2);
  const si = `<si><r><t>${part}</t></r><r><t>${part}</t></r></si>`;
  const rows = []; for (let n = 3; n < N + 3; n++) rows.push(`<row r="${n}"><c r="A${n}" t="s"><v>IDX</v></c><c r="B${n}" t="s"><v>IDX</v></c><c r="C${n}" t="s"><v>IDX</v></c></row>`);
  const ab = await patchFiles(base, {
    "xl/sharedStrings.xml": (x) => x.replace(/<si><t>text<\/t><\/si>/, si),
    "xl/worksheets/sheet1.xml": (x) => { const m = x.match(/<c r="B2"[^>]*><v>(\d+)<\/v>/); return x.replace(/<dimension[^>]*\/>/, "").replace("</sheetData>", rows.join("").replace(/IDX/g, m[1]) + "</sheetData>"); },
  }, "STORE");
  const w = new ExcelJS.Workbook(); await w.xlsx.load(ab); const ws = w.getWorksheet("Requirements");
  const c1 = ws.findRow(3).findCell(1), c2 = ws.findRow(4).findCell(1);
  console.log("same value object across cells:", c1.value === c2.value, "type", c1.type, "same text string:", c1.text === c2.text && Object.is(c1.text, c2.text));
  let t0 = Date.now(); let s = 0;
  for (let n = 3; n < N + 3; n++) { const row = ws.findRow(n); for (let k = 1; k <= 3; k++) s += cellText(row.findCell(k)).length; }
  console.log(`cellText only (exceljs RichTextValue.toString join): ${Date.now() - t0} ms for ${3 * N} cells`);
  const m = new Map(); t0 = Date.now();
  for (let n = 3; n < N + 3; n++) { const row = ws.findRow(n); for (let k = 1; k <= 3; k++) { const t = cellText(row.findCell(k)); if (m.get(t) === undefined) m.set(t, t.trim()); } }
  console.log(`cellText + Map.get (validate.ts cacheByText): ${Date.now() - t0} ms`);
})();
