// dup-plain with DEFLATE (ordinary xlsx compression): load vs validateUpload. argv: N
const { std, patchFiles } = require("./lib.cjs");
const { validateUpload } = require("./build/validate.cjs");
const ExcelJS = require("D:/VSCode/Projects/AI Agents/node_modules/exceljs");
const N = +process.argv[2]; const X = "a".repeat(1000000);
(async () => {
  const { wb } = std(); const base = await wb.xlsx.writeBuffer();
  const rows = [];
  for (let n = 3; n < N + 3; n++) rows.push(`<row r="${n}">` + ["A", "B", "C"].map((c) => `<c r="${c}${n}" t="s"><v>${n > 3 ? 5 : 4}</v></c>`).join("") + "</row>");
  const ab = await patchFiles(base, {
    "xl/sharedStrings.xml": (x) => x.replace("</sst>", `<si><t>${X}</t></si><si><t>${X}</t></si></sst>`),
    "xl/worksheets/sheet1.xml": (x) => x.replace(/<dimension[^>]*\/>/, "").replace("</sheetData>", rows.join("") + "</sheetData>"),
  }, "DEFLATE");
  const t0 = Date.now(); await new ExcelJS.Workbook().xlsx.load(ab); const tl = Date.now() - t0;
  const t1 = Date.now(); const r = await validateUpload(ab); const tv = Date.now() - t1;
  console.log(`DEFLATE dup N=${N} bytes=${ab.byteLength} load-alone=${tl} ms validateUpload=${tv} ms errors=${r.errors.length}`);
})();
