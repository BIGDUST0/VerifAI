// Formula cells whose cached string results repeat a long text (each copy is in the XML; STORE).
const { std, patch, run } = require("./lib.cjs");
(async () => {
  const L = 400, N = 3500;
  const { wb, r } = std(); r.getCell("A2").value = "REQ-1"; r.getCell("B2").value = "x"; r.getCell("C2").value = "T";
  const base = await wb.xlsx.writeBuffer();
  const long = "a".repeat(L); const a = [];
  for (let n = 3; n < N + 3; n++) a.push(`<row r="${n}">` + ["A", "B", "C"].map((c) => `<c r="${c}${n}" t="str"><f>X</f><v>${long}</v></c>`).join("") + "</row>");
  const ab = await patch(base, "xl/worksheets/sheet1.xml", (x) => x.replace(/<dimension[^>]*\/>/, "").replace("</sheetData>", a.join("") + "</sheetData>"), "STORE");
  await run(`formula str results L=${L} N=${N} ABC`, ab);
})();
