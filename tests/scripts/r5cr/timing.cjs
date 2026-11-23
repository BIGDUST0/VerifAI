const ExcelJS = require("exceljs");
const { validateUpload } = require("./build/validate.cjs");
(async () => {
  const wb = new ExcelJS.Workbook();
  const r = wb.addWorksheet("Requirements");
  r.getCell("A1").value = "ID"; r.getCell("B1").value = "Requirement"; r.getCell("C1").value = "Verification Method";
  const m = wb.addWorksheet("_meta"); m.getCell("A1").value = "template_version"; m.getCell("B1").value = 1;
  const half = " ".repeat(250000) + "a".repeat(250000);
  const rich = { richText: [{ text: half }, { text: half }] };
  const link = { text: rich, hyperlink: "http://example.com" };
  for (let n = 2; n <= 5001; n++) {
    r.getCell(n, 1).value = n % 2 ? rich : link;
    r.getCell(n, 2).value = n % 2 ? link : rich;
    r.getCell(n, 3).value = n % 3 ? rich : link;
  }
  const bytes = await wb.xlsx.writeBuffer();
  console.log("bytes", bytes.byteLength);
  const t = performance.now();
  const res = await validateUpload(bytes);
  console.log("elapsed", Math.round(performance.now() - t), res.ok, res.errors && res.errors.length, JSON.stringify(res.errors && res.errors[res.errors.length - 1]));
})();
