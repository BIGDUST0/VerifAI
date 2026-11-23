// Memory created by validate.ts's own row.getCell on rows that have no cells.
const { std, patch, ExcelJS, run } = require("./lib.cjs");
const N = Number(process.argv[2]), comp = process.argv[3] || "STORE";
(async () => {
  const { wb, r } = std(); r.getCell("A2").value = "REQ-1"; r.getCell("B2").value = "x"; r.getCell("C2").value = "T";
  const base = await wb.xlsx.writeBuffer();
  const ab = await patch(base, "xl/worksheets/sheet1.xml", (x) => { let s = ""; for (let n = 3; n < N + 3; n++) s += `<row r="${n}"/>`; return x.replace(/<dimension[^>]*\/>/, "").replace("</sheetData>", s + "</sheetData>"); }, comp);
  console.log(`file ${ab.byteLength} B, ${comp}`);
  for (const how of ["findCell", "getCell"]) {
    const w = new ExcelJS.Workbook(); await w.xlsx.load(ab); const ws = w.getWorksheet("Requirements");
    global.gc(); const h0 = process.memoryUsage().heapUsed; const t0 = Date.now();
    for (let row = 2; row <= ws.rowCount; row++) { const cr = ws.findRow(row); if (!cr) continue; for (let c = 1; c <= 3; c++) cr[how](c); }
    global.gc(); console.log(`  loop with ${how}: ${Date.now() - t0} ms, retained +${((process.memoryUsage().heapUsed - h0) / 1048576).toFixed(0)} MB (workbook alive)`);
  }
  await run("validateUpload", ab);
})();
