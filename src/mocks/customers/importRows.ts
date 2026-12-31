import { PHONE_COUNTRIES } from "@/components/forms/phoneCountries";
import { IMPORT_FIELDS, rowFrom, type ColumnMap, type ImportField, type ImportRow } from "@/features/customers/importColumns";
import { isValidCustomerPhone } from "@/features/customers/phoneRule";
import { phoneKey } from "./handlers";
import type { Sheet } from "./importSheet";

/** Qué pasa con cada fila de una importación, sin guardar nada. Lo usan la revisión, las tandas y el archivo de errores. */

export type InvalidReason = "name" | "phone" | "email" | "birthDate";
/** `ready` puede entrar; `duplicated` repite el celular de una fila anterior; `invalid` trae un dato que no sirve. */
export type ParsedRow = { line: number; row: ImportRow; phone: string } & ({ kind: "ready" } | { kind: "duplicated" } | { kind: "invalid"; reason: InvalidReason });

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const DAY_KEY = /^\d{4}-\d{2}-\d{2}$/;
const MIN_NAME = 2;

export const hasPrefix = (raw: string): boolean => /^\s*(\+|00)/.test(raw);

/** «300 123 4567», «(617) 555-0100», «57 300…» → con indicativo; `null` si no es un celular que se pueda guardar. */
export function withPrefix(raw: string, prefix: string): string | null {
  const digits = raw.replace(/\D/g, "");
  if (digits === "") return null;
  if (hasPrefix(raw)) {
    const phone = `+${raw.trim().startsWith("+") ? digits : digits.slice(2)}`;
    return isValidCustomerPhone(phone) ? phone : null;
  }
  const code = prefix.replace(/\D/g, "");
  const length = PHONE_COUNTRIES.find((country) => country.dialCode === prefix)?.length;
  const alreadyHasCode = digits.startsWith(code) && (length === undefined ? false : digits.length === code.length + length);
  const phone = alreadyHasCode ? `+${digits}` : `+${code}${digits}`;
  return isValidCustomerPhone(phone) ? phone : null;
}

const isField = (value: string | null | undefined): value is ImportField => IMPORT_FIELDS.some((field) => field === value);

/** «A: phone» → la posición de cada dato. */
export function columnMapOf(columns: readonly { key: string }[], mapping: Readonly<Record<string, string | null>>): ColumnMap {
  return columns.reduce<ColumnMap>((map, column, index) => {
    const field = mapping[column.key];
    return isField(field) ? { ...map, [field]: index } : map;
  }, {});
}

function invalidReason(row: ImportRow, phone: string | null, today: string): InvalidReason | null {
  if (row.name.length < MIN_NAME) return "name";
  if (!phone) return "phone";
  if (row.email && !EMAIL.test(row.email)) return "email";
  if (row.birthDate && (!DAY_KEY.test(row.birthDate) || row.birthDate > today)) return "birthDate";
  return null;
}

/** Todas las filas, en orden: la primera con un celular entra y las demás que lo repiten, no. */
export function parseRows(body: Sheet, map: ColumnMap, prefix: string, today = new Date().toISOString().slice(0, 10)): ParsedRow[] {
  const seen = new Set<string>();
  return body.map((cells, index) => {
    const row = rowFrom(cells, map);
    const phone = withPrefix(row.phone, prefix);
    // La fila 1 es la cabecera: el número es el que se ve en la hoja.
    const base = { line: index + 2, row, phone: phone ?? row.phone };
    const reason = invalidReason(row, phone, today);
    if (reason) return { ...base, kind: "invalid", reason };
    const key = phoneKey(base.phone);
    if (seen.has(key)) return { ...base, kind: "duplicated" };
    seen.add(key);
    return { ...base, kind: "ready" };
  });
}
