import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { summarize } from "@/features/transactions/accountSummary";
import { accountSchema } from "@/features/transactions/types";
import { uploadFile, useNativeMultipart } from "@/test/multipart";
import { visitLedgerOf } from "../customers/visitLedger";
import { db } from "../db";
import { memberName } from "../team/seed";
import { importBarbers } from "./importRows";

const TOKEN = "mock-acc_admin-test";
const headers = { authorization: `Bearer ${TOKEN}` };
const call = async (path: string, method = "GET", body?: unknown) => {
  const response = await fetch(`http://localhost/api${path}`, { method, headers: { ...headers, "content-type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) });
  return { status: response.status, body: await response.json() };
};
const step = (id: string, name: string, method = "POST", body: unknown = {}) => call(`/transactions/import/${id}/${name}`, method, body);
const analyze = async (rows: readonly (readonly string[])[], name = "ventas.csv") => {
  const form = new FormData();
  form.append("branchId", "ma");
  form.append("file", uploadFile(name, rows.map((row) => row.join(";")).join("\n")));
  const response = await fetch("http://localhost/api/transactions/import/analyze", { method: "POST", headers, body: form });
  return { status: response.status, body: await response.json() };
};
const HEADER = ["Fecha", "Total", "Celular", "Cliente", "Servicio", "Barbero", "Metodo de pago", "Comision"];
const barber = () => importBarbers("ma")[0];
const service = () => db.services.items[0];
const known = () => db.calendar.clients.find((client) => client.id === "cli_029")!;
/** Conocido, nuevo dos veces, sin celular, fecha rota, futura y total roto. */
const rows = () => [
  HEADER,
  ["2026-03-10 14:30", "45", known().phone, known().name, service().name, memberName(barber()), "Efectivo", "20"],
  ["2026-03-11", "30", "6175550199", "Nora Nueva", "Corte raro", "Don Nadie", "Bono", ""],
  ["2026-03-12", "30", "6175550199", "Nora Nueva", "", "", "", ""],
  ["2026-03-13", "25", "", "Sin Celular", "", "", "", ""],
  ["pronto", "25", "6175550188", "Fecha Rota", "", "", "", ""],
  ["2099-01-01", "25", "6175550187", "Del Futuro", "", "", "", ""],
  ["2026-03-14", "gratis", "6175550186", "Total Roto", "", "", "", ""],
];
const decisions = (draft: Record<string, unknown> = {}) => ({ createClients: true, noPhone: "generic", defaultBarberId: importBarbers("ma")[1].id, defaultServiceId: service().id, ...draft });

async function ready(sheet = rows(), draft: Record<string, unknown> = {}) {
  const { body: item } = await analyze(sheet);
  const mapping = (await step(item.id, "mapping", "PUT", { mapping: item.mapping })).body;
  const decided = await step(item.id, "decisions", "PUT", decisions(draft));
  const review = await step(item.id, "preview");
  return { id: item.id as string, mapping, decided, review: review.body };
}
async function load(id: string, limit = 3) {
  let { body: item } = await step(id, "start");
  while (item.status === "running") item = (await step(id, "chunk", "POST", { offset: item.processed, limit })).body;
  return item;
}

describe("importar ventas", () => {
  beforeEach(async () => {
    await useNativeMultipart();
    db.reset();
    db.sessions.set(TOKEN, "acc_admin");
  });
  afterEach(() => vi.unstubAllGlobals());

  test("sin la casilla del rol no se importa", async () => {
    const response = await fetch("http://localhost/api/transactions/import/analyze", { method: "POST", body: new FormData() });
    expect(response.status).toBe(401);
  });

  test("un archivo vacío o que no es una hoja se rechaza", async () => {
    expect((await analyze([HEADER])).status).toBe(422);
    expect((await analyze([["no soy un Excel"]], "ventas.xlsx")).status).toBe(422);
  });

  test("las columnas dicen cuántos nombres coinciden y con qué se puede completar", async () => {
    const { mapping } = await ready();
    expect(mapping.barbers).toEqual({ total: 2, known: 1, unknown: ["Don Nadie"] });
    expect(mapping.services).toEqual({ total: 2, known: 1, unknown: ["Corte raro"] });
    expect(mapping.phones.missing).toBe(1);
    expect(mapping.canCreateClients).toBe(true);
    expect(mapping.options.barbers.length).toBeGreaterThan(0);
  });

  test("sin fecha o total, o sin decidir qué hacer sin celular, no se sigue", async () => {
    const { body: item } = await analyze(rows());
    expect((await step(item.id, "mapping", "PUT", { mapping: { A: "date" } })).status).toBe(422);
    await step(item.id, "mapping", "PUT", { mapping: item.mapping });
    expect((await step(item.id, "decisions", "PUT", decisions({ noPhone: null }))).status).toBe(422);
    expect((await step(item.id, "decisions", "PUT", decisions({ defaultBarberId: "" }))).status).toBe(422);
    expect((await step(item.id, "start")).status).toBe(409);
  });

  test("revisar no guarda nada y dice qué entra, cuánto suma y qué no", async () => {
    const clients = db.calendar.clients.length;
    const { review } = await ready();
    expect(review).toMatchObject({ ready: 4, amount: 130, from: "2026-03-10", to: "2026-03-13", newClients: 1, knownClients: 1, withoutClient: 1, invalid: 3 });
    expect(review.reasons).toEqual([{ code: "date", count: 1, lines: [6] }, { code: "future", count: 1, lines: [7] }, { code: "total", count: 1, lines: [8] }]);
    expect(db.calendar.clients.length).toBe(clients);
    expect(db.salesImport.sales).toHaveLength(0);
  });

  test("cambiar una opción obliga a revisar otra vez", async () => {
    const { id } = await ready();
    await step(id, "decisions", "PUT", decisions({ noPhone: "skip" }));
    expect((await step(id, "start")).status).toBe(409);
    expect((await step(id, "preview")).body).toMatchObject({ ready: 3, skipped: { count: 1, lines: [5] } });
    expect((await step(id, "start")).status).toBe(200);
  });

  test("carga con las cifras de la revisión, y una tanda repetida no guarda dos veces", async () => {
    const { id, review } = await ready();
    await step(id, "start");
    await step(id, "chunk", "POST", { offset: 0, limit: 3 });
    const repeated = await step(id, "chunk", "POST", { offset: 0, limit: 3 });
    expect(repeated.body).toMatchObject({ processed: 3, inserted: 3 });
    const done = await load(id);
    expect(done).toMatchObject({ status: "finished", processed: 7, inserted: review.ready, newClients: 1, invalid: 3, from: "2026-03-10", to: "2026-03-13" });
    // La misma persona en dos tandas es un solo cliente.
    expect(db.calendar.clients.filter((client) => client.name === "Nora Nueva")).toHaveLength(1);
  });

  test("subir el mismo archivo otra vez no repite ventas; dos iguales del mismo archivo sí entran", async () => {
    const twin = ["2026-03-10", "20", "", "", "", "", "", ""];
    const sheet = [HEADER, twin, twin];
    await load((await ready(sheet)).id);
    expect(db.salesImport.sales).toHaveLength(2);
    expect((await ready(sheet)).review).toMatchObject({ ready: 0, duplicated: { count: 2 } });
  });

  test("con número de venta, el repetido dentro del archivo se dice y no entra", async () => {
    const { review } = await ready([["Fecha", "Total", "Factura"], ["2026-03-10", "20", "F-1"], ["2026-03-11", "30", "F-1"]]);
    expect(review).toMatchObject({ ready: 1, duplicated: { count: 1, lines: [3] } });
  });

  test("salen en la lista con su marca, no suman al periodo y no tocan agenda ni caja", async () => {
    const before = { appointments: db.calendar.appointments.length, sales: db.calendar.sales.length };
    await load((await ready()).id);
    // Se mira antes de pedir la lista: consultar un día siembra sus citas de demostración.
    expect({ appointments: db.calendar.appointments.length, sales: db.calendar.sales.length }).toEqual(before);
    const range = "/transactions?branchId=ma&from=2026-03-10&to=2026-03-13";
    const { body } = await call(range);
    const { summary } = (await call(`${range}&limit=1`)).body;
    const accounts = body.items.map((item: unknown) => accountSchema.parse(item));
    const imported = accounts.filter((item: { imported?: unknown }) => item.imported);
    expect(imported).toHaveLength(4);
    expect(summary).toMatchObject(summarize(accounts.filter((item: { imported?: unknown }) => !item.imported)));
    const first = imported.find((item: { total: number }) => item.total === 45);
    expect(first).toMatchObject({ barberId: barber().id, method: "cash", appointmentId: null, imported: { dayOnly: false, barberEarning: 20, barberInFile: null } });
    const unknown = imported.find((item: { imported: { methodInFile: string | null } }) => item.imported.methodInFile === "Bono");
    expect(unknown).toMatchObject({ method: null, imported: { dayOnly: true, barberInFile: "Don Nadie", serviceInFile: "Corte raro" } });
  });

  test("pedir solo las importadas las trae aunque la lista vaya cortada, con las cifras de todo el periodo", async () => {
    await load((await ready()).id);
    const range = "/transactions?branchId=ma&from=2026-03-10&to=2026-03-13";
    const all = (await call(range)).body;
    const cut = (await call(`${range}&limit=2&origin=imported`)).body;
    expect(cut).toMatchObject({ total: all.total, matching: 4, imported: 4 });
    expect(cut.items).toHaveLength(2);
    expect(cut.items.every((item: { imported?: unknown }) => item.imported)).toBe(true);
    expect(cut.summary).toMatchObject(summarize(all.items));
    expect((await call(`${range}&origin=app`)).body.matching).toBe(all.total - 4);
  });

  test("cuentan como visitas del cliente, y el nuevo ya no figura como nuevo", async () => {
    const visits = visitLedgerOf(known(), "ma").length;
    await load((await ready()).id);
    const ledger = visitLedgerOf(known(), "ma");
    expect(ledger).toHaveLength(visits + 1);
    expect(ledger.find((visit) => visit.imported)).toMatchObject({ status: "completed", total: 45, requestedBarberId: barber().id });
    const created = db.calendar.clients.find((client) => client.name === "Nora Nueva")!;
    expect(created.type).toBe("retained");
    expect(visitLedgerOf(created, "ma").filter((visit) => visit.imported)).toHaveLength(2);
  });
});
