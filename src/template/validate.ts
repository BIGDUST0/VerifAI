import ExcelJS from "exceljs";
import { META_SHEET, REQUIREMENTS_SHEET, TEMPLATE_COLUMNS, TEMPLATE_VERSION } from "./definition";

export type VerificationMethod = "T" | "A" | "R" | "I";
export type UploadedRequirement = {
  row: number;
  id: string;
  text: string;
  verificationMethods: VerificationMethod[];
};
export type ValidationError = {
  code: "V01" | "V02" | "V03" | "V04" | "V05" | "V06" | "V07" | "V08" | "V09" | "V10" | "V11";
  row?: number;
  column?: string;
  id?: string;
  duplicateOfRow?: number;
  duplicateOfId?: string;
};
export type ValidationResult =
  | { ok: true; requirements: UploadedRequirement[] }
  | { ok: false; errors: ValidationError[] };

export function cellText(cell: { text: unknown }): string {
  const v = cell.text;
  if (typeof v === "string") return v;
  if (v === null || v === undefined) return "";
  if (typeof v === "object" && "richText" in v && Array.isArray(v.richText)) {
    return v.richText.map((part) => part.text).join("");
  }
  return String(v);
}

const methodAliases = new Map<string, VerificationMethod>([
  ["t", "T"], ["test", "T"],
  ["a", "A"], ["analysis", "A"],
  ["i", "I"], ["inspection", "I"],
  ["r", "R"], ["rod", "R"], ["review of design", "R"],
  ["review of document", "R"], ["review of doc", "R"],
]);

function parseMethods(text: string): VerificationMethod[] | null {
  if (text === "") return [];
  const methods: VerificationMethod[] = [];
  for (const item of text.split(",")) {
    const method = methodAliases.get(item.trim().replace(/\s+/g, " ").toLowerCase());
    if (!method) return null;
    if (!methods.includes(method)) methods.push(method);
  }
  return methods;
}

export async function validateUpload(bytes: ArrayBuffer): Promise<ValidationResult> {
  if (bytes.byteLength > 5242880) return { ok: false, errors: [{ code: "V02" }] };

  const workbook = new ExcelJS.Workbook();
  try {
    await workbook.xlsx.load(bytes);
  } catch {
    return { ok: false, errors: [{ code: "V01" }] };
  }

  const errors: ValidationError[] = [];
  const sheet = workbook.getWorksheet(REQUIREMENTS_SHEET);
  if (!sheet) {
    errors.push({ code: "V03" });
  } else {
    const headerRow = sheet.findRow(1);
    TEMPLATE_COLUMNS.forEach((column, index) => {
      if (cellText(headerRow?.getCell(index + 1) ?? { text: "" }) !== column.header) {
        errors.push({ code: "V04", row: 1, column: column.header });
      }
    });
  }
  if (workbook.getWorksheet(META_SHEET)?.getCell("B1").value !== TEMPLATE_VERSION) {
    errors.push({ code: "V05" });
  }
  if (!sheet || errors.length > 0) return { ok: false, errors };

  const [idColumn, textColumn, methodColumn] = TEMPLATE_COLUMNS;
  const requirements: UploadedRequirement[] = [];
  const firstIds = new Map<string, { row: number; id: string }>();
  let requirementCount = 0;
  for (let row = 2; row <= sheet.rowCount; row++) {
    const currentRow = sheet.findRow(row);
    if (!currentRow) continue;
    const id = cellText(currentRow.getCell(1)).trim();
    const text = cellText(currentRow.getCell(2)).trim();
    const methodText = cellText(currentRow.getCell(3)).trim();
    if (id === "" && text === "" && methodText === "") continue;
    requirementCount++;

    if (id === "") {
      errors.push({ code: "V06", row, column: idColumn.header });
    } else {
      const key = id.toLowerCase().replace(/[-.]/g, "");
      const first = firstIds.get(key);
      if (first) {
        errors.push({
          code: "V07", row, column: idColumn.header, id,
          duplicateOfRow: first.row, duplicateOfId: first.id,
        });
      } else {
        firstIds.set(key, { row, id });
      }
    }
    if (text === "") errors.push({ code: "V08", row, column: textColumn.header });
    if ([...text].length > 2000) errors.push({ code: "V09", row, column: textColumn.header });
    const verificationMethods = parseMethods(methodText);
    if (verificationMethods === null) {
      errors.push({ code: "V10", row, column: methodColumn.header });
    } else {
      requirements.push({ row, id, text, verificationMethods });
    }
  }
  if (requirementCount > 500) errors.push({ code: "V11" });
  return errors.length > 0 ? { ok: false, errors } : { ok: true, requirements };
}
