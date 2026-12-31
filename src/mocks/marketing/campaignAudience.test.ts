import { beforeEach, describe, expect, test } from "vitest";
import { db } from "../db";
import { profileOf, saveProfile } from "../customers/handlers";

const OWNER = "mock-acc_admin-campaign-audience";
const call = (path: string, init: RequestInit = {}) => fetch(`http://localhost/api${path}`, { ...init, headers: { "content-type": "application/json", authorization: `Bearer ${OWNER}` } });
const post = (body: unknown) => ({ method: "POST", body: JSON.stringify(body) });
const BODY = "Hola {nombre}, te esperamos esta semana.";

async function clientIds(count: number): Promise<string[]> {
  const items: { id: string }[] = (await (await call("/customers-v2")).json()).items;
  return items.slice(0, count).map((item) => item.id);
}

describe("a quién va una campaña", () => {
  beforeEach(() => {
    db.reset();
    db.sessions.set(OWNER, "acc_admin");
  });

  test("quien tiene una queja sin resolver nunca la recibe; quien está en seguimiento, solo si se pide", async () => {
    // Arrange: los dos con permiso de promociones, para que no los saque otro motivo.
    const report: { items: { clientId: string; recovery: { status: string } | null }[] } = await (await call("/customers-v2/satisfaction")).json();
    const complained = new Set(report.items.filter((item) => item.recovery && item.recovery.status !== "resolved").map((item) => item.clientId));
    const queue: { items: { clientId: string }[] } = await (await call("/customers-v2/follow-ups?branchId=ma")).json();
    const withComplaint = [...complained][0];
    const inFollowUp = queue.items.find((item) => !complained.has(item.clientId))?.clientId;
    if (!withComplaint || !inFollowUp) throw new Error("La demo no trae una queja abierta o un caso de seguimiento");
    for (const id of [withComplaint, inFollowUp]) {
      const client = db.calendar.clients.find((item) => item.id === id)!;
      saveProfile(id, { ...profileOf(client), marketingConsent: { accepted: true, at: new Date().toISOString(), source: "app" } });
    }
    // Act
    const byDefault = await (await call("/campaigns/preview", post({ clientIds: [withComplaint, inFollowUp], body: BODY }))).json();
    const including = await (await call("/campaigns/preview", post({ clientIds: [withComplaint, inFollowUp], body: BODY, includeFollowUp: true }))).json();
    // Assert
    expect(byDefault.excluded).toMatchObject({ complaint: 1, followUp: 1 });
    expect(including.excluded).toMatchObject({ complaint: 1, followUp: 0 });
  });

  test("a los clientes marcados: la audiencia son esos, ni uno más", async () => {
    // Arrange
    const ids = await clientIds(4);
    // Act
    const response = await call("/campaigns/preview", post({ clientIds: ids, body: BODY }));
    // Assert
    expect(response.status).toBe(200);
    expect((await response.json()).audience).toBe(4);
  });

  test("los marcados que ya no existen no cuentan", async () => {
    // Arrange
    const ids = await clientIds(2);
    // Act
    const preview = await (await call("/campaigns/preview", post({ clientIds: [...ids, "cli_no_existe"], body: BODY }))).json();
    // Assert
    expect(preview.audience).toBe(2);
  });

  test("sin grupo, sin filtros y sin marcados no hay campaña: dice cómo elegir a quién", async () => {
    // Act
    const response = await call("/campaigns/preview", post({ filters: {}, clientIds: [], body: BODY }));
    // Assert
    expect(response.status).toBe(422);
    expect((await response.json()).fields.audience[0]).toMatch(/Elige a quién/);
  });

  test("la campaña a los marcados se manda solo a ellos (los que pueden recibirla)", async () => {
    // Arrange
    const ids = await clientIds(30);
    // Act
    const response = await call("/campaigns", post({ name: "Marcados a mano", clientIds: ids, body: BODY }));
    // Assert
    expect(response.status).toBe(201);
    const sent = db.customers.campaigns?.[0];
    expect(sent?.recipients.every((id) => ids.includes(id))).toBe(true);
  });

  test("con una hora que ya pasó no sale de inmediato: la rechaza y no deja nada en cola", async () => {
    // Arrange
    const ids = await clientIds(30);
    const before = { campaigns: db.customers.campaigns?.length ?? 0, outbox: db.booking.outbox?.length ?? 0 };
    const anHourAgo = new Date(Date.now() - 3_600_000).toISOString();
    // Act
    const response = await call("/campaigns", post({ name: "Tarde", clientIds: ids, body: BODY, scheduleAt: anHourAgo }));
    // Assert
    expect(response.status).toBe(422);
    expect((await response.json()).fields.scheduleAt[0]).toMatch(/ya pasó/);
    expect({ campaigns: db.customers.campaigns?.length ?? 0, outbox: db.booking.outbox?.length ?? 0 }).toEqual(before);
  });
});
