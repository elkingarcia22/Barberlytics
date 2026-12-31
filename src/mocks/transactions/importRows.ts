import { guessDateOrder, normalizeText, readMoment, readMoney, REQUIRED_SALES_FIELDS, SALES_FIELDS, salesRowFrom, type DateOrder, type SaleMoment, type SalesColumnMap, type SalesField, type SalesRow } from "@/features/transactions/salesImport/salesColumns";
import { packCountryOf } from "@/features/settings/countryPack";
import { PHONE_COUNTRIES } from "@/components/forms/phoneCountries";
import { hasPrefix, withPrefix } from "../customers/importRows";
import { phoneKey, profileOf } from "../customers/handlers";
import type { Sheet } from "../customers/importSheet";
import { db } from "../db";
import { branchCountry, branchNow } from "../settings/branchRules";
import { memberName, type MockTeamMember } from "../team/seed";
import type { MockSalesDecisions, MockSalesImport } from "./importedSales";

/** Qué pasa con cada fila de una importación de ventas, sin guardar nada. Lo usan la revisión y las tandas. */

export type InvalidReason = "date" | "future" | "total" | "tip";

/** Lo que dice la fila por sí sola: no depende de quién sea cliente ya ni de lo que se haya decidido. */
export interface ParsedSale {
  line: number;
  row: SalesRow;
  moment: SaleMoment | null;
  total: number | null;
  tip: number;
  phone: string | null;
  invalid: InvalidReason | null;
  key: string;
  /** Repite la referencia de una fila anterior del mismo archivo. */
  isRepeated: boolean;
}

/** Una fila ya resuelta con lo decidido. `client: null` es una venta sin cliente. */
export interface PlannedSale extends ParsedSale {
  outcome: "ready" | "duplicated" | "invalid" | "skipped";
  client: { id: string } | "new" | null;
  barberId: string;
  isNamedBarber: boolean;
  serviceId: string;
  isNamedService: boolean;
}

const isField = (value: string | null | undefined): value is SalesField => SALES_FIELDS.some((field) => field === value);

export function salesMapOf(columns: readonly { key: string }[], mapping: Readonly<Record<string, string | null>>): SalesColumnMap {
  return columns.reduce<SalesColumnMap>((map, column, index) => {
    const field = mapping[column.key];
    return isField(field) ? { ...map, [field]: index } : map;
  }, {});
}
export const isSalesMapReady = (map: SalesColumnMap): boolean => REQUIRED_SALES_FIELDS.every((field) => map[field] !== undefined);

/** El país de los celulares sin indicativo: el de la sucursal. */
export function branchDial(branchId: string): { country: string; dialCode: string } {
  const code = packCountryOf(branchCountry(branchId));
  const country = PHONE_COUNTRIES.find((item) => item.code === code);
  return { country: country?.name ?? "Estados Unidos", dialCode: country?.dialCode ?? "+1" };
}
export const dateOrderOf = (branchId: string): DateOrder => (packCountryOf(branchCountry(branchId)) === "US" ? "mdy" : "dmy");

function parseSheet(body: Sheet, map: SalesColumnMap, branchId: string): ParsedSale[] {
  const today = branchNow(branchId).slice(0, 10);
  const { dialCode } = branchDial(branchId);
  const rows = body.map((cells) => salesRowFrom(cells, map));
  const order = guessDateOrder(rows.map((row) => row.date), dateOrderOf(branchId));
  const seen = new Map<string, number>();
  return rows.map((row, index) => {
    const moment = readMoment(row.date, order);
    const total = readMoney(row.total);
    const tip = row.tip === "" ? 0 : readMoney(row.tip);
    const invalid: InvalidReason | null = !moment ? "date" : moment.day > today ? "future" : total === null || total < 0 ? "total" : tip === null || tip < 0 ? "tip" : null;
    const phone = withPrefix(row.phone, dialCode);
    const reference = normalizeText(row.externalId);
    const mark = reference ? `ref:${reference}` : ["fp", moment?.day, moment?.time, total, phone, normalizeText(row.customerName), normalizeText(row.barber), normalizeText(row.service)].join("|");
    const times = seen.get(mark) ?? 0;
    if (!invalid) seen.set(mark, times + 1);
    // Sin referencia, dos ventas iguales el mismo día pueden ser dos clientes: entran las dos y cada una lleva su número.
    return { line: index + 2, row, moment, total, tip: tip ?? 0, phone, invalid, key: reference ? mark : `${mark}#${times}`, isRepeated: reference !== "" && times > 0 };
  });
}

const cache = new WeakMap<Sheet, { key: string; rows: ParsedSale[] }>();
/** Se guardan para no releer 25.000 filas en cada tanda. */
export function parsedSales(item: MockSalesImport, sheet: Sheet): ParsedSale[] {
  const key = JSON.stringify([item.mapping, item.branchId]);
  const cached = cache.get(sheet);
  if (cached?.key === key) return cached.rows;
  const rows = parseSheet(sheet.slice(1), salesMapOf(item.columns, item.mapping), item.branchId);
  cache.set(sheet, { key, rows });
  return rows;
}

/* ------------------------------------------------- coincidencias con lo de aquí */

export const importBarbers = (branchId: string): MockTeamMember[] =>
  db.team.members.filter((member) => (member.role === "barbero-comision" || member.role === "barbero-renta" || member.isAlsoBarber) && member.branchIds.includes(branchId));

type Finder = (name: string) => string | null;
/** Por nombre completo, sin tildes ni mayúsculas; o por el primer nombre si solo hay uno así. */
export function barberFinder(branchId: string): (name: string, phone?: string) => string | null {
  const pool = importBarbers(branchId).map((member) => ({ id: member.id, name: normalizeText(memberName(member)), phone: phoneKey(member.phone ?? "") }));
  const { dialCode } = branchDial(branchId);
  return (name, phone = "") => {
    const full = phone ? withPrefix(phone, dialCode) : null;
    const byPhone = full ? pool.find((member) => member.phone === phoneKey(full)) : undefined;
    if (byPhone) return byPhone.id;
    const wanted = normalizeText(name);
    if (!wanted) return null;
    const exact = pool.find((member) => member.name === wanted);
    if (exact) return exact.id;
    const starts = pool.filter((member) => member.name.startsWith(`${wanted} `));
    return starts.length === 1 ? starts[0].id : null;
  };
}
export function serviceFinder(): Finder {
  const byName = new Map(db.services.items.map((service) => [normalizeText(service.name), service.id]));
  return (name) => byName.get(normalizeText(name)) ?? null;
}

export interface NameMatches {
  total: number;
  known: number;
  unknown: string[];
}
const EXAMPLES = 3;
function matchesOf(names: readonly string[], find: Finder): NameMatches {
  const distinct = [...new Map(names.filter(Boolean).map((name) => [normalizeText(name), name])).values()];
  const unknown = distinct.filter((name) => find(name) === null);
  return { total: distinct.length, known: distinct.length - unknown.length, unknown: unknown.slice(0, EXAMPLES) };
}
export function fileMatches(rows: readonly ParsedSale[], branchId: string): { barbers: NameMatches; services: NameMatches } {
  const find = barberFinder(branchId);
  // Una persona se reconoce por su celular aunque el nombre venga escrito de otra forma.
  const phones = new Map(rows.map((item) => [normalizeText(item.row.barber), item.row.barberPhone]));
  return { barbers: matchesOf(rows.map((item) => item.row.barber), (name) => find(name, phones.get(normalizeText(name)))), services: matchesOf(rows.map((item) => item.row.service), serviceFinder()) };
}

const clientsByPhone = (): Map<string, string> => new Map(db.calendar.clients.filter((client) => client.phone && !profileOf(client).deleted).map((client) => [phoneKey(client.phone), client.id]));

/** Cruza cada fila con los clientes, el equipo, el catálogo y las decisiones. */
export function planSales(item: MockSalesImport, decisions: MockSalesDecisions, rows: readonly ParsedSale[]): PlannedSale[] {
  const known = clientsByPhone();
  const imported = new Set(db.salesImport.sales.filter((sale) => sale.branchId === item.branchId && sale.importId !== item.id).map((sale) => sale.key));
  const findBarber = barberFinder(item.branchId);
  const findService = serviceFinder();
  return rows.map((row): PlannedSale => {
    const barberId = findBarber(row.row.barber, row.row.barberPhone);
    const serviceId = findService(row.row.service);
    const id = row.phone ? known.get(phoneKey(row.phone)) : undefined;
    // Para crear a alguien hacen falta su celular y su nombre.
    const client = id ? { id } : row.phone && row.row.customerName && decisions.createClients ? ("new" as const) : null;
    const outcome = row.invalid ? "invalid" : row.isRepeated || imported.has(row.key) ? "duplicated" : !row.phone && decisions.noPhone !== "generic" ? "skipped" : "ready";
    return { ...row, outcome, client, barberId: barberId ?? decisions.defaultBarberId, isNamedBarber: barberId !== null, serviceId: serviceId ?? decisions.defaultServiceId, isNamedService: serviceId !== null };
  });
}

export const withoutPrefix = (rows: readonly ParsedSale[]): number => rows.filter((item) => item.phone && !hasPrefix(item.row.phone)).length;
