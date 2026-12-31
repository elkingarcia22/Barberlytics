/**
 * Descargar una hoja de Excel. La librería pesa, así que se carga solo cuando alguien la pide. Los
 * números van como números para que la hoja los sume; los textos nunca se leen como fórmula.
 */

const MIN_WIDTH = 10;
const MAX_WIDTH = 40;
const SHEET_NAME_LIMIT = 31;

export type SheetRows = readonly (readonly (string | number)[])[];

/** El archivo, listo para guardar: la cabecera primero y cada columna del ancho de lo que lleva. */
export async function buildXlsx(sheetName: string, header: readonly string[], rows: SheetRows): Promise<ArrayBuffer> {
  const { utils, write } = await import("xlsx");
  const sheet = utils.aoa_to_sheet([header, ...rows].map((row) => [...row]));
  sheet["!cols"] = header.map((title, column) => ({ wch: Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, title.length, ...rows.map((row) => String(row[column] ?? "").length)) + 1) }));
  const book = utils.book_new();
  // Excel no admite estos signos en el nombre de una hoja, ni más de 31 letras.
  utils.book_append_sheet(book, sheet, sheetName.replace(/[\\/?*[\]:]/g, " ").slice(0, SHEET_NAME_LIMIT));
  return write(book, { type: "array", bookType: "xlsx" }) as ArrayBuffer;
}

export async function downloadXlsx(filename: string, sheetName: string, header: readonly string[], rows: SheetRows): Promise<void> {
  const url = URL.createObjectURL(new Blob([await buildXlsx(sheetName, header, rows)], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
