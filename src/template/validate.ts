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
  code: "V01" | "V02" | "V03" | "V04" | "V05" | "V06" | "V07" | "V08" | "V09" | "V10" | "V11" | "V12";
  row?: number;
  column?: string;
  id?: string;
  duplicateOfRow?: number;
  duplicateOfId?: string;
};
export type ValidationResult =
  | { ok: true; requirements: UploadedRequirement[] }
  | { ok: false; errors: ValidationError[] };

export function cellText(cell: { type?: ExcelJS.ValueType; text: unknown }): string {
  if (cell.type === ExcelJS.ValueType.Merge) return "";
  const v = cell.text;
  if (typeof v === "string") return v;
  if (v === null || v === undefined) return "";
  if (typeof v === "object" && "richText" in v && Array.isArray(v.richText)) {
    return v.richText.map((part) => part.text).join("");
  }
  return String(v);
}

function cacheByText<T>(compute: (text: string) => T): (text: string) => T {
  const values = new Map<string, T>();
  return (text) => {
    const cached = values.get(text);
    if (cached !== undefined) return cached;
    const value = compute(text);
    values.set(text, value);
    return value;
  };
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

  const sheet = workbook.getWorksheet(REQUIREMENTS_SHEET);
  if (sheet && sheet.rowCount > 1048576) return { ok: false, errors: [{ code: "V01" }] };

  const richTextByObject = new Map<object, string>();
  function readCellText(row: ExcelJS.Row | undefined, column: number): string {
    const cell = row?.findCell(column);
    if (!cell) return "";

    let key: unknown;
    if (cell.type === ExcelJS.ValueType.RichText) {
      key = cell.value;
    } else if (cell.type === ExcelJS.ValueType.Hyperlink) {
      key = cell.text;
    }
    if (typeof key !== "object" || key === null) return cellText(cell);

    const cached = richTextByObject.get(key);
    if (cached !== undefined) return cached;
    const text = cellText(cell);
    richTextByObject.set(key, text);
    return text;
  }

  const errors: ValidationError[] = [];
  if (!sheet) {
    errors.push({ code: "V03" });
  } else {
    const headerRow = sheet.findRow(1);
    TEMPLATE_COLUMNS.forEach((column, index) => {
      if (readCellText(headerRow, index + 1) !== column.header) {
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
  const trimText = cacheByText((text) => text.trim());
  const idKey = cacheByText((id) => id.toLowerCase().replace(/[-.]/g, ""));
  const codePointCount = cacheByText((text) => [...text].length);
  const verificationMethodsFor = cacheByText(parseMethods);
  const maxTextLength = 10_000_000;
  let totalTextLength = 0;
  let requirementCount = 0;
  for (let row = 2; row <= sheet.rowCount; row++) {
    const currentRow = sheet.findRow(row);
    if (!currentRow) continue;

    const rawId = readCellText(currentRow, 1);
    totalTextLength += rawId.length;
    if (totalTextLength > maxTextLength) return { ok: false, errors: [{ code: "V12" }] };

    const rawText = readCellText(currentRow, 2);
    totalTextLength += rawText.length;
    if (totalTextLength > maxTextLength) return { ok: false, errors: [{ code: "V12" }] };

    const rawMethodText = readCellText(currentRow, 3);
    totalTextLength += rawMethodText.length;
    if (totalTextLength > maxTextLength) return { ok: false, errors: [{ code: "V12" }] };

    const rawTraceability = readCellText(currentRow, 4);
    totalTextLength += rawTraceability.length;
    if (totalTextLength > maxTextLength) return { ok: false, errors: [{ code: "V12" }] };

    const id = trimText(rawId);
    const text = trimText(rawText);
    const methodText = trimText(rawMethodText);
    if (id === "" && text === "" && methodText === "" && trimText(rawTraceability) === "") continue;
    requirementCount++;

    if (id === "") {
      errors.push({ code: "V06", row, column: idColumn.header });
    } else {
      const key = idKey(id);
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
    if (codePointCount(text) > 2000) errors.push({ code: "V09", row, column: textColumn.header });
    const verificationMethods = verificationMethodsFor(methodText);
    if (verificationMethods === null) {
      errors.push({ code: "V10", row, column: methodColumn.header });
    } else {
      requirements.push({ row, id, text, verificationMethods: [...verificationMethods] });
    }
  }
  if (requirementCount > 500) errors.push({ code: "V11" });
  return errors.length > 0 ? { ok: false, errors } : { ok: true, requirements };
}
