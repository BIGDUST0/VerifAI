// Rows without cells, styled rows, sparse rows up to 1048576, reversed merges.
const { std, patch, run, ExcelJS } = require("./lib.cjs");
const mode = process.argv[2], N = Number(process.argv[3] || 0);
(async () => {
  const { wb, r } = std(); r.getCell("A2").value = "REQ-1"; r.getCell("B2").value = "x"; r.getCell("C2").value = "T";
  const base = await wb.xlsx.writeBuffer();
  let fn;
  if (mode === "empty") fn = (x) => { let s = ""; for (let n = 3; n < N + 3; n++) s += `<row r="${n}"/>`; return x.replace(/<dimension[^>]*\/>/, "").replace("</sheetData>", s + "</sheetData>"); };
  if (mode === "emptyRepeat") fn = (x) => x.replace(/<dimension[^>]*\/>/, "").replace("</sheetData>", `<row r="1048576"/>`.repeat(N) + "</sheetData>");
  if (mode === "styled") fn = (x) => { let s = ""; for (let n = 3; n < N + 3; n++) s += `<row r="${n}" s="0" customFormat="1" ht="20" customHeight="1"/>`; return x.replace(/<dimension[^>]*\/>/, "").replace("</sheetData>", s + "</sheetData>"); };
  if (mode === "emptycells") fn = (x) => { let s = ""; for (let n = 3; n < N + 3; n++) s += `<row r="${n}"><c r="A${n}" s="0"/><c r="B${n}" s="0"/><c r="C${n}" s="0"/></row>`; return x.replace(/<dimension[^>]*\/>/, "").replace("</sheetData>", s + "</sheetData>"); };
  if (mode === "sparse") fn = (x) => { let s = ""; const step = Math.floor(1048574 / N); for (let i = 1; i <= N; i++) { const n = 2 + i * step; s += `<row r="${n}"/>`; } s += `<row r="1048576"/>`; return x.replace(/<dimension[^>]*\/>/, "").replace("</sheetData>", s + "</sheetData>"); };
  if (mode === "merge") fn = (x) => x.replace(/<dimension[^>]*\/>/, "").replace("</sheetData>", `</sheetData><mergeCells count="1"><mergeCell ref="${process.argv[3]}"/></mergeCells>`);
  const ab = await patch(base, "xl/worksheets/sheet1.xml", fn, "STORE");
  global.gc(); let h0 = process.memoryUsage().heapUsed, t0 = Date.now();
  const w = new ExcelJS.Workbook(); await w.xlsx.load(ab); global.gc();
  console.log(`load only ${Date.now() - t0} ms, retained +${((process.memoryUsage().heapUsed - h0) / 1048576).toFixed(0)} MB, rowCount ${w.getWorksheet("Requirements").rowCount}`);
  await run(`${mode} ${process.argv[3] || ""}`, ab);
})();
