import type { AppMessageKey } from "@/app/i18n/types";
import type { CustomerImport, ImportCounts, ImportInvalidReason } from "../importApi";
import type { ColumnMap, ImportField } from "../importColumns";
import { IMPORT_FIELDS } from "../importColumns";

/** Los nombres de cada dato, motivo y estado de una importación, y lo que se lee de ella sin pintar nada. */

export const FIELD_KEYS: Readonly<Record<ImportField, AppMessageKey>> = {
  name: "customers.import.field.name",
  firstName: "customers.import.field.firstName",
  secondName: "customers.import.field.secondName",
  lastName: "customers.import.field.lastName",
  secondLastName: "customers.import.field.secondLastName",
  phone: "customers.import.field.phone",
  email: "customers.import.field.email",
  birthDate: "customers.import.field.birthDate",
  note: "customers.import.field.note",
};
export const REASON_KEYS: Readonly<Record<ImportInvalidReason, AppMessageKey>> = {
  name: "customers.import.reason.name",
  phone: "customers.import.reason.phone",
  email: "customers.import.reason.email",
  birthDate: "customers.import.reason.birthDate",
};
export const STATUS_KEYS: Readonly<Record<CustomerImport["status"], AppMessageKey>> = {
  analyzed: "customers.import.status.analyzed",
  mapped: "customers.import.status.mapped",
  validated: "customers.import.status.validated",
  running: "customers.import.status.running",
  finished: "customers.import.status.finished",
};
export const COUNT_KEYS: Readonly<Record<keyof ImportCounts, AppMessageKey>> = {
  inserted: "customers.import.count.inserted",
  existed: "customers.import.count.existed",
  duplicated: "customers.import.count.duplicated",
  invalid: "customers.import.count.invalid",
  failed: "customers.import.count.failed",
};
export const COUNT_ORDER = ["inserted", "existed", "duplicated", "invalid", "failed"] as const;

/** Las filas que se leyeron y no entraron: son las que trae el archivo de errores. */
export const leftOut = (counts: ImportCounts): number => counts.existed + counts.duplicated + counts.invalid + counts.failed;

/** Lo que el servidor sabe de las columnas («A: phone»), como lo usa la pantalla (dato → columna). */
export function columnMapOfImport(item: Pick<CustomerImport, "columns" | "mapping">): ColumnMap {
  return item.columns.reduce<ColumnMap>((map, column, index) => {
    const field = IMPORT_FIELDS.find((candidate) => candidate === item.mapping[column.key]);
    return field ? { ...map, [field]: index } : map;
  }, {});
}
export const isMapReady = (map: ColumnMap): boolean => map.phone !== undefined && (map.name !== undefined || map.firstName !== undefined);

export type ImportStep = "file" | "columns" | "country" | "review" | "load";
/** Dónde sigue una importación que quedó a medias. */
export const stepOfStatus = (status: CustomerImport["status"]): ImportStep => (status === "analyzed" ? "columns" : status === "mapped" || status === "validated" ? "review" : "load");
export const STEP_INDEX: Readonly<Record<ImportStep, number>> = { file: 0, columns: 1, country: 1, review: 2, load: 3 };
