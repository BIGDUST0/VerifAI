// Prototype of a fix: memoize cellText by the shared rich-text object (cell.value for RichText, cell.text for Hyperlink).
const { std, patchFiles, ExcelJS } = require("./lib.cjs");
const { cellText } = require("./build/validate.cjs");
const L = 1000000, N = 5000;
(async () => {
  for (const hl of [false, true]) {
    const { wb, r } = std(); r.getCell("A2").value = "REQ-1"; r.getCell("B2").value = "text"; r.getCell("C2").value = "T";
    const base = await wb.xlsx.writeBuffer();
    const part = "a".repeat(L / 2);
    const rows = [], links = [];
    for (let n = 3; n < N + 3; n++) { rows.push(`<row r="${n}">` + ["A", "B", "C"].map((c) => `<c r="${c}${n}" t="s"><v>IDX</v></c>`).join("") + "</row>"); if (hl) for (const c of "ABC") links.push(`<hyperlink ref="${c}${n}" r:id="rIdH"/>`); }
    const ab = await patchFiles(base, {
      "xl/sharedStrings.xml": (x) => x.replace(/<si><t>text<\/t><\/si>/, `<si><r><t>${part}</t></r><r><t>${part}</t></r></si>`),
      "xl/worksheets/sheet1.xml": (x) => { const m = x.match(/<c r="B2"[^>]*><v>(\d+)<\/v>/); let y = x.replace(/<dimension[^>]*\/>/, "").replace("</sheetData>", rows.join("").replace(/IDX/g, m[1]) + "</sheetData>"); if (hl) y = y.replace("</sheetData>", "</sheetData><hyperlinks>" + links.join("") + "</hyperlinks>"); return y; },
      ...(hl ? { "xl/worksheets/_rels/sheet1.xml.rels": () => `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdH" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="http://example.com/" TargetMode="External"/></Relationships>` } : {}),
    }, "STORE");
    const w = new ExcelJS.Workbook(); await w.xlsx.load(ab); const ws = w.getWorksheet("Requirements");
    const a = ws.findRow(3).findCell(1), b = ws.findRow(9).findCell(2);
    const key = (c) => c.type === ExcelJS.ValueType.RichText ? c.value : (c.type === ExcelJS.ValueType.Hyperlink && typeof c.text === "object" && c.text !== null ? c.text : null);
    console.log(`hl=${hl}: type ${a.type}, shared key object across cells: ${key(a) !== null && key(a) === key(b)}`);
    const memo = new WeakMap(); const t0 = Date.now(); let s = 0;
    for (let n = 2; n <= ws.rowCount; n++) { const row = ws.findRow(n); if (!row) continue; for (let k = 1; k <= 3; k++) { const c = row.findCell(k); if (!c) continue; const o = key(c); let t; if (o) { t = memo.get(o); if (t === undefined) { t = cellText(c); memo.set(o, t); } } else t = cellText(c); s += t.length; } }
    console.log(`  memoized-by-object loop over ${3 * N} cells: ${Date.now() - t0} ms`);
  }
})();
