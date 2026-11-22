import ExcelJS from "exceljs";
import { describe, expect, it } from "vitest";
import { cellText, validateUpload } from "../../src/template/validate";

describe("validateUpload", () => {
  function standardFile() {
    const workbook = new ExcelJS.Workbook();
    const requirements = workbook.addWorksheet("Requirements");
    requirements.getCell("A1").value = "ID";
    requirements.getCell("B1").value = "Requirement";
    requirements.getCell("C1").value = "Verification Method";
    const meta = workbook.addWorksheet("_meta");
    meta.getCell("A1").value = "template_version";
    meta.getCell("B1").value = 1;
    return { workbook, requirements, meta };
  }

  function setRow(sheet: ExcelJS.Worksheet, row: number, values: string[]) {
    values.forEach((value, index) => { sheet.getCell(row, index + 1).value = value; });
  }

  it("returns the requirements of a valid file and ignores empty rows", async () => {
    const { workbook, requirements } = standardFile();
    setRow(requirements, 2, [" REQ-1 ", "The system shall start.", "T, a"]);
    setRow(requirements, 3, ["   "]);
    setRow(requirements, 5, ["REQ-2", "The system shall stop."]);
    setRow(requirements, 6, ["REQ-3", " The system shall log. ", "Review of design, inspection"]);
    expect(await validateUpload(await workbook.xlsx.writeBuffer())).toEqual({
      ok: true,
      requirements: [
        { row: 2, id: "REQ-1", text: "The system shall start.", verificationMethods: ["T", "A"] },
        { row: 5, id: "REQ-2", text: "The system shall stop.", verificationMethods: [] },
        { row: 6, id: "REQ-3", text: "The system shall log.", verificationMethods: ["R", "I"] },
      ],
    });
  });

  it("reports V01 for a file that is not an xlsx", async () => {
    expect(await validateUpload(new TextEncoder().encode("not an xlsx").buffer)).toEqual({
      ok: false, errors: [{ code: "V01" }],
    });
  });

  it("reports V02 for a file over 5242880 bytes", async () => {
    expect(await validateUpload(new ArrayBuffer(5242881))).toEqual({
      ok: false, errors: [{ code: "V02" }],
    });
  });

  it("does not report V02 for a file of exactly 5242880 bytes", async () => {
    expect(await validateUpload(new ArrayBuffer(5242880))).toEqual({
      ok: false, errors: [{ code: "V01" }],
    });
  });

  it("reports V03 and V05 for a workbook without Requirements and _meta sheets", async () => {
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet("requirements");
    sheet.getCell("A1").value = "ID";
    sheet.getCell("B1").value = "Requirement";
    sheet.getCell("C1").value = "Verification Method";
    expect(await validateUpload(await workbook.xlsx.writeBuffer())).toEqual({
      ok: false, errors: [{ code: "V03" }, { code: "V05" }],
    });
  });

  it("reports V04 for each wrong header and skips the rows", async () => {
    const { workbook, requirements } = standardFile();
    requirements.getCell("B1").value = "requirement";
    requirements.getCell("C1").value = "Verification Method ";
    setRow(requirements, 2, ["", "The system shall start.", "T"]);
    expect(await validateUpload(await workbook.xlsx.writeBuffer())).toEqual({
      ok: false,
      errors: [
        { code: "V04", row: 1, column: "Requirement" },
        { code: "V04", row: 1, column: "Verification Method" },
      ],
    });
  });

  it.each([
    { name: "reports V05 when _meta B1 is 2", value: 2 },
    { name: "reports V05 when _meta B1 is the text 1", value: "1" },
  ])("$name", async ({ value }) => {
    const { workbook, requirements, meta } = standardFile();
    meta.getCell("B1").value = value;
    setRow(requirements, 2, ["REQ-1", "The system shall start.", "T"]);
    expect(await validateUpload(await workbook.xlsx.writeBuffer())).toEqual({
      ok: false, errors: [{ code: "V05" }],
    });
  });

  it("reports every row violation in row order", async () => {
    const { workbook, requirements } = standardFile();
    setRow(requirements, 2, ["REQ-1", "The system shall start.", "T"]);
    setRow(requirements, 3, ["", "The system shall stop.", "A"]);
    setRow(requirements, 4, ["req.1", "", "Test"]);
    setRow(requirements, 5, ["REQ-5", "x".repeat(2001), "I"]);
    setRow(requirements, 6, ["REQ-6", "x".repeat(2000), "T, X"]);
    setRow(requirements, 7, ["REQ-7", "The system shall log.", "T,,A"]);
    expect(await validateUpload(await workbook.xlsx.writeBuffer())).toEqual({
      ok: false,
      errors: [
        { code: "V06", row: 3, column: "ID" },
        { code: "V07", row: 4, column: "ID", id: "req.1", duplicateOfRow: 2, duplicateOfId: "REQ-1" },
        { code: "V08", row: 4, column: "Requirement" },
        { code: "V09", row: 5, column: "Requirement" },
        { code: "V10", row: 6, column: "Verification Method" },
        { code: "V10", row: 7, column: "Verification Method" },
      ],
    });
  });

  it.each([
    {
      name: "treats REQ1 and req-1 as the same ID", first: "REQ1", second: "req-1", duplicate: true,
      expectedError: { code: "V07", row: 3, column: "ID", id: "req-1", duplicateOfRow: 2, duplicateOfId: "REQ1" },
    },
    {
      name: "treats REQ.1 and req-1 as the same ID", first: "REQ.1", second: "req-1", duplicate: true,
      expectedError: { code: "V07", row: 3, column: "ID", id: "req-1", duplicateOfRow: 2, duplicateOfId: "REQ.1" },
    },
    {
      name: 'treats " REQ-1 " and REQ-1 as the same ID', first: " REQ-1 ", second: "REQ-1", duplicate: true,
      expectedError: { code: "V07", row: 3, column: "ID", id: "REQ-1", duplicateOfRow: 2, duplicateOfId: "REQ-1" },
    },
    { name: "treats REQ-1 and REQ-2 as different IDs", first: "REQ-1", second: "REQ-2", duplicate: false },
    { name: "treats REQ 1 and REQ1 as different IDs", first: "REQ 1", second: "REQ1", duplicate: false },
  ])("$name", async ({ first, second, duplicate, expectedError }) => {
    const { workbook, requirements } = standardFile();
    setRow(requirements, 2, [first, "The system shall start.", "T"]);
    setRow(requirements, 3, [second, "The system shall stop.", "T"]);
    const result = await validateUpload(await workbook.xlsx.writeBuffer());
    if (duplicate) {
      expect(result).toEqual({ ok: false, errors: [expectedError] });
    } else {
      expect(result.ok).toEqual(true);
      if (!result.ok) throw new Error("Expected a valid file");
      expect(result.requirements.length).toEqual(2);
    }
  });

  it.each([
    { name: "accepts T", value: "T", methods: ["T"] },
    { name: "accepts test", value: "test", methods: ["T"] },
    { name: "accepts TEST, analysis", value: "TEST, analysis", methods: ["T", "A"] },
    { name: "accepts a,I", value: "a,I", methods: ["A", "I"] },
    { name: "accepts Inspection", value: "Inspection", methods: ["I"] },
    { name: "accepts r", value: "r", methods: ["R"] },
    { name: "accepts RoD", value: "RoD", methods: ["R"] },
    { name: "accepts review of design", value: "review of design", methods: ["R"] },
    { name: "accepts Review of Document", value: "Review of Document", methods: ["R"] },
    { name: "accepts REVIEW OF DOC", value: "REVIEW OF DOC", methods: ["R"] },
    { name: "accepts Review of Design with repeated spaces", value: "Review  of   Design", methods: ["R"] },
    { name: "accepts spaces around methods", value: " T , A ", methods: ["T", "A"] },
    { name: "accepts a repeated method once", value: "T, Test, a", methods: ["T", "A"] },
    { name: "accepts an empty cell", value: undefined, methods: [] },
    { name: "rejects X", value: "X", methods: null },
    { name: "rejects T;A", value: "T;A", methods: null },
    { name: "rejects a trailing comma", value: "T,", methods: null },
    { name: "rejects an empty item", value: "T,,A", methods: null },
    { name: "rejects Tests", value: "Tests", methods: null },
    { name: "rejects Review", value: "Review", methods: null },
    { name: "rejects T A without a comma", value: "T A", methods: null },
  ])("$name", async ({ value, methods }) => {
    const { workbook, requirements } = standardFile();
    setRow(requirements, 2, ["REQ-1", "The system shall start."]);
    if (value !== undefined) requirements.getCell("C2").value = value;
    const result = await validateUpload(await workbook.xlsx.writeBuffer());
    if (methods === null) {
      expect(result).toEqual({ ok: false, errors: [{ code: "V10", row: 2, column: "Verification Method" }] });
    } else {
      expect(result.ok).toEqual(true);
      if (!result.ok) throw new Error("Expected a valid file");
      expect(result.requirements[0].verificationMethods).toEqual(methods);
    }
  });

  it("reports V11 for 501 requirements", async () => {
    const { workbook, requirements } = standardFile();
    for (let row = 2; row <= 502; row++) {
      setRow(requirements, row, [`REQ-${row}`, "The system shall start.", "T"]);
    }
    expect(await validateUpload(await workbook.xlsx.writeBuffer())).toEqual({
      ok: false, errors: [{ code: "V11" }],
    });
  });

  it("accepts 500 requirements with an ignored empty row", async () => {
    const { workbook, requirements } = standardFile();
    for (let row = 2; row <= 500; row++) {
      setRow(requirements, row, [`REQ-${row}`, "The system shall start.", "T"]);
    }
    requirements.getCell("A502").value = " ";
    setRow(requirements, 503, ["REQ-503", "The system shall start.", "T"]);
    const result = await validateUpload(await workbook.xlsx.writeBuffer());
    expect(result.ok).toEqual(true);
    if (!result.ok) throw new Error("Expected a valid file");
    expect(result.requirements.length).toEqual(500);
    expect(result.requirements[499].row).toEqual(503);
  });

  it("reads a file with a value in row 1048576 within 2000 ms", async () => {
    const { workbook, requirements } = standardFile();
    setRow(requirements, 2, ["REQ-1", "The system shall start.", "T"]);
    setRow(requirements, 1048576, ["REQ-2", "The system shall stop.", "T"]);
    const result = await validateUpload(await workbook.xlsx.writeBuffer());
    expect(result.ok).toEqual(true);
    if (!result.ok) throw new Error("Expected a valid file");
    expect(result.requirements.length).toEqual(2);
    expect(result.requirements.map((requirement) => requirement.row)).toEqual([2, 1048576]);
  }, 2000);

  it("reads a hyperlinked rich-text ID as text", async () => {
    const { workbook, requirements } = standardFile();
    // ExcelJS accepts rich text here at runtime, but its hyperlink type requires a string.
    requirements.getCell("A2").value = {
      text: { richText: [{ text: "REQ" }, { text: "-1" }] },
      hyperlink: "http://example.com",
    } as unknown as ExcelJS.CellHyperlinkValue;
    requirements.getCell("B2").value = "The system shall start.";
    requirements.getCell("C2").value = "T";
    expect(await validateUpload(await workbook.xlsx.writeBuffer())).toEqual({
      ok: true,
      requirements: [{ row: 2, id: "REQ-1", text: "The system shall start.", verificationMethods: ["T"] }],
    });
  });

  it.each([
    { name: "cellText returns a string as it is", cell: { text: " REQ-1 " }, expected: " REQ-1 " },
    { name: "cellText returns a number as text", cell: { text: 42 }, expected: "42" },
    { name: "cellText returns an empty string for undefined", cell: { text: undefined }, expected: "" },
    { name: "cellText returns an empty string for null", cell: { text: null }, expected: "" },
    { name: "cellText joins rich text", cell: { text: { richText: [{ text: "REQ" }, { text: "-1" }] } }, expected: "REQ-1" },
  ])("$name", ({ cell, expected }) => {
    expect(cellText(cell)).toEqual(expected);
  });
});
