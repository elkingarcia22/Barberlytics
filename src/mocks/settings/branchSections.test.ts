import { beforeEach, describe, expect, test } from "vitest";
import { db } from "../db";
import { shop } from "../booking/logic";

const OWNER = "mock-acc_admin-sections";
const ADMIN = "mock-acc_manager-sections";
const call = (path: string, init: RequestInit = {}, token = OWNER) => fetch(`http://localhost/api${path}`, { ...init, headers: { "content-type": "application/json", authorization: `Bearer ${token}` } });
const send = (method: string, body: unknown): RequestInit => ({ method, body: JSON.stringify(body) });

describe("ajustes por sucursal", () => {
  beforeEach(() => {
    db.reset();
    db.sessions.set(OWNER, "acc_admin");
    db.sessions.set(ADMIN, "acc_manager");
  });

  test("lo que guarda una sucursal no toca a las demás, y se puede volver a lo del negocio", async () => {
    const general = await (await call("/settings/booking")).json();
    const saved = await call("/settings/booking?branchId=nc", send("PUT", { ...general, cancelHours: 48 }));
    expect(saved.status).toBe(200);
    expect((await (await call("/settings/booking?branchId=nc")).json()).cancelHours).toBe(48);
    expect((await (await call("/settings/booking?branchId=ma")).json()).cancelHours).toBe(general.cancelHours);
    expect((await (await call("/settings/booking/branches")).json()).branchIds).toEqual(["nc"]);
    const view = shop();
    expect(view.cancelHours).toBe(general.cancelHours);
    expect(view.branches.find((branch) => branch.id === "nc")?.rules.cancelHours).toBe(48);
    expect((await (await call("/settings/booking?branchId=nc", { method: "DELETE" })).json()).cancelHours).toBe(general.cancelHours);
    expect((await (await call("/settings/booking/branches")).json()).branchIds).toEqual([]);
  });

  test("los datos de la empresa son de todo el negocio y una sucursal que no existe no tiene ajustes", async () => {
    const company = await (await call("/settings/company")).json();
    expect((await call("/settings/company?branchId=nc", send("PUT", company))).status).toBe(422);
    const tips = await (await call("/settings/tips")).json();
    expect((await call("/settings/tips?branchId=nope", send("PUT", tips))).status).toBe(404);
  });
});

describe("sucursales", () => {
  beforeEach(() => {
    db.reset();
    db.sessions.set(OWNER, "acc_admin");
    db.sessions.set(ADMIN, "acc_manager");
  });

  test("la ficha cuenta clientes, equipo y licencia", async () => {
    const summary = await (await call("/settings/branches/ma/summary")).json();
    expect(summary.customers).toBeGreaterThan(0);
    expect(summary.team).toBeGreaterThan(0);
    expect(summary.licenseUntil).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  test("desactivarla la saca de la reserva; la última activa no se puede apagar y es cosa del dueño", async () => {
    expect((await call("/settings/branches/nc/status", send("POST", { status: "inactive" }), ADMIN)).status).toBe(403);
    expect((await call("/settings/branches/nc/status", send("POST", { status: "inactive" }))).status).toBe(200);
    expect(shop().branches.map((branch) => branch.id)).not.toContain("nc");
    for (const id of ["ri", "ut"]) await call(`/settings/branches/${id}/status`, send("POST", { status: "inactive" }));
    expect((await call("/settings/branches/ma/status", send("POST", { status: "inactive" }))).status).toBe(409);
  });

  test("hasta cinco fotos y un enlace de mapa completo", async () => {
    const [branch] = (await (await call("/settings/lists/branches")).json()).items;
    const patch = (body: unknown) => call("/settings/lists/branches/ma", send("PATCH", { ...branch, ...(body as object) }));
    expect((await patch({ googleMaps: "maps" })).status).toBe(422);
    expect((await patch({ photos: Array.from({ length: 6 }, () => "https://x.test/a.jpg") })).status).toBe(422);
    expect((await patch({ googleMaps: "https://maps.app.goo.gl/abc", photos: ["https://x.test/a.jpg"] })).status).toBe(200);
    expect(shop().branches.find((item) => item.id === "ma")?.imageUrl).toBe("https://x.test/a.jpg");
  });

  test("«Todas» en transacciones y gastos: del dueño, y junta las de cada sucursal", async () => {
    const accounts = async (branchId: string) => (await (await call(`/transactions?branchId=${branchId}&from=2026-09-14&to=2026-09-15`)).json()).total as number;
    const each = await Promise.all(["ma", "nc", "ri", "ut"].map(accounts));
    expect(await accounts("all")).toBe(each.reduce((sum, value) => sum + value, 0));
    expect((await call("/transactions?branchId=all&from=2026-09-14&to=2026-09-15", {}, ADMIN)).status).toBe(403);
    const expenses = (await (await call("/expenses?branchId=all")).json()).items as { branchId: string }[];
    expect(expenses.length).toBeGreaterThanOrEqual(((await (await call("/expenses?branchId=ma")).json()).items as unknown[]).length);
    db.settings.lists.branches = db.settings.lists.branches.map((item) => (item.id === "ut" ? { ...item, currency: "COP" } : item));
    expect((await call("/expenses?branchId=all")).status).toBe(409);
  }, 30_000);
});
