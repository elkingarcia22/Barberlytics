import { delay, http, HttpResponse, type DefaultBodyType, type StrictRequest } from "msw";
import { PHONE_COUNTRIES } from "@/components/forms/phoneCountries";
import { guessColumns, IMPORT_FIELDS, type ImportField } from "@/features/customers/importColumns";
import { packCountryOf } from "@/features/settings/countryPack";
import type { MockClient } from "../calendar/seed";
import { db } from "../db";
import { mockLatency } from "../latency";
import { allows, forbidden, sessionOf, unauthorized, type MockSession } from "../session";
import { branchCountry } from "../settings/branchRules";
import { phoneKey, profileOf } from "./handlers";
import { columnMapOf, hasPrefix, parseRows, type InvalidReason, type ParsedRow } from "./importRows";
import { MAX_IMPORT_ROWS, readSheet, writeSheet, type Sheet } from "./importSheet";
import { dropSheet, saveSheet, sheetOf } from "./importStore";
import type { MockCustomerImport, MockCustomerProfile } from "./seed";

/**
 * Importar clientes desde otro software (docs/API_CONTRACT.md, «Clientes»), por los mismos pasos y estados que el
 * servidor de producción: se analiza el archivo, se dice qué columna es cada dato, se elige el país de los celulares
 * sin indicativo, se revisa sin guardar y se carga por tandas. Cada paso queda guardado, así que se puede retomar.
 */

const BASE = "*/api";
const LATENCY_MS = mockLatency(200);
const CHUNK_LATENCY_MS = mockLatency(60);
const MAX_FILE_BYTES = 10 * 1024 * 1024;
const MAX_CHUNK = 200;
const DEFAULT_CHUNK = 50;
const SAMPLES = 3;
const REVIEW_SAMPLES = 20;
const NOTE_MAX = 500;
const REQUIRED_HINT = "Elige al menos la columna del nombre y la del celular.";
const XLSX_TYPE = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

type Lang = "es" | "en";
const FILE_TEXT: Readonly<Record<Lang, { sheet: string; template: string[]; example: string[]; line: string; reason: string; reasons: Record<InvalidReason | "existed" | "duplicated", string> }>> = {
  es: {
    sheet: "Clientes",
    template: ["Primer nombre", "Segundo nombre", "Apellido", "Segundo apellido", "Celular", "Correo", "Cumpleaños", "Notas"],
    example: ["Juan", "", "Pérez", "", "+573001234567", "juan@correo.com", "1990-03-15", "Prefiere la mañana"],
    line: "Fila",
    reason: "Por qué no entró",
    reasons: { name: "Sin nombre", phone: "El celular no tiene los dígitos completos", email: "El correo está incompleto", birthDate: "La fecha de nacimiento no se entiende", existed: "Ya era cliente (mismo celular)", duplicated: "Repite el celular de otra fila" },
  },
  en: {
    sheet: "Clients",
    template: ["First name", "Middle name", "Last name", "Second last name", "Mobile", "Email", "Birthday", "Notes"],
    example: ["John", "", "Smith", "", "+16175550100", "john@mail.com", "1990-03-15", "Prefers mornings"],
    line: "Row",
    reason: "Why it wasn't imported",
    reasons: { name: "No name", phone: "Check the mobile number", email: "Check the email", birthDate: "Check the birth date", existed: "Already a client (same mobile)", duplicated: "Repeats another row's mobile" },
  },
};

const error = (status: number, code: string, message: string) => HttpResponse.json({ code, message }, { status });
const notFound = () => error(404, "not_found", "Esa importación no existe.");
const fileGone = () => error(410, "gone", "El archivo ya no está guardado. Vuelve a subirlo.");
const text = (value: unknown): string => (typeof value === "string" ? value.trim() : "");
const bodyOf = async (request: StrictRequest<DefaultBodyType>): Promise<Record<string, unknown>> => {
  const body: unknown = await request.json().catch(() => null);
  return body && typeof body === "object" ? (body as Record<string, unknown>) : {};
};
const langOf = (request: Request): Lang => (new URL(request.url).searchParams.get("lang") === "en" ? "en" : "es");
const xlsx = (data: ArrayBuffer) => new HttpResponse(data, { headers: { "content-type": XLSX_TYPE } });

/** Quien importa tiene la casilla «Importar clientes» de su rol. */
function guard(request: Request): { session: MockSession } | { denied: Response } {
  const session = sessionOf(request);
  if (!session) return { denied: unauthorized() };
  return allows(session, "import-clients", "active") ? { session } : { denied: forbidden() };
}

const imports = (): readonly MockCustomerImport[] => db.customers.imports ?? [];
const findImport = (id: unknown) => imports().find((item) => item.id === id);
function saveImport(next: MockCustomerImport): MockCustomerImport {
  const rest = imports();
  db.customers = { ...db.customers, imports: rest.some((item) => item.id === next.id) ? rest.map((item) => (item.id === next.id ? next : item)) : [next, ...rest] };
  db.persist();
  return next;
}
const view = (item: MockCustomerImport) => ({ ...item, existedRows: undefined, undone: item.undone === true });

/** El indicativo del país de la sucursal: es el que casi siempre les toca a los celulares sin él. */
function suggestedPrefix(branchId: string): string {
  const country = packCountryOf(branchCountry(branchId));
  return PHONE_COUNTRIES.find((item) => item.code === country)?.dialCode ?? "+1";
}

const mapOf = (item: MockCustomerImport) => columnMapOf(item.columns, item.mapping);
const parsedCache = new WeakMap<Sheet, { key: string; rows: ParsedRow[] }>();
/** Las filas ya leídas con sus columnas y su indicativo; se guardan para no releer 25.000 en cada tanda. */
function parsedOf(item: MockCustomerImport, sheet: Sheet): ParsedRow[] {
  const prefix = item.phonePrefix ?? suggestedPrefix(item.branchId);
  const key = JSON.stringify([item.mapping, prefix]);
  const cached = parsedCache.get(sheet);
  if (cached?.key === key) return cached.rows;
  const rows = parseRows(sheet.slice(1), mapOf(item), prefix);
  parsedCache.set(sheet, { key, rows });
  return rows;
}

/** Los celulares que ya son de un cliente, sin contar los de la misma importación. */
const knownPhones = (importId?: string): Set<string> =>
  new Set(
    db.calendar.clients
      .filter((client) => {
        const profile = profileOf(client);
        return !profile.deleted && (importId === undefined || profile.importBatch !== importId);
      })
      .map((client) => phoneKey(client.phone))
  );

const columnKey = (index: number): string => (index < 26 ? "" : String.fromCharCode(64 + Math.floor(index / 26))) + String.fromCharCode(65 + (index % 26));

const sampleOf = (item: ParsedRow) => ({ line: item.line, name: item.row.name, phone: item.row.phone, email: item.row.email, birthDate: item.row.birthDate });

function reviewOf(rows: readonly ParsedRow[], known: ReadonlySet<string>) {
  const ready = rows.filter((item) => item.kind === "ready");
  const existed = ready.filter((item) => known.has(phoneKey(item.phone)));
  const invalid = rows.filter((item) => item.kind === "invalid");
  const reasons = [...new Set(invalid.map((item) => item.reason))].map((code) => {
    const matches = invalid.filter((item) => item.reason === code);
    return { code, count: matches.length, samples: matches.slice(0, REVIEW_SAMPLES).map(sampleOf) };
  });
  const linesByPhone = new Map<string, { phone: string; lines: number[] }>();
  for (const item of rows) {
    if (item.kind === "invalid") continue;
    const key = phoneKey(item.phone);
    const group = linesByPhone.get(key);
    linesByPhone.set(key, group ? { ...group, lines: [...group.lines, item.line] } : { phone: item.phone, lines: [item.line] });
  }
  const groups = [...linesByPhone.values()].filter((group) => group.lines.length > 1).sort((a, b) => b.lines.length - a.lines.length);
  const duplicated = rows.filter((item) => item.kind === "duplicated").length;
  return {
    ready: ready.length - existed.length,
    existed: existed.length,
    duplicated,
    invalid: invalid.length,
    reasons: reasons.sort((a, b) => b.count - a.count),
    existedSamples: existed.slice(0, REVIEW_SAMPLES).map(sampleOf),
    duplicateGroups: { total: groups.length, samples: groups.slice(0, REVIEW_SAMPLES) },
    preview: ready.filter((item) => !known.has(phoneKey(item.phone))).slice(0, SAMPLES).map((item) => ({ ...sampleOf(item), phone: item.phone })),
  };
}

/** Guarda los clientes de una tanda de una sola vez: de uno en uno, 25.000 copiarían la base 25.000 veces. */
function insertClients(item: MockCustomerImport, rows: readonly ParsedRow[]): void {
  const now = new Date().toISOString();
  const idOf = (row: ParsedRow) => `cli_${item.id}_${row.line}`;
  const clients = rows.map(
    (row): MockClient => ({
      id: idOf(row),
      name: row.row.name,
      phone: row.phone,
      type: "new",
      visits: 0,
      cancellations: 0,
      noShows: 0,
      lastVisitAt: null,
      preferredBarberId: null,
      visitEveryDays: null,
      notes: row.row.note ? [{ id: `note_${item.id}_${row.line}`, kind: "note", text: row.row.note.slice(0, NOTE_MAX), createdAt: now }] : [],
      avatarUrl: null,
    })
  );
  const profiles = Object.fromEntries(
    rows.map((row): [string, MockCustomerProfile] => [
      idOf(row),
      { email: row.row.email, branchId: item.branchId, country: "", state: "", city: "", address: "", zipcode: "", birthDate: row.row.birthDate || null, onlineOnly: false, blocked: false, createdAt: now, guests: [], importBatch: item.id },
    ])
  );
  db.calendar.clients = [...db.calendar.clients, ...clients];
  db.customers = { ...db.customers, profiles: { ...db.customers.profiles, ...profiles } };
}

const TOTAL_KEYS = ["inserted", "existed", "duplicated", "invalid", "failed"] as const;

export const customerImportHandlers = [
  /** El historial de toda la empresa, con sus totales. */
  http.get(`${BASE}/customers/import`, async ({ request }) => {
    await delay(LATENCY_MS);
    const access = guard(request);
    if ("denied" in access) return access.denied;
    const started = imports().filter((item) => item.status === "running" || item.status === "finished");
    const totals = Object.fromEntries(TOTAL_KEYS.map((key) => [key, started.reduce((sum, item) => sum + item[key], 0)]));
    return HttpResponse.json({ items: started.map(view), totals: { imports: started.length, ...totals } });
  }),

  /** Las que quedaron a medias. */
  http.get(`${BASE}/customers/import/resumable`, async ({ request }) => {
    await delay(LATENCY_MS);
    const access = guard(request);
    if ("denied" in access) return access.denied;
    return HttpResponse.json({ items: imports().filter((item) => item.status !== "finished").map(view) });
  }),

  http.get(`${BASE}/customers/import/template`, async ({ request }) => {
    await delay(LATENCY_MS);
    const access = guard(request);
    if ("denied" in access) return access.denied;
    const words = FILE_TEXT[langOf(request)];
    return xlsx(await writeSheet(words.sheet, [words.template, words.example]));
  }),

  http.post(`${BASE}/customers/import/analyze`, async ({ request }) => {
    await delay(LATENCY_MS);
    const access = guard(request);
    if ("denied" in access) return access.denied;
    const form = await request.formData().catch(() => null);
    const file = form?.get("file");
    if (!file || typeof file === "string") return error(422, "validation", "Sube un archivo de Excel o CSV.");
    if (file.size > MAX_FILE_BYTES) return error(422, "validation", "El archivo pesa más de 10 MB. Divídelo en partes.");
    const sheet = await readSheet(file.name, new Uint8Array(await file.arrayBuffer()));
    if (!sheet) return error(422, "validation", "No se pudo leer el archivo. Sube un .xlsx, .xls o .csv.");
    if (sheet.length < 2) return error(422, "validation", "El archivo no tiene filas de clientes.");
    if (sheet.length - 1 > MAX_IMPORT_ROWS) return error(422, "validation", "El archivo tiene más de 25.000 filas. Divídelo en partes.");
    const header = sheet[0];
    const guessed = guessColumns(header);
    const suggestedAt = (index: number): ImportField | null => IMPORT_FIELDS.find((field) => guessed[field] === index) ?? null;
    const columns = header.map((name, index) => ({
      key: columnKey(index),
      name,
      samples: sheet
        .slice(1)
        .slice(0, SAMPLES)
        // Con los vacíos: el ejemplo N de cada columna es la misma fila.
        .map((row) => row[index] ?? ""),
      suggested: suggestedAt(index),
    }));
    const item: MockCustomerImport = {
      id: `imp_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
      branchId: text(form?.get("branchId")) || "ma",
      fileName: file.name,
      status: "analyzed",
      createdAt: new Date().toISOString(),
      by: access.session.account.user.name,
      total: sheet.length - 1,
      columns,
      mapping: Object.fromEntries(columns.map((column) => [column.key, column.suggested])),
      phonePrefix: null,
      processed: 0,
      inserted: 0,
      existed: 0,
      duplicated: 0,
      invalid: 0,
      failed: 0,
      existedRows: [],
    };
    saveSheet(item.id, sheet);
    return HttpResponse.json(view(saveImport(item)), { status: 201 });
  }),

  http.put(`${BASE}/customers/import/:id/mapping`, async ({ request, params }) => {
    await delay(LATENCY_MS);
    const access = guard(request);
    if ("denied" in access) return access.denied;
    const item = findImport(params.id);
    if (!item) return notFound();
    if (item.status === "running" || item.status === "finished") return error(409, "conflict", "Esta importación ya empezó.");
    const sheet = sheetOf(item.id);
    if (!sheet) return fileGone();
    const input = (await bodyOf(request)).mapping;
    const given = input && typeof input === "object" ? (input as Record<string, unknown>) : {};
    const mapping = Object.fromEntries(item.columns.map((column) => [column.key, IMPORT_FIELDS.find((field) => field === given[column.key]) ?? null]));
    const used = Object.values(mapping).filter(Boolean);
    if (new Set(used).size !== used.length) return error(422, "validation", "Cada dato sale de una sola columna.");
    const map = columnMapOf(item.columns, mapping);
    if (map.phone === undefined || (map.name === undefined && map.firstName === undefined)) return error(422, "validation", REQUIRED_HINT);
    const phones = sheet.slice(1).map((row) => row[map.phone as number] ?? "").filter(Boolean);
    const prefixed = phones.filter(hasPrefix).length;
    const saved = saveImport({ ...item, mapping, status: "mapped" });
    return HttpResponse.json({ import: view(saved), phones: { withPrefix: prefixed, withoutPrefix: phones.length - prefixed }, suggestedPrefix: item.phonePrefix ?? suggestedPrefix(item.branchId) });
  }),

  http.put(`${BASE}/customers/import/:id/decisions`, async ({ request, params }) => {
    await delay(LATENCY_MS);
    const access = guard(request);
    if ("denied" in access) return access.denied;
    const item = findImport(params.id);
    if (!item) return notFound();
    if (item.status === "running" || item.status === "finished") return error(409, "conflict", "Esta importación ya empezó.");
    const phonePrefix = text((await bodyOf(request)).phonePrefix);
    if (!PHONE_COUNTRIES.some((country) => country.dialCode === phonePrefix)) return error(422, "validation", "Elige el país de los celulares.");
    return HttpResponse.json(view(saveImport({ ...item, phonePrefix, status: "mapped" })));
  }),

  /** Qué va a pasar, sin guardar a nadie. */
  http.post(`${BASE}/customers/import/:id/preview`, async ({ request, params }) => {
    await delay(LATENCY_MS);
    const access = guard(request);
    if ("denied" in access) return access.denied;
    const item = findImport(params.id);
    if (!item) return notFound();
    if (item.status !== "mapped" && item.status !== "validated") return error(409, "conflict", "Primero di qué columna es cada dato.");
    const sheet = sheetOf(item.id);
    if (!sheet) return fileGone();
    const review = reviewOf(parsedOf(item, sheet), knownPhones());
    saveImport({ ...item, status: "validated" });
    return HttpResponse.json(review);
  }),

  http.post(`${BASE}/customers/import/:id/start`, async ({ request, params }) => {
    await delay(LATENCY_MS);
    const access = guard(request);
    if ("denied" in access) return access.denied;
    const item = findImport(params.id);
    if (!item) return notFound();
    if (item.status === "running") return HttpResponse.json(view(item));
    if (item.status !== "validated") return error(409, "conflict", "Revisa el archivo antes de importar.");
    if (!sheetOf(item.id)) return fileGone();
    return HttpResponse.json(view(saveImport({ ...item, status: "running" })));
  }),

  /** Una tanda. Si llega repetida (una respuesta que se perdió), no guarda dos veces: dice por dónde va. */
  http.post(`${BASE}/customers/import/:id/chunk`, async ({ request, params }) => {
    await delay(CHUNK_LATENCY_MS);
    const access = guard(request);
    if ("denied" in access) return access.denied;
    const input = await bodyOf(request);
    const item = findImport(params.id);
    if (!item) return notFound();
    if (item.status === "finished") return HttpResponse.json(view(item));
    if (item.status !== "running") return error(409, "conflict", "Esta importación no ha empezado.");
    if (input.offset !== item.processed) return HttpResponse.json(view(item));
    const sheet = sheetOf(item.id);
    if (!sheet) return fileGone();
    const limit = Math.min(MAX_CHUNK, Math.max(1, typeof input.limit === "number" ? Math.floor(input.limit) : DEFAULT_CHUNK));
    const rows = parsedOf(item, sheet).slice(item.processed, item.processed + limit);
    const known = knownPhones(item.id);
    const ready = rows.filter((row) => row.kind === "ready");
    const existed = ready.filter((row) => known.has(phoneKey(row.phone)));
    const fresh = ready.filter((row) => !known.has(phoneKey(row.phone)));
    insertClients(item, fresh);
    const processed = item.processed + rows.length;
    const next = saveImport({
      ...item,
      processed,
      inserted: item.inserted + fresh.length,
      existed: item.existed + existed.length,
      duplicated: item.duplicated + rows.filter((row) => row.kind === "duplicated").length,
      invalid: item.invalid + rows.filter((row) => row.kind === "invalid").length,
      existedRows: [...item.existedRows, ...existed.map((row) => row.line)],
      status: processed >= item.total ? "finished" : "running",
    });
    return HttpResponse.json(view(next));
  }),

  /** Lo que no entró, en Excel: las columnas del archivo, la fila y el motivo, para corregirlo y volver a subirlo. */
  http.get(`${BASE}/customers/import/:id/report`, async ({ request, params }) => {
    await delay(LATENCY_MS);
    const access = guard(request);
    if ("denied" in access) return access.denied;
    const item = findImport(params.id);
    if (!item) return notFound();
    const sheet = sheetOf(item.id);
    if (!sheet) return fileGone();
    const words = FILE_TEXT[langOf(request)];
    const existed = new Set(item.existedRows);
    const lines = parsedOf(item, sheet)
      .slice(0, item.processed)
      .flatMap((row) => {
        const reason = row.kind === "invalid" ? row.reason : row.kind === "duplicated" ? "duplicated" : existed.has(row.line) ? "existed" : null;
        return reason ? [[...item.columns.map((_, index) => sheet[row.line - 1][index] ?? ""), String(row.line), words.reasons[reason]]] : [];
      });
    return xlsx(await writeSheet(words.sheet, [[...item.columns.map((column) => column.name), words.line, words.reason], ...lines]));
  }),

  /** Deshacer: borra los clientes que trajo y que aún no tienen citas; los que ya tienen, se quedan. */
  http.post(`${BASE}/customers/import/:id/undo`, async ({ request, params }) => {
    await delay(LATENCY_MS);
    const access = guard(request);
    if ("denied" in access) return access.denied;
    const item = findImport(params.id);
    if (!item) return notFound();
    const batch = db.calendar.clients.filter((client) => profileOf(client).importBatch === item.id);
    const withAppointments = new Set(db.calendar.appointments.map((appointment) => appointment.clientId));
    const removable = new Set(batch.filter((client) => !withAppointments.has(client.id)).map((client) => client.id));
    db.calendar.clients = db.calendar.clients.filter((client) => !removable.has(client.id));
    db.customers = { ...db.customers, profiles: Object.fromEntries(Object.entries(db.customers.profiles).filter(([id]) => !removable.has(id))) };
    // Una a medias también se cierra: seguirla volvería a traer lo que se acaba de quitar.
    saveImport({ ...item, status: "finished", undone: true });
    return HttpResponse.json({ removed: removable.size, kept: batch.length - removable.size });
  }),

  /** Descartar una que no ha empezado. Si ya guardó clientes, se deshace. */
  http.delete(`${BASE}/customers/import/:id`, async ({ request, params }) => {
    await delay(LATENCY_MS);
    const access = guard(request);
    if ("denied" in access) return access.denied;
    const item = findImport(params.id);
    if (!item) return notFound();
    if (item.status === "running" || item.status === "finished") return error(409, "conflict", "Esta importación ya empezó: solo se puede deshacer.");
    dropSheet(item.id);
    db.customers = { ...db.customers, imports: imports().filter((other) => other.id !== item.id) };
    db.persist();
    return new HttpResponse(null, { status: 204 });
  }),
];
