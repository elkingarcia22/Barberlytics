import { parseCsv } from "@/lib/csvParse";

/**
 * Leer y escribir hojas de cálculo, como lo hace el servidor: .xlsx, .xls y .csv. La librería de Excel pesa,
 * así que se carga solo cuando alguien importa o baja un archivo.
 */

export const MAX_IMPORT_ROWS = 25_000;
const EXCEL_FILE = /\.xlsx?$/i;
const CSV_FILE = /\.(csv|txt)$/i;
/** Un Excel empieza por la firma de un ZIP (.xlsx) o la de un documento antiguo de Office (.xls). */
const SIGNATURES: readonly (readonly number[])[] = [
  [0x50, 0x4b],
  [0xd0, 0xcf, 0x11, 0xe0],
];

export type Sheet = readonly (readonly string[])[];

const loadXlsx = () => import("xlsx");

/** Excel guarda el CSV en UTF-8 o, en Windows, en su propia codificación: sin esto, «Peña» llega roto. */
function decodeText(bytes: Uint8Array): string {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder("windows-1252").decode(bytes);
  }
}

async function readExcel(bytes: Uint8Array): Promise<Sheet> {
  const { read, utils, SSF } = await loadXlsx();
  // Una fila de cabecera y una de más: con eso se sabe si se pasa del límite sin leer un archivo enorme.
  const book = read(bytes, { type: "array", cellNF: true, sheetRows: MAX_IMPORT_ROWS + 2 });
  const sheet = book.Sheets[book.SheetNames[0]];
  if (!sheet?.["!ref"]) return [];
  const range = utils.decode_range(sheet["!ref"]);
  const cellText = (row: number, column: number): string => {
    const cell = sheet[utils.encode_cell({ r: row, c: column })];
    if (!cell || cell.v === undefined || cell.v === null || cell.t === "e") return "";
    if (cell.t === "n" && typeof cell.z === "string" && SSF.is_date(cell.z)) {
      const date = SSF.parse_date_code(cell.v as number);
      return `${date.y}-${String(date.m).padStart(2, "0")}-${String(date.d).padStart(2, "0")}`;
    }
    // El número tal cual: con el formato de la celda, un celular largo sale como «5,73E+11».
    return String(cell.v).trim();
  };
  const columns = Array.from({ length: range.e.c - range.s.c + 1 }, (_, index) => range.s.c + index);
  return Array.from({ length: range.e.r - range.s.r + 1 }, (_, index) => columns.map((column) => cellText(range.s.r + index, column))).filter((row) => row.some((cell) => cell !== ""));
}

/** Las filas del archivo, con la cabecera primero; `null` si no es una hoja que se pueda leer. */
export async function readSheet(fileName: string, bytes: Uint8Array): Promise<Sheet | null> {
  if (CSV_FILE.test(fileName)) return parseCsv(decodeText(bytes));
  if (!EXCEL_FILE.test(fileName) || !SIGNATURES.some((signature) => signature.every((byte, index) => bytes[index] === byte))) return null;
  try {
    return await readExcel(bytes);
  } catch {
    return null;
  }
}

/** Un Excel de una hoja. Todo va como texto: un celular no pierde el «+» ni una celda se vuelve fórmula. */
export async function writeSheet(sheetName: string, rows: Sheet): Promise<ArrayBuffer> {
  const { utils, write } = await loadXlsx();
  const sheet = utils.aoa_to_sheet(rows.map((row) => [...row]));
  sheet["!cols"] = (rows[0] ?? []).map((_, column) => ({ wch: Math.min(40, Math.max(12, ...rows.slice(0, 50).map((row) => (row[column] ?? "").length + 2))) }));
  const book = utils.book_new();
  utils.book_append_sheet(book, sheet, sheetName);
  return write(book, { type: "array", bookType: "xlsx" }) as ArrayBuffer;
}
