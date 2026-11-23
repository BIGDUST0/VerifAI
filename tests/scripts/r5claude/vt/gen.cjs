const fs = require("fs"); const path = require("path");
for (const [file, target] of [["new-proto.test.mts", "../build/validate-v12.cjs"], ["new-current.test.mts", "../../../../src/template/validate.ts"]]) {
fs.writeFileSync(path.join(__dirname, file), `
import ExcelJS from "exceljs";
import { describe, expect, it } from "vitest";
import { validateUpload } from "${target}";
describe("validateUpload", () => {
  function standardFile() { const workbook = new ExcelJS.Workbook(); const requirements = workbook.addWorksheet("Requirements");
    requirements.getCell("A1").value = "ID"; requirements.getCell("B1").value = "Requirement"; requirements.getCell("C1").value = "Verification Method";
    const meta = workbook.addWorksheet("_meta"); meta.getCell("A1").value = "template_version"; meta.getCell("B1").value = 1; return { workbook, requirements }; }
  function setRow(sheet: ExcelJS.Worksheet, row: number, values: unknown[]) { values.forEach((v, i) => { sheet.getCell(row, i + 1).value = v as ExcelJS.CellValue; }); }
  async function timed(workbook: ExcelJS.Workbook) { const bytes = await workbook.xlsx.writeBuffer(); const start = performance.now(); const result = await validateUpload(bytes); return { result, elapsed: performance.now() - start }; }
  const V12 = { ok: false, errors: [{ code: "V12" }] };
  it("does not report V12 for exactly 10000000 characters", async () => {
    const { workbook, requirements } = standardFile();
    setRow(requirements, 2, ["REQ-1", "The system shall start.", "T"]); requirements.getCell("A3").value = "x".repeat(9999971);
    expect(await validateUpload(await workbook.xlsx.writeBuffer())).toEqual({ ok: false, errors: [{ code: "V08", row: 3, column: "Requirement" }] });
  }, 15000);
  it("reports V12 for 10000001 characters", async () => {
    const { workbook, requirements } = standardFile();
    setRow(requirements, 2, ["REQ-1", "The system shall start.", "T"]); requirements.getCell("A3").value = "x".repeat(9999972);
    expect(await validateUpload(await workbook.xlsx.writeBuffer())).toEqual(V12);
  }, 15000);
  it("reports only V12 when earlier rows have errors", async () => {
    const { workbook, requirements } = standardFile();
    setRow(requirements, 2, ["", "The system shall start.", "T"]); requirements.getCell("A3").value = "x".repeat(10000000);
    expect(await validateUpload(await workbook.xlsx.writeBuffer())).toEqual(V12);
  }, 15000);
  const long = "a".repeat(1000000);
  it("AC23", async () => { const { workbook, requirements } = standardFile(); setRow(requirements, 2, ["REQ-1", "The system shall start.", "T"]); for (let n = 3; n <= 5002; n++) setRow(requirements, n, [long, "The system shall start.", "T"]); const { result, elapsed } = await timed(workbook); console.log("AC23", Math.round(elapsed)); expect(result).toEqual(V12); expect(elapsed).toBeLessThan(1000); }, 15000);
  it("AC24", async () => { const { workbook, requirements } = standardFile(); setRow(requirements, 2, ["REQ-1", "The system shall start.", "T"]); for (let n = 3; n <= 500; n++) setRow(requirements, n, ["REQ-" + n, long, "T"]); const { result, elapsed } = await timed(workbook); console.log("AC24", Math.round(elapsed)); expect(result).toEqual(V12); expect(elapsed).toBeLessThan(1000); }, 15000);
  it("AC25", async () => { const { workbook, requirements } = standardFile(); setRow(requirements, 2, ["REQ-1", "The system shall start.", "T"]); for (let n = 3; n <= 5002; n++) setRow(requirements, n, ["REQ-" + n, "The system shall start.", long]); const { result, elapsed } = await timed(workbook); console.log("AC25", Math.round(elapsed)); expect(result).toEqual(V12); expect(elapsed).toBeLessThan(1000); }, 15000);
  it("AC26", async () => { const { workbook, requirements } = standardFile(); setRow(requirements, 2, ["REQ-1", "The system shall start.", "T"]); const sp = " ".repeat(1000000); for (let n = 3; n <= 5002; n++) requirements.getCell(n, 1).value = sp; const { result, elapsed } = await timed(workbook); console.log("AC26", Math.round(elapsed)); expect(result).toEqual(V12); expect(elapsed).toBeLessThan(1000); }, 15000);
  const half = "a".repeat(500000); const rich = { richText: [{ text: half }, { text: half }] };
  it("AC27", async () => { const { workbook, requirements } = standardFile(); setRow(requirements, 2, ["REQ-1", "The system shall start.", "T"]); for (let n = 3; n <= 2502; n++) setRow(requirements, n, ["REQ-" + n, rich, "T"]); const { result, elapsed } = await timed(workbook); console.log("AC27", Math.round(elapsed)); expect(result).toEqual(V12); expect(elapsed).toBeLessThan(500); }, 15000);
  it("AC28", async () => { const { workbook, requirements } = standardFile(); setRow(requirements, 2, ["REQ-1", "The system shall start.", "T"]); const link = { text: rich, hyperlink: "http://example.com" }; for (let n = 3; n <= 2502; n++) setRow(requirements, n, ["REQ-" + n, "The system shall start.", link]); const { result, elapsed } = await timed(workbook); console.log("AC28", Math.round(elapsed)); expect(result).toEqual(V12); expect(elapsed).toBeLessThan(500); }, 15000);
});`); }
