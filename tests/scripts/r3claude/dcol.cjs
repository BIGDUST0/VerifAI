const ExcelJS = require("exceljs"); const JSZip = require("jszip");
const { validateUpload } = require("./build/validate.cjs");
(async () => {
  const wb = new ExcelJS.Workbook(); const r = wb.addWorksheet("Requirements");
  r.getCell("A1").value = "ID"; r.getCell("B1").value = "Requirement"; r.getCell("C1").value = "Verification Method";
  const m = wb.addWorksheet("_meta"); m.getCell("A1").value = "template_version"; m.getCell("B1").value = 1;
  ["REQ-1", "The system shall start.", "T"].forEach((v, i) => { r.getCell(2, i + 1).value = v; });
  const z = await JSZip.loadAsync(await wb.xlsx.writeBuffer()); const f = "xl/worksheets/sheet1.xml";
  z.file(f, (await z.file(f).async("string")).replace(/<dimension[^>]*\/>/, "").replace("</sheetData>", `</sheetData><mergeCells count="1"><mergeCell ref="D3:D1048576"/></mergeCells>`));
  const ab = await z.generateAsync({ type: "arraybuffer", compression: "DEFLATE" });
  global.gc(); let h0 = process.memoryUsage().heapUsed, t0 = performance.now();
  const w2 = new ExcelJS.Workbook(); await w2.xlsx.load(ab);
  console.log(`load only | ${ab.byteLength} B | ${(performance.now() - t0).toFixed(0)} ms | heap +${((process.memoryUsage().heapUsed - h0) / 1048576).toFixed(0)} MB`);
  const sh = w2.getWorksheet("Requirements"); global.gc(); h0 = process.memoryUsage().heapUsed; t0 = performance.now();
  for (let n = 2; n <= sh.rowCount; n++) { const row = sh.findRow(n); if (!row) continue; [1, 2, 3].forEach(c => row.findCell(c)); }
  console.log(`loop with findCell | ${(performance.now() - t0).toFixed(0)} ms | heap +${((process.memoryUsage().heapUsed - h0) / 1048576).toFixed(0)} MB`);
  global.gc(); h0 = process.memoryUsage().heapUsed; t0 = performance.now();
  for (let n = 2; n <= sh.rowCount; n++) { const row = sh.findRow(n); if (!row) continue; [1, 2, 3].forEach(c => row.getCell(c)); }
  console.log(`loop with getCell (as prescribed) | ${(performance.now() - t0).toFixed(0)} ms | heap +${((process.memoryUsage().heapUsed - h0) / 1048576).toFixed(0)} MB`);
  delete require.cache; global.gc(); h0 = process.memoryUsage().heapUsed; t0 = performance.now();
  const res = await validateUpload(ab);
  console.log(`validateUpload total | ${(performance.now() - t0).toFixed(0)} ms | heap +${((process.memoryUsage().heapUsed - h0) / 1048576).toFixed(0)} MB | ok=${res.ok}`);
})();
