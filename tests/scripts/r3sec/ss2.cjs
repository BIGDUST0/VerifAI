// Same input as ss.cjs; time exceljs load alone, then validateUpload, then a 5 MB-sized file.
const { std, patchFiles, run, ExcelJS } = require("./lib.cjs");
const L = Number(process.argv[2]), N = Number(process.argv[3]), cols = process.argv[4] || "B";
(async () => {
  const { wb, r } = std(); r.getCell("A2").value = "REQ-1"; r.getCell("B2").value = "text";
  const base = await wb.xlsx.writeBuffer();
  const long = "a".repeat(L);
  let rows = "";
  for (let n = 2; n < N + 2; n++) rows += `<row r="${n}">` + [...cols].map((c) => `<c r="${c}${n}" t="s"><v>4</v></c>`).join("") + `</row>`;
  const ab = await patchFiles(base, {
    "xl/sharedStrings.xml": (x) => x.replace("<t>text</t>", `<t>${long}</t>`),
    "xl/worksheets/sheet1.xml": (x) => x.replace(/<dimension[^>]*\/>/, "").replace(/<row r="2".*?<\/row>/, rows),
  }, "STORE");
  let t0 = Date.now(); const w = new ExcelJS.Workbook(); await w.xlsx.load(ab);
  console.log(`exceljs load only: ${Date.now() - t0} ms, size ${ab.byteLength} B (limit 5242880)`);
  await run(`L=${L} N=${N} cols=${cols}`, ab);
})();
