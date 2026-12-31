import { delay, http, HttpResponse, type DefaultBodyType, type StrictRequest } from "msw";
import { guessSalesColumns, readMethod, readMoney, SALES_FIELDS, type SalesField } from "@/features/transactions/salesImport/salesColumns";
import type { MockClient } from "../calendar/seed";
import { MAX_IMPORT_ROWS, readSheet } from "../customers/importSheet";
import { saveSheet, sheetOf } from "../customers/importStore";
import { phoneKey } from "../customers/handlers";
import type { MockCustomerProfile } from "../customers/seed";
import { db } from "../db";
import { mockLatency } from "../latency";
import { allows, forbidden, sessionOf, unauthorized, type MockSession } from "../session";
import { memberName } from "../team/seed";
import type { MockImportedSale, MockSalesDecisions, MockSalesImport } from "./importedSales";
import { branchDial, fileMatches, importBarbers, isSalesMapReady, parsedSales, planSales, salesMapOf, withoutPrefix, type PlannedSale } from "./importRows";

/**
 * Importar ventas de otro sistema (docs/API_CONTRACT.md, «Importar ventas»), por los mismos pasos que el servidor de
 * producción: analizar, columnas, decisiones, revisar sin guardar y cargar por tandas.
 */

const BASE = "*/api/transactions/import";
const LATENCY_MS = mockLatency(200);
const CHUNK_LATENCY_MS = mockLatency(60);
const MAX_FILE_BYTES = 10 * 1024 * 1024;
const MAX_CHUNK = 200;
const DEFAULT_CHUNK = 50;
const SAMPLES = 3;
const REVIEW_SAMPLE = 8;
const REVIEW_LINES = 20;

const error = (status: number, code: string, message: string) => HttpResponse.json({ code, message }, { status });
const notFound = () => error(404, "not_found", "Esa importación no existe.");
const fileGone = () => error(410, "gone", "El archivo ya no está guardado. Vuelve a subirlo.");
const started = () => error(409, "conflict", "Esta importación ya empezó.");
const text = (value: unknown): string => (typeof value === "string" ? value.trim() : "");
const bodyOf = async (request: StrictRequest<DefaultBodyType>): Promise<Record<string, unknown>> => {
  const body: unknown = await request.json().catch(() => null);
  return body && typeof body === "object" ? (body as Record<string, unknown>) : {};
};
const cents = (value: number): number => Math.round(value * 100) / 100;
const columnKey = (index: number): string => (index < 26 ? "" : String.fromCharCode(64 + Math.floor(index / 26))) + String.fromCharCode(65 + (index % 26));

/** Quien importa tiene la casilla «Importar ventas» de su rol. */
function guard(request: Request): { session: MockSession } | { denied: Response } {
  const session = sessionOf(request);
  if (!session) return { denied: unauthorized() };
  return allows(session, "import-sales", "active") ? { session } : { denied: forbidden("Tu rol no importa ventas.") };
}

const findImport = (id: unknown) => db.salesImport.imports.find((item) => item.id === id);
function saveImport(next: MockSalesImport): MockSalesImport {
  const rest = db.salesImport.imports;
  db.salesImport = { ...db.salesImport, imports: rest.some((item) => item.id === next.id) ? rest.map((item) => (item.id === next.id ? next : item)) : [next, ...rest] };
  db.persist();
  return next;
}
const hasStarted = (item: MockSalesImport): boolean => item.status === "running" || item.status === "finished";

const barberOf = (id: string): string => {
  const member = db.team.members.find((item) => item.id === id);
  return member ? memberName(member) : "";
};
const serviceOf = (id: string): string => db.services.items.find((item) => item.id === id)?.name ?? "";
const clientName = (sale: PlannedSale): string => {
  const { client } = sale;
  if (client === null) return "";
  return client === "new" ? sale.row.customerName : (db.calendar.clients.find((item) => item.id === client.id)?.name ?? "");
};

/** Lo que va a pasar. Las cifras son las mismas que da la carga al terminar. */
function reviewOf(rows: readonly PlannedSale[]) {
  const ready = rows.filter((row) => row.outcome === "ready");
  const days = ready.map((row) => row.moment?.day ?? "").sort();
  const linesOf = (list: readonly PlannedSale[]) => ({ count: list.length, lines: list.slice(0, REVIEW_LINES).map((row) => row.line) });
  const reasons = (["date", "future", "total", "tip"] as const).map((code) => ({ code, ...linesOf(rows.filter((row) => row.outcome === "invalid" && row.invalid === code)) })).filter((reason) => reason.count > 0);
  const uniquePhones = (list: readonly PlannedSale[]) => new Set(list.map((row) => phoneKey(row.phone ?? ""))).size;
  return {
    ready: ready.length,
    amount: cents(ready.reduce((sum, row) => sum + (row.total ?? 0), 0)),
    from: days[0] ?? null,
    to: days[days.length - 1] ?? null,
    newClients: uniquePhones(ready.filter((row) => row.client === "new")),
    knownClients: uniquePhones(ready.filter((row) => row.client !== null && row.client !== "new")),
    withoutClient: ready.filter((row) => row.client === null).length,
    duplicated: linesOf(rows.filter((row) => row.outcome === "duplicated")),
    skipped: linesOf(rows.filter((row) => row.outcome === "skipped")),
    invalid: rows.filter((row) => row.outcome === "invalid").length,
    reasons,
    sample: rows.slice(0, REVIEW_SAMPLE).map((row) => ({
      line: row.line,
      date: row.moment ? `${row.moment.day}T${row.moment.time ?? "12:00"}:00` : null,
      dayOnly: row.moment?.time === null,
      rawDate: row.row.date,
      total: row.total,
      rawTotal: row.row.total,
      client: clientName(row),
      isNewClient: row.client === "new",
      barber: barberOf(row.barberId),
      service: serviceOf(row.serviceId),
      problem: row.outcome === "ready" ? null : row.outcome === "invalid" ? row.invalid : row.outcome,
    })),
  };
}

/** Guarda los clientes nuevos de una tanda y dice cuál le toca a cada celular. */
function createClients(item: MockSalesImport, rows: readonly PlannedSale[]): ReadonlyMap<string, string> {
  const first = new Map<string, PlannedSale>();
  for (const row of rows) {
    const key = phoneKey(row.phone ?? "");
    if (row.client === "new" && !first.has(key)) first.set(key, row);
  }
  if (first.size === 0) return new Map();
  const now = new Date().toISOString();
  const ids = new Map([...first].map(([key, row]) => [key, `cli_${item.id}_${row.line}`]));
  const clients = [...first].map(
    ([key, row]): MockClient => ({ id: ids.get(key) as string, name: row.row.customerName, phone: row.phone ?? "", type: "new", visits: 0, cancellations: 0, noShows: 0, lastVisitAt: null, preferredBarberId: null, visitEveryDays: null, notes: [], avatarUrl: null })
  );
  const profile: MockCustomerProfile = { email: "", branchId: item.branchId, country: "", state: "", city: "", address: "", zipcode: "", birthDate: null, onlineOnly: false, blocked: false, createdAt: now, guests: [], importBatch: item.id };
  db.calendar.clients = [...db.calendar.clients, ...clients];
  db.customers = { ...db.customers, profiles: { ...db.customers.profiles, ...Object.fromEntries(clients.map((client) => [client.id, { ...profile }])) } };
  return ids;
}

function saleOf(item: MockSalesImport, row: PlannedSale, created: ReadonlyMap<string, string>): MockImportedSale {
  const { client, moment, row: cells } = row;
  return {
    id: `his_${item.id}_${row.line}`,
    importId: item.id,
    branchId: item.branchId,
    key: row.key,
    date: new Date(`${moment?.day}T${moment?.time ?? "12:00"}:00`).toISOString(),
    dayOnly: moment?.time === null,
    clientId: client === null ? null : client === "new" ? (created.get(phoneKey(row.phone ?? "")) ?? null) : client.id,
    barberId: row.barberId,
    isNamedBarber: row.isNamedBarber,
    serviceId: row.serviceId,
    fileBarber: row.isNamedBarber ? null : cells.barber || null,
    fileService: row.isNamedService ? null : cells.service || null,
    total: row.total ?? 0,
    tip: row.tip,
    method: readMethod(cells.paymentMethod),
    fileMethod: readMethod(cells.paymentMethod) ? null : cells.paymentMethod || null,
    barberEarning: readMoney(cells.barberEarning),
    externalId: cells.externalId || null,
  };
}

/** Quien figuraba como nuevo y ya venía de antes deja de serlo: la agenda no lo saluda como si fuera su primera vez. */
function markReturning(sales: readonly MockImportedSale[]): void {
  const last = new Map<string, string>();
  for (const sale of sales) if (sale.clientId && sale.date > (last.get(sale.clientId) ?? "")) last.set(sale.clientId, sale.date);
  db.calendar.clients = db.calendar.clients.map((client) => {
    const at = last.get(client.id);
    if (!at) return client;
    return { ...client, type: client.type === "new" ? "retained" : client.type, lastVisitAt: client.lastVisitAt && client.lastVisitAt > at ? client.lastVisitAt : at };
  });
}

function readDecisions(input: Record<string, unknown>, item: MockSalesImport, needsNoPhone: boolean): MockSalesDecisions | string {
  const defaultBarberId = text(input.defaultBarberId);
  const defaultServiceId = text(input.defaultServiceId);
  const noPhone = input.noPhone === "skip" || input.noPhone === "generic" ? input.noPhone : null;
  if (needsNoPhone && noPhone === null) return "Elige qué hacer con las ventas sin celular.";
  if (!importBarbers(item.branchId).some((member) => member.id === defaultBarberId)) return "Elige el barbero de las ventas que no lo dicen.";
  if (!db.services.items.some((service) => service.id === defaultServiceId)) return "Elige el servicio de las ventas que no lo dicen.";
  return { createClients: input.createClients === true, noPhone: needsNoPhone ? noPhone : null, defaultBarberId, defaultServiceId };
}

export const salesImportHandlers = [
  http.post(`${BASE}/analyze`, async ({ request }) => {
    await delay(LATENCY_MS);
    const access = guard(request);
    if ("denied" in access) return access.denied;
    const form = await request.formData().catch(() => null);
    const file = form?.get("file");
    if (!file || typeof file === "string") return error(422, "validation", "Sube un archivo de Excel o CSV.");
    if (file.size > MAX_FILE_BYTES) return error(422, "validation", "El archivo pesa más de 10 MB. Divídelo en partes.");
    const sheet = await readSheet(file.name, new Uint8Array(await file.arrayBuffer()));
    if (!sheet) return error(422, "validation", "No se pudo leer el archivo. Sube un .xlsx, .xls o .csv.");
    if (sheet.length < 2) return error(422, "validation", "El archivo no tiene filas de ventas.");
    if (sheet.length - 1 > MAX_IMPORT_ROWS) return error(422, "validation", "El archivo tiene más de 25.000 filas. Divídelo en partes.");
    const guessed = guessSalesColumns(sheet[0]);
    const suggestedAt = (index: number): SalesField | null => SALES_FIELDS.find((field) => guessed[field] === index) ?? null;
    const columns = sheet[0].map((name, index) => ({ key: columnKey(index), name, samples: sheet.slice(1, 1 + SAMPLES).map((row) => row[index] ?? ""), suggested: suggestedAt(index) }));
    const item: MockSalesImport = {
      id: `ven_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
      branchId: text(form?.get("branchId")) || "ma",
      fileName: file.name,
      status: "analyzed",
      createdAt: new Date().toISOString(),
      by: access.session.account.user.name,
      total: sheet.length - 1,
      columns,
      mapping: Object.fromEntries(columns.map((column) => [column.key, column.suggested])),
      decisions: null,
      processed: 0,
      inserted: 0,
      duplicated: 0,
      invalid: 0,
      skipped: 0,
      failed: 0,
      newClients: 0,
      from: null,
      to: null,
    };
    saveSheet(item.id, sheet);
    return HttpResponse.json(saveImport(item), { status: 201 });
  }),

  http.put(`${BASE}/:id/mapping`, async ({ request, params }) => {
    await delay(LATENCY_MS);
    const access = guard(request);
    if ("denied" in access) return access.denied;
    const item = findImport(params.id);
    if (!item) return notFound();
    if (hasStarted(item)) return started();
    const sheet = sheetOf(item.id);
    if (!sheet) return fileGone();
    const input = (await bodyOf(request)).mapping;
    const given = input && typeof input === "object" ? (input as Record<string, unknown>) : {};
    const mapping = Object.fromEntries(item.columns.map((column) => [column.key, SALES_FIELDS.find((field) => field === given[column.key]) ?? null]));
    const used = Object.values(mapping).filter(Boolean);
    if (new Set(used).size !== used.length) return error(422, "validation", "Cada dato sale de una sola columna.");
    if (!isSalesMapReady(salesMapOf(item.columns, mapping))) return error(422, "validation", "Elige al menos la columna de la fecha y la del total.");
    const saved = saveImport({ ...item, mapping, status: "mapped" });
    const rows = parsedSales(saved, sheet);
    return HttpResponse.json({
      import: saved,
      ...fileMatches(rows, item.branchId),
      phones: { missing: rows.filter((row) => !row.phone).length, withoutPrefix: withoutPrefix(rows), country: branchDial(item.branchId).country },
      canCreateClients: rows.some((row) => row.phone && row.row.customerName),
      options: { barbers: importBarbers(item.branchId).map((member) => ({ id: member.id, name: memberName(member) })), services: db.services.items.map(({ id, name }) => ({ id, name })) },
    });
  }),

  http.put(`${BASE}/:id/decisions`, async ({ request, params }) => {
    await delay(LATENCY_MS);
    const access = guard(request);
    if ("denied" in access) return access.denied;
    const item = findImport(params.id);
    if (!item) return notFound();
    if (hasStarted(item)) return started();
    if (item.status === "analyzed") return error(409, "conflict", "Primero di qué columna es cada dato.");
    const sheet = sheetOf(item.id);
    if (!sheet) return fileGone();
    const decisions = readDecisions(await bodyOf(request), item, parsedSales(item, sheet).some((row) => !row.phone));
    if (typeof decisions === "string") return error(422, "validation", decisions);
    return HttpResponse.json(saveImport({ ...item, decisions, status: "mapped" }));
  }),

  /** Qué va a pasar, sin guardar nada. */
  http.post(`${BASE}/:id/preview`, async ({ request, params }) => {
    await delay(LATENCY_MS);
    const access = guard(request);
    if ("denied" in access) return access.denied;
    const item = findImport(params.id);
    if (!item) return notFound();
    if (hasStarted(item)) return started();
    if (item.status === "analyzed" || !item.decisions) return error(409, "conflict", "Falta decidir cómo entran las ventas.");
    const sheet = sheetOf(item.id);
    if (!sheet) return fileGone();
    const review = reviewOf(planSales(item, item.decisions, parsedSales(item, sheet)));
    saveImport({ ...item, status: "validated" });
    return HttpResponse.json(review);
  }),

  http.post(`${BASE}/:id/start`, async ({ request, params }) => {
    await delay(LATENCY_MS);
    const access = guard(request);
    if ("denied" in access) return access.denied;
    const item = findImport(params.id);
    if (!item) return notFound();
    if (item.status === "running") return HttpResponse.json(item);
    // Cambiar una columna o una opción la devuelve a `mapped`: hay que revisar otra vez.
    if (item.status !== "validated") return error(409, "conflict", "Revisa el archivo antes de importar.");
    if (!sheetOf(item.id)) return fileGone();
    return HttpResponse.json(saveImport({ ...item, status: "running" }));
  }),

  /** Una tanda. Si llega repetida (una respuesta que se perdió), no guarda dos veces: dice por dónde va. */
  http.post(`${BASE}/:id/chunk`, async ({ request, params }) => {
    await delay(CHUNK_LATENCY_MS);
    const access = guard(request);
    if ("denied" in access) return access.denied;
    const input = await bodyOf(request);
    const item = findImport(params.id);
    if (!item) return notFound();
    if (item.status === "finished") return HttpResponse.json(item);
    if (item.status !== "running" || !item.decisions) return error(409, "conflict", "Esta importación no ha empezado.");
    if (input.offset !== item.processed) return HttpResponse.json(item);
    const sheet = sheetOf(item.id);
    if (!sheet) return fileGone();
    const limit = Math.min(MAX_CHUNK, Math.max(1, typeof input.limit === "number" ? Math.floor(input.limit) : DEFAULT_CHUNK));
    const rows = planSales(item, item.decisions, parsedSales(item, sheet).slice(item.processed, item.processed + limit));
    const ready = rows.filter((row) => row.outcome === "ready");
    const created = createClients(item, ready);
    const sales = ready.map((row) => saleOf(item, row, created));
    db.salesImport = { ...db.salesImport, sales: [...db.salesImport.sales, ...sales] };
    markReturning(sales);
    const days = [item.from, item.to, ...ready.map((row) => row.moment?.day ?? null)].filter((day): day is string => day !== null).sort();
    const count = (outcome: PlannedSale["outcome"]): number => rows.filter((row) => row.outcome === outcome).length;
    const processed = item.processed + rows.length;
    return HttpResponse.json(
      saveImport({
        ...item,
        processed,
        inserted: item.inserted + ready.length,
        duplicated: item.duplicated + count("duplicated"),
        invalid: item.invalid + count("invalid"),
        skipped: item.skipped + count("skipped"),
        newClients: item.newClients + created.size,
        from: days[0] ?? null,
        to: days[days.length - 1] ?? null,
        status: processed >= item.total ? "finished" : "running",
      })
    );
  }),
];
