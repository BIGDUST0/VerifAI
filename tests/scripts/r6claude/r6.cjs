const ExcelJS = require("exceljs");
const { validateUpload } = require("../r4claude/build/validate.cjs");
function std() { const wb = new ExcelJS.Workbook(); const r = wb.addWorksheet("Requirements");
  r.getCell("A1").value = "ID"; r.getCell("B1").value = "Requirement"; r.getCell("C1").value = "Verification Method";
  const m = wb.addWorksheet("_meta"); m.getCell("A1").value = "template_version"; m.getCell("B1").value = 1;
  ["REQ-1", "The system shall start.", "T"].forEach((v, i) => { r.getCell(2, i + 1).value = v; }); return { wb, r }; }
async function run(label, wb) { const bytes = await wb.xlsx.writeBuffer(); global.gc(); const h0 = process.memoryUsage().heapUsed;
  const t0 = performance.now(); const res = await validateUpload(bytes); const el = performance.now() - t0;
  console.log(`${label} | ${bytes.byteLength} B | ${el.toFixed(0)} ms | errors ${res.errors?.length} first ${res.errors?.[0]?.code} last ${res.errors?.at(-1)?.code}`); }
(async () => {
  for (const [L, K] of [[16384, 610], [16383, 610], [32768, 305], [100000, 99]]) {
    const { wb, r } = std(); const pad = L - 6;
    for (let i = 0; i < K; i++) r.getCell(3 + i, 1).value = "a".repeat(pad) + String(i).padStart(6, "0");
    await run(`IDs of length ${L}, K=${K}, total ${K * L}`, wb);
  }
  { const { wb, r } = std(); r.getCell("A3").value = "R"; r.getCell("B3").value = "中".repeat(9999950 - 29); await run("one CJK cell near the limit", wb); }
})();
