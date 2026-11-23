import ExcelJS from "exceljs";
import { expect, it, vi } from "vitest";
import { validateUpload } from "../../../../src/template/validate.ts";
it("reads cells without creating them", async () => {
  const workbook = new ExcelJS.Workbook(); const requirements = workbook.addWorksheet("Requirements");
  requirements.getCell("A1").value = "ID"; requirements.getCell("B1").value = "Requirement"; requirements.getCell("C1").value = "Verification Method";
  const meta = workbook.addWorksheet("_meta"); meta.getCell("A1").value = "template_version"; meta.getCell("B1").value = 1;
  ["REQ-1", "The system shall start.", "T"].forEach((v, i) => { requirements.getCell(2, i + 1).value = v; });
  ["REQ-2", "The system shall stop.", "T"].forEach((v, i) => { requirements.getCell(4, i + 1).value = v; });
  requirements.mergeCells("A3:C3");
  for (let n = 5; n <= 20; n++) requirements.getRow(n).height = 30;
  const bytes = await workbook.xlsx.writeBuffer();
  const rowPrototype = Object.getPrototypeOf(new ExcelJS.Workbook().addWorksheet("probe").getRow(1));
  const spy = vi.spyOn(rowPrototype, "getCell");
  try {
    expect(await validateUpload(bytes)).toEqual({ ok: true, requirements: [
      { row: 2, id: "REQ-1", text: "The system shall start.", verificationMethods: ["T"] },
      { row: 4, id: "REQ-2", text: "The system shall stop.", verificationMethods: ["T"] }] });
    console.log("spy calls:", spy.mock.calls.length);
    expect(spy).not.toHaveBeenCalled();
  } finally { spy.mockRestore(); }
});
