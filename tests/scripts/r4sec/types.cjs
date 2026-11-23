// Non-string cell kinds across many rows: numbers, dates, booleans, formulas (string/error/number results), hyperlinks on numbers/dates/formulas.
const { std, run } = require("./lib.cjs");
(async () => {
  const N = 20000;
  const { wb, r } = std();
  for (let n = 2; n < N + 2; n++) {
    const k = n % 6;
    if (k === 0) { r.getCell(n, 1).value = n * 1.5; r.getCell(n, 2).value = new Date(Date.UTC(2020, 0, 1)); r.getCell(n, 3).value = true; }
    if (k === 1) { r.getCell(n, 1).value = { formula: "1/0", result: { error: "#DIV/0!" } }; r.getCell(n, 2).value = { formula: "A1", result: "shall" }; r.getCell(n, 3).value = { formula: "B1", result: 7 }; }
    if (k === 2) { r.getCell(n, 1).value = { text: 12345, hyperlink: "http://e/" }; r.getCell(n, 2).value = { text: "t", hyperlink: "http://e/" }; r.getCell(n, 3).value = { formula: "A1", result: "T" }; r.getCell(n,3).value = { text: "T", hyperlink: "http://e/" }; }
    if (k === 3) { r.getCell(n, 1).value = `ID-${n}`; r.getCell(n, 2).value = 1e308; r.getCell(n, 3).value = -0; }
    if (k === 4) { r.getCell(n, 1).value = { richText: [] }; r.getCell(n, 2).value = { richText: [{ text: "a" }, { text: "b" }] }; r.getCell(n, 3).value = { sharedFormula: "C3", result: undefined }; }
    if (k === 5) { r.getCell(n, 1).value = new Date(NaN); r.getCell(n, 2).value = { error: "#N/A" }; r.getCell(n, 3).value = null; }
  }
  r.getCell("C3").value = { formula: "1", result: 1, shareType: "shared", ref: "C3:C3" };
  const ab = await wb.xlsx.writeBuffer().catch((e) => { console.log("write failed", e.message); });
  if (ab) await run(`mixed types N=${N}`, ab);
})();
