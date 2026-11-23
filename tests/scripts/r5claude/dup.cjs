const ExcelJS = require("exceljs");
const { validateUpload } = require("../r4claude/build/validate.cjs");
function std() { const wb = new ExcelJS.Workbook(); const r = wb.addWorksheet("Requirements");
  r.getCell("A1").value = "ID"; r.getCell("B1").value = "Requirement"; r.getCell("C1").value = "Verification Method";
  const m = wb.addWorksheet("_meta"); m.getCell("A1").value = "template_version"; m.getCell("B1").value = 1;
  ["REQ-1", "The system shall start.", "T"].forEach((v, i) => { r.getCell(2, i + 1).value = v; }); return { wb, r }; }
(async () => {
  const half = "a".repeat(500000), rich = { richText: [{ text: half }, { text: half }] };
  for (const variant of ["control: rich in row 3 too", "plain copy in B3, rich in rows 4..5003"]) {
    const { wb, r } = std();
    if (variant.startsWith("plain")) r.getCell("B3").value = "a".repeat(1000000); else for (let c = 1; c <= 3; c++) r.getCell(3, c).value = rich;
    for (let n = 4; n <= 5003; n++) for (let c = 1; c <= 3; c++) r.getCell(n, c).value = rich;
    const bytes = await wb.xlsx.writeBuffer(); const t0 = performance.now(); const res = await validateUpload(bytes);
    console.log(`${variant} | ${bytes.byteLength} B | validate ${(performance.now() - t0).toFixed(0)} ms | errors ${res.errors.length}`);
  }
})();
