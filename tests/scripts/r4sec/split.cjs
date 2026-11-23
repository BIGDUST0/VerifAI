// Split time/memory between xlsx.load and validate.ts's own row loop for the empty-row file.
const { std, patch, ExcelJS } = require("./lib.cjs");
(async () => {
  const { wb, r } = std(); r.getCell("A2").value = "REQ-1"; r.getCell("B2").value = "text"; r.getCell("C2").value = "T";
  const base = await wb.xlsx.writeBuffer();
  const N = 1048000;
  const ab = await patch(base, "xl/worksheets/sheet1.xml", (x) => { const a = []; for (let n = 3; n < N + 3; n++) a.push(`<row r="${n}"/>`); return x.replace(/<dimension[^>]*\/>/, "").replace("</sheetData>", a.join("") + "</sheetData>"); }, "DEFLATE");
  global.gc(); const h0 = process.memoryUsage().heapUsed; let t0 = Date.now();
  const w = new ExcelJS.Workbook(); await w.xlsx.load(ab); const ws = w.getWorksheet("Requirements");
  global.gc(); const h1 = process.memoryUsage().heapUsed;
  console.log(`load: ${Date.now() - t0} ms, retained +${((h1 - h0) / 1048576).toFixed(0)} MB, rowCount ${ws.rowCount}`);
  t0 = Date.now(); let c = 0;
  for (let row = 2; row <= ws.rowCount; row++) { const cr = ws.findRow(row); if (!cr) continue; for (let k = 1; k <= 3; k++) if (cr.findCell(k)) c++; }
  global.gc(); console.log(`loop findRow+findCell: ${Date.now() - t0} ms, retained +${((process.memoryUsage().heapUsed - h1) / 1048576).toFixed(1)} MB, cells ${c}`);
})();
