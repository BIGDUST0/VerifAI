const ExcelJS = require("exceljs"); const JSZip = require("jszip");
const { validateUpload } = require("./build/validate-memo.cjs");
async function base() {
  const wb = new ExcelJS.Workbook(); const r = wb.addWorksheet("Requirements");
  r.getCell("A1").value = "ID"; r.getCell("B1").value = "Requirement"; r.getCell("C1").value = "Verification Method";
  const m = wb.addWorksheet("_meta"); m.getCell("A1").value = "template_version"; m.getCell("B1").value = 1;
  ["REQ-1", "The system shall start.", "T"].forEach((v, i) => { r.getCell(2, i + 1).value = v; });
  return JSZip.loadAsync(await wb.xlsx.writeBuffer());
}
async function run(label, ab) {
  global.gc(); const h0 = process.memoryUsage().heapUsed, t0 = performance.now();
  const r = await validateUpload(ab);
  console.log(`${label} | ${ab.byteLength} B | ${(performance.now() - t0).toFixed(0)} ms | heap +${((process.memoryUsage().heapUsed - h0) / 1048576).toFixed(0)} MB | ${r.ok ? "ok " + r.requirements.length : "errors " + r.errors.length + " " + r.errors[0].code}`);
}
(async () => {
  const mode = process.argv[2], n = Number(process.argv[3]);
  const z = await base(); const f = "xl/worksheets/sheet1.xml"; let x = await z.file(f).async("string");
  x = x.replace(/<dimension[^>]*\/>/, "");
  if (mode === "empty") {
    let rows = ""; for (let i = 3; i < 3 + n; i++) rows += `<row r="${i}"/>`;
    z.file(f, x.replace("</sheetData>", rows + "</sheetData>"));
    await run(`${n} empty <row/>`, await z.generateAsync({ type: "arraybuffer", compression: "DEFLATE" }));
  } else {
    // add one 1,000,000-char shared string, referenced in column B by n rows (STORE, no compression)
    const s = "xl/sharedStrings.xml"; let ss = await z.file(s).async("string");
    const idx = (ss.match(/<si>/g) || []).length;
    ss = ss.replace("</sst>", `<si><t>${(process.argv[5]===" "?" ":"a").repeat(1000000)}</t></si></sst>`).replace(/count="\d+"/, `count="${idx + 1 + n}"`).replace(/uniqueCount="\d+"/, `uniqueCount="${idx + 1}"`);
    z.file(s, ss);
    let rows = ""; for (let i = 3; i < 3 + n; i++) rows += `<row r="${i}"><c r="${process.argv[4]||"B"}${i}" t="s"><v>${idx}</v></c></row>`;
    z.file(f, x.replace("</sheetData>", rows + "</sheetData>"));
    await run(`1M-char shared string in B, ${n} rows`, await z.generateAsync({ type: "arraybuffer", compression: "STORE" }));
  }
})();
