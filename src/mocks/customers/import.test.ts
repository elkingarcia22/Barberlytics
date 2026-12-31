import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { uploadFile, useNativeMultipart } from "@/test/multipart";
import { db } from "../db";
import { withPrefix } from "./importRows";
import { MAX_IMPORT_ROWS, readSheet, writeSheet } from "./importSheet";

const TOKEN = "mock-acc_admin-test";
const headers = { authorization: `Bearer ${TOKEN}` };
const api = async (path: string, method = "GET", body?: unknown) => {
  const response = await fetch(`http://localhost/api/customers/import${path}`, { method, headers: { ...headers, "content-type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) });
  return { status: response.status, body: response.status === 204 ? null : await response.json() };
};
const analyze = async (name: string, data: string | ArrayBuffer | Uint8Array) => {
  const form = new FormData();
  form.append("branchId", "ma");
  form.append("file", uploadFile(name, data));
  const response = await fetch("http://localhost/api/customers/import/analyze", { method: "POST", headers, body: form });
  return { status: response.status, body: await response.json() };
};
const HEADER = ["Nombre", "Apellido", "Celular", "Correo"];
const existingPhone = () => db.calendar.clients.find((client) => client.id === "cli_029")!.phone;
const rows = () => [
  HEADER,
  ["Ana", "Ruiz", "(617) 555-0199", "ana@x.com"],
  ["Ana", "Repetida", "617 555 0199", ""],
  ["", "", "6175550198", ""],
  ["Ya", "Existe", existingPhone(), ""],
  ["Mal", "Correo", "6175550197", "no-es-correo"],
  ["Corto", "Número", "12345", ""],
];
/** Deja una importación lista para cargar. */
async function ready(sheet: string[][]) {
  const { body } = await analyze("clientes.xlsx", await writeSheet("Hoja", sheet));
  await api(`/${body.id}/mapping`, "PUT", { mapping: body.mapping });
  const review = await api(`/${body.id}/preview`, "POST", {});
  return { id: body.id as string, review: review.body };
}

describe("importar clientes", () => {
  beforeEach(async () => {
    await useNativeMultipart();
    db.reset();
    db.sessions.set(TOKEN, "acc_admin");
  });
  afterEach(() => vi.unstubAllGlobals());

  test("el celular lleva el indicativo del país elegido y el largo que pide cada uno", () => {
    expect(withPrefix("300 123 4567", "+57")).toBe("+573001234567");
    expect(withPrefix("573001234567", "+57")).toBe("+573001234567");
    expect(withPrefix("(617) 555-0100", "+1")).toBe("+16175550100");
    expect(withPrefix("+57 300 123 4567", "+1")).toBe("+573001234567");
    expect(withPrefix("0057 300 123 4567", "+1")).toBe("+573001234567");
    expect(withPrefix("12345", "+1")).toBeNull();
  });

  test("lee Excel nuevo, Excel antiguo y CSV de Windows sin perder tildes, números largos ni fechas", async () => {
    const { utils, write } = await import("xlsx");
    const book = utils.book_new();
    utils.book_append_sheet(book, utils.aoa_to_sheet([["Nombre", "Celular", "Cumpleaños"], ["Peña", 573001234567, new Date(Date.UTC(1990, 2, 15))]], { UTC: true }), "Hoja");
    for (const [name, bookType] of [["a.xlsx", "xlsx"], ["a.xls", "biff8"]] as const) {
      const sheet = await readSheet(name, new Uint8Array(write(book, { type: "array", bookType })));
      expect(sheet).toEqual([["Nombre", "Celular", "Cumpleaños"], ["Peña", "573001234567", "1990-03-15"]]);
    }
    const windows = Uint8Array.from("Nombre;Celular\nPe\u00f1a;300", (char) => char.charCodeAt(0));
    expect(await readSheet("a.csv", windows)).toEqual([["Nombre", "Celular"], ["Peña", "300"]]);
    expect(await readSheet("a.xlsx", new TextEncoder().encode("no soy un Excel"))).toBeNull();
  });

  test("revisar no guarda a nadie y separa repetidos, ya clientes e inválidos con su fila", async () => {
    const before = db.calendar.clients.length;
    const { review } = await ready(rows());
    expect(review).toMatchObject({ ready: 1, existed: 1, duplicated: 1, invalid: 3 });
    expect(review.reasons.map((item: { code: string; samples: { line: number }[] }) => [item.code, item.samples[0].line]).sort()).toEqual([["email", 6], ["name", 4], ["phone", 7]]);
    expect(review.duplicateGroups).toEqual({ total: 1, samples: [{ phone: "+16175550199", lines: [2, 3] }] });
    expect(db.calendar.clients.length).toBe(before);
  });

  test("carga por tandas con las cifras de la revisión, una tanda repetida no guarda dos veces y se puede deshacer", async () => {
    const before = db.calendar.clients.length;
    const { id } = await ready(rows());
    await api(`/${id}/start`, "POST", {});
    const first = await api(`/${id}/chunk`, "POST", { offset: 0, limit: 2 });
    expect(first.body).toMatchObject({ processed: 2, inserted: 1, duplicated: 1, status: "running" });
    const repeated = await api(`/${id}/chunk`, "POST", { offset: 0, limit: 2 });
    expect(repeated.body).toMatchObject({ processed: 2, inserted: 1 });
    expect((await api("/resumable")).body.items).toHaveLength(1);
    expect((await api(`/${id}`, "DELETE")).status).toBe(409);
    const last = await api(`/${id}/chunk`, "POST", { offset: 2, limit: 50 });
    expect(last.body).toMatchObject({ processed: 6, inserted: 1, existed: 1, duplicated: 1, invalid: 3, failed: 0, status: "finished" });
    expect(db.calendar.clients.find((client) => client.phone === "+16175550199")?.name).toBe("Ana Ruiz");

    const history = (await api("")).body;
    expect(history.totals).toMatchObject({ imports: 1, inserted: 1, invalid: 3 });
    const report = await fetch(`http://localhost/api/customers/import/${id}/report`, { headers });
    const sheet = await readSheet("r.xlsx", new Uint8Array(await report.arrayBuffer()));
    expect(sheet?.map((row) => row.at(-1))).toEqual(["Por qué no entró", "Repite el celular de otra fila", "Sin nombre", "Ya era cliente (mismo celular)", "El correo está incompleto", "El celular no tiene los dígitos completos"]);

    expect((await api(`/${id}/undo`, "POST", {})).body).toEqual({ removed: 1, kept: 0 });
    expect(db.calendar.clients.length).toBe(before);
  });

  test("deshacer una a medias la cierra y conserva a quien ya tiene cita", async () => {
    const { id } = await ready([HEADER, ["Uno", "A", "6175550191", ""], ["Dos", "B", "6175550192", ""], ["Tres", "C", "6175550193", ""]]);
    await api(`/${id}/start`, "POST", {});
    await api(`/${id}/chunk`, "POST", { offset: 0, limit: 2 });
    const kept = db.calendar.clients.find((client) => client.phone === "+16175550191")!;
    db.calendar.appointments = [...db.calendar.appointments, { ...db.calendar.appointments[0], id: "apt_import", clientId: kept.id }];
    expect((await api(`/${id}/undo`, "POST", {})).body).toEqual({ removed: 1, kept: 1 });
    expect((await api("/resumable")).body.items).toHaveLength(0);
  });

  test("pide columnas obligatorias, rechaza lo que no se puede leer y lo que pasa del límite", async () => {
    const { body } = await analyze("a.csv", "Nombre,Otra\nAna,1");
    expect((await api(`/${body.id}/mapping`, "PUT", { mapping: body.mapping })).status).toBe(422);
    expect((await api(`/${body.id}`, "DELETE")).status).toBe(204);
    expect((await analyze("foto.xlsx", "no")).status).toBe(422);
    expect((await analyze("vacio.csv", "Nombre,Celular")).status).toBe(422);
    const many = `Nombre,Celular\n${"Ana,1\n".repeat(MAX_IMPORT_ROWS + 1)}`;
    expect((await analyze("grande.csv", many)).status).toBe(422);
  });

  test("sin el permiso de importar no se entra", async () => {
    db.sessions.set(TOKEN, "acc_barber");
    const { status } = await api("");
    expect([401, 403]).toContain(status);
  });
});
