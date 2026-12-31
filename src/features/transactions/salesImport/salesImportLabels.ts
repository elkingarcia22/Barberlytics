import type { AppMessageKey } from "@/app/i18n/types";
import type { SalesImport, SalesProblem } from "./salesImportApi";
import { SALES_FIELDS, type SalesColumnMap, type SalesField } from "./salesColumns";

/** Los nombres de cada dato y motivo de una importación de ventas. */

export const SALES_FIELD_KEYS: Readonly<Record<SalesField, AppMessageKey>> = {
  date: "transactions.import.field.date",
  total: "transactions.import.field.total",
  phone: "transactions.import.field.phone",
  customerName: "transactions.import.field.customerName",
  service: "transactions.import.field.service",
  barber: "transactions.import.field.barber",
  barberPhone: "transactions.import.field.barberPhone",
  paymentMethod: "transactions.import.field.paymentMethod",
  tip: "transactions.import.field.tip",
  barberEarning: "transactions.import.field.barberEarning",
  externalId: "transactions.import.field.externalId",
};
/** Para qué sirve traer ese dato; los que se explican solos no lo llevan. */
export const SALES_ENABLES_KEYS: Readonly<Partial<Record<SalesField, AppMessageKey>>> = {
  phone: "transactions.import.enables.phone",
  customerName: "transactions.import.enables.customerName",
  barber: "transactions.import.enables.barber",
  barberPhone: "transactions.import.enables.barberPhone",
  barberEarning: "transactions.import.enables.barberEarning",
  externalId: "transactions.import.enables.externalId",
};
export const SALES_PROBLEM_KEYS: Readonly<Record<SalesProblem, AppMessageKey>> = {
  date: "transactions.import.problem.date",
  future: "transactions.import.problem.future",
  total: "transactions.import.problem.total",
  tip: "transactions.import.problem.tip",
  duplicated: "transactions.import.problem.duplicated",
  skipped: "transactions.import.problem.skipped",
};

/** Lo que el servidor sabe de las columnas («A: date»), como lo usa la pantalla (dato → columna). */
export function columnMapOfSales(item: Pick<SalesImport, "columns" | "mapping">): SalesColumnMap {
  return item.columns.reduce<SalesColumnMap>((map, column, index) => {
    const field = SALES_FIELDS.find((candidate) => candidate === item.mapping[column.key]);
    return field ? { ...map, [field]: index } : map;
  }, {});
}

export type SalesImportStep = "file" | "columns" | "options" | "review" | "load";
export const SALES_STEPS: readonly SalesImportStep[] = ["file", "columns", "options", "review", "load"];
