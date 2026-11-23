const ExcelJS = require("exceljs"); const mod = require(process.argv[2]);
function std() { const wb = new ExcelJS.Workbook(); const r = wb.addWorksheet("Requirements");
  r.getCell("A1").value = "ID"; r.getCell("B1").value = "Requirement"; r.getCell("C1").value = "Verification Method";
  const m = wb.addWorksheet("_meta"); m.getCell("A1").value = "template_version"; m.getCell("B1").value = 1;
  ["REQ-1", "The system shall start.", "T"].forEach((v, i) => { r.getCell(2, i + 1).value = v; }); return { wb, r }; }
(async () => { const L = "a".repeat(1000000);
  for (const col of [1, 3]) { const { wb, r } = std();
    for (let n = 3; n <= 5002; n++) { r.getCell(n,1).value = col === 1 ? L : `REQ-${n}`; r.getCell(n,2).value = "The system shall start."; r.getCell(n,3).value = col === 3 ? L : "T"; }
    let t0 = performance.now(); const bytes = await wb.xlsx.writeBuffer(); const tb = performance.now() - t0;
    t0 = performance.now(); const res = await mod.validateUpload(bytes); const el = performance.now() - t0;
    console.log(`col ${col} | build ${tb.toFixed(0)} ms | ${bytes.byteLength} B | validate ${el.toFixed(0)} ms | errors ${res.errors.length} | first ${JSON.stringify({...res.errors[0], id: res.errors[0].id?.length, duplicateOfId: res.errors[0].duplicateOfId?.length})} | last ${JSON.stringify(res.errors.at(-1))}`); } })();
