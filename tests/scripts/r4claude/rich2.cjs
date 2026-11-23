const ExcelJS = require("exceljs"); const JSZip = require("jszip");
const { validateUpload } = require("./build/validate.cjs");
function std() { const wb = new ExcelJS.Workbook(); const r = wb.addWorksheet("Requirements");
  r.getCell("A1").value = "ID"; r.getCell("B1").value = "Requirement"; r.getCell("C1").value = "Verification Method";
  const m = wb.addWorksheet("_meta"); m.getCell("A1").value = "template_version"; m.getCell("B1").value = 1;
  ["REQ-1", "The system shall start.", "T"].forEach((v, i) => { r.getCell(2, i + 1).value = v; }); return { wb, r }; }
async function run(label, bytes) { const t0 = performance.now(); const res = await validateUpload(bytes);
  console.log(`${label} | ${bytes.byteLength} B | validate ${(performance.now() - t0).toFixed(0)} ms | ${res.ok ? "ok " + res.requirements.length : "errors " + res.errors.length + " first " + res.errors[0].code}`); }
(async () => {
  const L = "a".repeat(1000000);
  if (0) // (1) exceljs API: same rich-text object in B for rows 3..500
  { const { wb, r } = std(); const rt = { richText: [{ text: L }] };
    for (let n = 3; n <= 500; n++) { r.getCell(n, 1).value = `REQ-${n}`; r.getCell(n, 2).value = rt; r.getCell(n, 3).value = "T"; }
    const bytes = await wb.xlsx.writeBuffer(); const z = await JSZip.loadAsync(bytes);
    const ss = z.file("xl/sharedStrings.xml") ? await z.file("xl/sharedStrings.xml").async("string") : "";
    console.log("api: <si> count", (ss.match(/<si>/g) || []).length, "| sheet has inlineStr:", (await z.file("xl/worksheets/sheet1.xml").async("string")).includes("inlineStr"));
    await run("rich text via API, B rows 3..500", bytes); }
  // (2) hand-made: one rich-text <si>, referenced by B in rows 3..500 (STORE)
  { const { wb } = std(); const z = await JSZip.loadAsync(await wb.xlsx.writeBuffer());
    let ss = await z.file("xl/sharedStrings.xml").async("string"); const idx = (ss.match(/<si>/g) || []).length;
    ss = ss.replace("</sst>", `<si><r><t>${L}</t></r><r><rPr><b/></rPr><t>b</t></r></si></sst>`).replace(/uniqueCount="\d+"/, `uniqueCount="${idx + 1}"`); z.file("xl/sharedStrings.xml", ss);
    const f = "xl/worksheets/sheet1.xml"; let x = (await z.file(f).async("string")).replace(/<dimension[^>]*\/>/, ""); let rows = "";
    for (let n = 3; n <= 500; n++) rows += `<row r="${n}"><c r="A${n}" t="inlineStr"><is><t>REQ-${n}</t></is></c><c r="B${n}" t="s"><v>${idx}</v></c><c r="C${n}" t="inlineStr"><is><t>T</t></is></c></row>`;
    z.file(f, x.replace("</sheetData>", rows + "</sheetData>"));
    await run("rich-text <si> by hand, B rows 3..500", await z.generateAsync({ type: "arraybuffer", compression: "STORE" }));
    // same, 5000 rows referencing it in B (V11 too)
    let rows2 = ""; for (let n = 3; n <= 5002; n++) rows2 += `<row r="${n}"><c r="B${n}" t="s"><v>${idx}</v></c></row>`;
    z.file(f, x.replace("</sheetData>", rows2 + "</sheetData>"));
    await run("rich-text <si> by hand, B only rows 3..5002", await z.generateAsync({ type: "arraybuffer", compression: "STORE" })); }
})();
