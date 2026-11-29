import ExcelJS from "exceljs";
import { describe, expect, it } from "vitest";
import { generateTemplate } from "../../src/template/generate";

describe("generateTemplate", () => {
  async function loadTemplate() {
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(await generateTemplate());
    return workbook;
  }

  it("contains the sheets Requirements and _meta in this order", async () => {
    const workbook = await loadTemplate();
    expect(workbook.worksheets.map((sheet) => sheet.name)).toEqual(["Requirements", "_meta"]);
  });

  it("writes only the headers in row 1 of Requirements", async () => {
    const workbook = await loadTemplate();
    const sheet = workbook.getWorksheet("Requirements")!;
    expect(sheet.getCell("A1").value).toBe("ID");
    expect(sheet.getCell("B1").value).toBe("Requirement");
    expect(sheet.getCell("C1").value).toBe("Verification Method");
    expect(sheet.getCell("D1").value).toBe("Traceability");
    expect(sheet.actualRowCount).toBe(1);
    expect(sheet.actualColumnCount).toBe(4);
  });

  it("writes only template_version 1 in _meta", async () => {
    const workbook = await loadTemplate();
    const sheet = workbook.getWorksheet("_meta")!;
    expect(sheet.getCell("A1").value).toBe("template_version");
    expect(sheet.getCell("B1").value).toBe(1);
    expect(sheet.actualRowCount).toBe(1);
    expect(sheet.actualColumnCount).toBe(2);
  });
});
