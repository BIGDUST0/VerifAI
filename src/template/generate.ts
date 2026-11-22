import ExcelJS from "exceljs";
import {
  META_SHEET,
  REQUIREMENTS_SHEET,
  TEMPLATE_COLUMNS,
  TEMPLATE_VERSION,
  TEMPLATE_VERSION_KEY,
} from "./definition";

export async function generateTemplate(): Promise<ArrayBuffer> {
  const workbook = new ExcelJS.Workbook();
  workbook.addWorksheet(REQUIREMENTS_SHEET).addRow(TEMPLATE_COLUMNS.map((column) => column.header));
  workbook.addWorksheet(META_SHEET).addRow([TEMPLATE_VERSION_KEY, TEMPLATE_VERSION]);
  return workbook.xlsx.writeBuffer();
}
