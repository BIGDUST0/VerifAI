const ExcelJS = require("exceljs");
const mod = require(process.argv[2]);
function std() {
  const wb = new ExcelJS.Workbook(); const r = wb.addWorksheet("Requirements");
  r.getCell("A1").value = "ID"; r.getCell("B1").value = "Requirement"; r.getCell("C1").value = "Verification Method";
  const m = wb.addWorksheet("_meta"); m.getCell("A1").value = "template_version"; m.getCell("B1").value = 1;
  ["REQ-1", "The system shall start.", "T"].forEach((v, i) => { r.getCell(2, i + 1).value = v; });
  return { wb, r };
}
async function timed(label, build, check) {
  let t0 = performance.now(); const bytes = await build(); const tb = performance.now() - t0;
  t0 = performance.now(); const res = await mod.validateUpload(bytes); const el = performance.now() - t0;
  console.log(`${label} | build ${tb.toFixed(0)} ms | ${bytes.byteLength} B | validate ${el.toFixed(0)} ms | ${check(res)}`);
}
(async () => {
  const L = "a".repeat(1000000), W = " ".repeat(1000000);
  // spy: Row.prototype.getCell during validateUpload (rows 2, 4, merge A3:C3, rows 5..20 with height only)
  { const { wb, r } = std(); ["REQ-2","The system shall stop.","T"].forEach((v,i)=>{ r.getCell(4,i+1).value=v; }); r.mergeCells("A3:C3");
    for (let n = 5; n <= 20; n++) r.getRow(n).height = 30;
    const bytes = await wb.xlsx.writeBuffer();
    const proto = Object.getPrototypeOf(new ExcelJS.Workbook().addWorksheet("x").getRow(1));
    const orig = proto.getCell; let calls = 0; proto.getCell = function (...a) { calls++; return orig.apply(this, a); };
    const loadOnly = new ExcelJS.Workbook(); await loadOnly.xlsx.load(bytes); const loadCalls = calls; calls = 0;
    const res = await mod.validateUpload(bytes); proto.getCell = orig;
    console.log(`spy | Row.getCell calls during load ${loadCalls}, during validateUpload ${calls} | ${JSON.stringify(res).slice(0,120)}`); }
  await timed("long A rows 3..500", async () => { const { wb, r } = std(); for (let n = 3; n <= 500; n++) { r.getCell(n,1).value = L; r.getCell(n,2).value = "The system shall start."; r.getCell(n,3).value = "T"; } return wb.xlsx.writeBuffer(); },
    (res) => `errors ${res.errors?.length} first ${JSON.stringify(res.errors?.[0]).slice(0,60)} allV07 ${res.errors?.every((e,i)=>e.code==="V07"&&e.row===i+4&&e.duplicateOfRow===3)}`);
  await timed("long B rows 3..500", async () => { const { wb, r } = std(); for (let n = 3; n <= 500; n++) { r.getCell(n,1).value = `REQ-${n}`; r.getCell(n,2).value = L; r.getCell(n,3).value = "T"; } return wb.xlsx.writeBuffer(); },
    (res) => `errors ${res.errors?.length} allV09 ${res.errors?.every((e,i)=>e.code==="V09"&&e.row===i+3)}`);
  await timed("long C rows 3..500", async () => { const { wb, r } = std(); for (let n = 3; n <= 500; n++) { r.getCell(n,1).value = `REQ-${n}`; r.getCell(n,2).value = "The system shall start."; r.getCell(n,3).value = L; } return wb.xlsx.writeBuffer(); },
    (res) => `errors ${res.errors?.length} allV10 ${res.errors?.every((e,i)=>e.code==="V10"&&e.row===i+3)}`);
  await timed("spaces A rows 3..5002", async () => { const { wb, r } = std(); for (let n = 3; n <= 5002; n++) r.getCell(n,1).value = W; return wb.xlsx.writeBuffer(); },
    (res) => `ok ${res.ok} reqs ${res.requirements?.length}`);
})();
