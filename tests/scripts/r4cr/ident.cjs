const ExcelJS = require("exceljs");
(async () => {
  const wb = new ExcelJS.Workbook(); const r = wb.addWorksheet("S");
  const rt = { richText: [{ text: "ab" }, { text: "cd" }] };
  r.getCell("A1").value = rt; r.getCell("A2").value = rt;
  r.getCell("A3").value = { text: rt, hyperlink: "http://x" }; r.getCell("A4").value = { text: rt, hyperlink: "http://x" };
  const b = await wb.xlsx.writeBuffer(); const w2 = new ExcelJS.Workbook(); await w2.xlsx.load(b);
  const s = w2.getWorksheet("S");
  console.log("A1/A2 same value obj", s.getCell("A1").value === s.getCell("A2").value, "text same str obj?", s.getCell("A1").text === s.getCell("A2").text);
  console.log("A3 type", s.getCell("A3").type, "text", JSON.stringify(s.getCell("A3").text));
})();
